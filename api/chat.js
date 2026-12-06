// Secret Server Proxy for Abhay AI (Vercel Serverless Function)
// Features: Secret GEMINI_API_KEY, Live IST Clock, Free Real-Time Weather (Open-Meteo), Optional Paid Google Search Grounding
async function fetchLiveWeatherContext(userText) {
  const weatherRe = /\b(weather|temperature|temp|rain|forecast|abohawa|আবহাওয়া|আবহাওয়া|বৃষ্টি|তাপমাত্রা)\b/i;
  if (!weatherRe.test(userText)) return '';
  try {
    const cityMatch = userText.match(/(?:in|at|of|for)\s+([A-Za-z][A-Za-z\s]{1,28})/i);
    const city = (cityMatch && cityMatch[1] ? cityMatch[1].replace(/\b(today|now|tomorrow|right now)\b/gi, '').trim() : '') || 'Kolkata';
    const geoRes = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city));
    const geo = await geoRes.json();
    const loc = geo && geo.results && geo.results[0];
    if (!loc) return '';
    const wRes = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=' + loc.latitude + '&longitude=' + loc.longitude +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto'
    );
    const w = await wRes.json();
    if (!w || !w.current) return '';
    const c = w.current;
    return `Live real-time weather in ${loc.name}, ${loc.country || ''}: ${c.temperature_2m}°C (feels like ${c.apparent_temperature}°C), humidity ${c.relative_humidity_2m}%, wind ${c.wind_speed_10m} km/h (Open-Meteo live data).`;
  } catch (e) {
    return '';
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'Method not allowed. Use POST.' } });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: { message: 'GEMINI_API_KEY is not configured on the server.' } });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const model = encodeURIComponent(body.model || 'gemini-4-hydrogen');
    const payload = Object.assign({}, body);
    delete payload.model;

    const isImageReq = payload.generationConfig &&
      Array.isArray(payload.generationConfig.responseModalities) &&
      payload.generationConfig.responseModalities.includes('IMAGE');

    if (!isImageReq) {
      const nowIST = new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'full',
        timeStyle: 'short'
      });

      const lastMsg = Array.isArray(payload.contents) && payload.contents.length
        ? payload.contents[payload.contents.length - 1]
        : null;
      const lastText = (lastMsg && lastMsg.parts && lastMsg.parts[0] && lastMsg.parts[0].text) || '';
      const liveWeather = await fetchLiveWeatherContext(lastText);

      const existingSys = (payload.systemInstruction && payload.systemInstruction.parts && payload.systemInstruction.parts[0] && payload.systemInstruction.parts[0].text) || 'You are Abhay AI.';
      const realtimeNote = `\n[REAL-TIME CONTEXT]\nCurrent live date & time (IST): ${nowIST}.${liveWeather ? '\n' + liveWeather : ''}\nAlways use this live time/weather directly when the user asks.`;

      payload.systemInstruction = { parts: [{ text: existingSys + realtimeNote }] };

      if (process.env.ENABLE_GOOGLE_SEARCH === 'true') {
        payload.tools = [{ google_search: {} }];
      }
    }

    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(payload)
      }
    );

    const text = await upstream.text();
    res.status(upstream.status).setHeader('Content-Type', 'application/json').send(text);
  } catch (err) {
    res.status(500).json({ error: { message: (err && err.message) || 'Proxy server error' } });
  }
};
