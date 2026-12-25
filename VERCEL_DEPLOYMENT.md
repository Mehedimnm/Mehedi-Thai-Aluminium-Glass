# Vercel Deployment Guide

এই প্রজেক্টটি Vercel-এ deploy করার জন্য নিচের ধাপগুলো অনুসরণ করুন:

## ১. Vercel অ্যাকাউন্ট তৈরি করুন

- [vercel.com](https://vercel.com) এ যান
- GitHub দিয়ে Sign up করুন

## ২. GitHub রিপোজিটরি সংযুক্ত করুন

### Option A: Vercel Dashboard থেকে (সহজ)

1. Vercel Dashboard-এ যান
2. "Add New..." → "Project" ক্লিক করুন
3. আপনার GitHub রিপোজিটরি `Mehedimnm/Mehedi-Thai-Aluminium-Glass` সিলেক্ট করুন
4. "Import" ক্লিক করুন

### Option B: Vercel CLI দিয়ে (Advanced)

```bash
# Vercel CLI ইনস্টল করুন
npm i -g vercel

# প্রজেক্ট ডিরেক্টরিতে যান
cd Mehedi-Thai-Aluminium-Glass

# Deploy করুন
vercel

# Production-এ deploy করতে
vercel --prod
```

## ৩. Environment Variables সেট করুন

Vercel Dashboard → Your Project → Settings → Environment Variables-এ যান এবং নিচের variables যোগ করুন:

```
MONGO_URI=your_mongodb_connection_string
```

⚠️ **গুরুত্বপূর্ণ:** আপনার MongoDB connection string অবশ্যই যোগ করতে হবে।

## ৪. Build & Output Settings

Vercel স্বয়ংক্রিয়ভাবে detect করবে, তবে ম্যানুয়ালি সেট করতে চাইলে:

- **Framework Preset:** Vite
- **Build Command:** `npm run build` বা `vite build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

## ৫. Deploy সম্পন্ন!

Configuration সেট করার পর Vercel স্বয়ংক্রিয়ভাবে আপনার প্রজেক্ট build এবং deploy করবে।

## 📁 প্রজেক্ট স্ট্রাকচার

```
Mehedi-Thai-Aluminium-Glass/
├── api/                     # Backend API (Vercel Serverless Function)
│   ├── index.js            # Main API handler
│   └── package.json        # API dependencies
├── dist/                    # Build output (Vercel এ deploy হবে)
├── server/                  # Local development server (not used in Vercel)
│   └── index.js
├── src/                     # React frontend source
├── vercel.json             # Vercel configuration
├── package.json
└── vite.config.js
```

## 🔧 Vercel Configuration (`vercel.json`)

এই ফাইলটি ইতিমধ্যে তৈরি করা হয়েছে এবং এটি:
- Frontend static files serve করবে `dist` folder থেকে
- Backend API requests handle করবে `/api/*` routes দিয়ে
- Server code serverless function হিসেবে run করবে

## 🌐 API Endpoints

Frontend থেকে API call করার সময় URL পরিবর্তন করুন:

**Local Development:**
```javascript
const API_URL = 'http://localhost:5000';
```

**Production (Vercel):**
```javascript
const API_URL = '/api'; // বা আপনার Vercel domain
```

## 🔄 Auto Deployment

GitHub রিপোজিটরিতে যেকোনো push করলে Vercel স্বয়ংক্রিয়ভাবে নতুন version deploy করবে।

## 📝 সমস্যা সমাধান

### Build Failed
- Environment variables সঠিকভাবে সেট করা আছে কিনা চেক করুন
- `package.json`-এ সব dependencies আছে কিনা দেখুন

### API Not Working
- `/api` prefix ব্যবহার করছেন কিনা নিশ্চিত করুন
- CORS settings চেক করুন
- MongoDB connection string সঠিক কিনা যাচাই করুন

### Database Connection Error
- MongoDB Atlas-এ Vercel IP addresses whitelist করুন (0.0.0.0/0 সব IP allow করবে)
- Network Access → Add IP Address → Allow Access from Anywhere

## 🎉 সফল Deployment!

আপনার অ্যাপ্লিকেশন এখন live: `https://your-project.vercel.app`
