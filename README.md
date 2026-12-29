# Abhay AI — Website + Installable App (PWA) + Secret Server Proxy

এই প্যাকেজের ভেতরে আপনার **Abhay AI** ওয়েবসাইট, ইনস্টলেবল মোবাইল অ্যাপ (PWA), এবং ১০০% গোপন API Proxy সার্ভার—সব একসাথে রেডি করা আছে।

## ফোল্ডারের ফাইলগুলো
- `public/index.html` — সম্পূর্ণ Abhay AI অ্যাপ (Offline Brain + Live Proxy + Voice Speech + Imagine Studio)
- `public/manifest.json` & `public/sw.js` — Android / iPhone-এ অ্যাপ হিসেবে ইনস্টল ও অফলাইনে চলার জন্য
- `api/chat.js` — গোপন সার্ভার প্রক্সি (আপনার `GEMINI_API_KEY` এখানে সার্ভারে লুকানো থাকবে)
- `vercel.json` — ওয়েবসাইট ও API রাউটিং কনফিগারেশন

## ৩ মিনিটে লাইভ করার নিয়ম (GitHub + Vercel — ১০০% ফ্রি)
1. **GitHub-এ আপলোড করুন:** GitHub-এ নতুন একটি repo (`abhay-ai`) তৈরি করে এই ফোল্ডারের সব ফাইল আপলোড করুন।
2. **Vercel-এ কানেক্ট করুন:** `vercel.com`-এ GitHub দিয়ে লগইন করুন → **Add New Project** → `abhay-ai` repo সিলেক্ট করুন।
3. **গোপন API Key দিন:** Deploy করার আগে **Environment Variables** সেকশনে যোগ করুন:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** আপনার নতুন Google AI Studio API Key
4. **Deploy ক্লিক করুন:** ১ মিনিটেই আপনার লাইভ ওয়েবসাইট লিংক (যেমন `https://abhay-ai.vercel.app`) তৈরি হয়ে যাবে!

## মোবাইল অ্যাপ (Android / iPhone) বানানোর নিয়ম
- **সবচেয়ে সহজ (PWA App):** ফোনে আপনার Vercel লিংকটি খুলুন → ব্রাউজার মেনু থেকে **Add to Home Screen / Install App** ট্যাপ করুন। এটি ফুল-স্ক্রিন অ্যাপ হিসেবে ইনস্টল হয়ে যাবে এবং অফলাইনেও চলবে।
- **Play Store APK বানাতে চাইলে:** আপনার লাইভ Vercel লিংকটি `pwabuilder.com`-এ দিয়ে ১ ক্লিকে Android `.apk` / `.aab` প্যাকেজ তৈরি করে নিতে পারবেন—এবং ওই অ্যাপও আপনার `https://your-site.vercel.app/api/chat` প্রক্সি ব্যবহার করবে!
