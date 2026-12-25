# Environment Variables Setup Guide

## 🔐 MongoDB Connection String

আপনার MongoDB credentials:
- **Username:** `Admin`
- **Password:** `@Nijhum@12`
- **Cluster:** `cluster0.0zkmpup.mongodb.net`

### ✅ সঠিক Connection String (URL Encoded):

```
mongodb+srv://Admin:%40Nijhum%4012@cluster0.0zkmpup.mongodb.net/?retryWrites=true&w=majority
```

**গুরুত্বপূর্ণ:** পাসওয়ার্ডে `@` থাকায় এটিকে `%40` দিয়ে replace করতে হয়েছে।

---

## 📋 Vercel এ Environment Variable সেট করার ধাপ:

### ১. Vercel Dashboard এ যান
- URL: https://vercel.com/dashboard
- আপনার project: **Mehedi-Thai-Aluminium-Glass**

### ২. Environment Variables Add করুন
1. **Settings** → **Environment Variables** যান
2. নিচের তথ্য দিন:

**Variable Name:**
```
MONGO_URI
```

**Value:**
```
mongodb+srv://Admin:%40Nijhum%4012@cluster0.0zkmpup.mongodb.net/?retryWrites=true&w=majority
```

**Environments:** সব টিক দিন
- ✅ Production
- ✅ Preview  
- ✅ Development

3. **Save** ক্লিক করুন

### ৩. Redeploy করুন
Environment variable যোগ করার পর **Deployments** ট্যাব থেকে latest deployment **Redeploy** করুন।

---

## 🔓 MongoDB Atlas Network Access Setup

### Vercel থেকে connection allow করতে:

1. **MongoDB Atlas Dashboard** এ লগইন করুন
2. **Network Access** এ যান
3. **Add IP Address** ক্লিক করুন
4. **Allow Access from Anywhere** সিলেক্ট করুন
   - IP: `0.0.0.0/0`
5. **Confirm** করুন

### বিকল্প (আরও নিরাপদ):
নির্দিষ্ট Vercel IP ranges whitelist করতে পারেন:
- `76.76.21.0/24`
- `76.223.72.0/24`
- আরও: https://vercel.com/docs/security/deployment-protection/secure-compute

---

## 🧪 Local Development Setup

### .env ফাইল তৈরি করুন:

রুট ডিরেক্টরিতে `.env` ফাইল তৈরি করুন:

```bash
# .env
MONGO_URI=mongodb+srv://Admin:%40Nijhum%4012@cluster0.0zkmpup.mongodb.net/?retryWrites=true&w=majority
```

### Local এ run করতে:

```bash
# Frontend
npm run dev

# Backend (আলাদা terminal এ)
cd server
npm start
```

---

## 🔑 URL Encoding Reference

পাসওয়ার্ডে special characters থাকলে encode করতে হয়:

| Character | Encoded |
|-----------|---------|
| @         | %40     |
| :         | %3A     |
| /         | %2F     |
| ?         | %3F     |
| #         | %23     |
| [         | %5B     |
| ]         | %5D     |
| $         | %24     |
| &         | %26     |
| +         | %2B     |
| ,         | %2C     |
| =         | %3D     |

**আপনার ক্ষেত্রে:**
- Password: `@Nijhum@12`
- Encoded: `%40Nijhum%4012`

---

## ✅ Verification

Setup সঠিকভাবে হয়েছে কিনা check করতে:

1. Vercel deployment logs চেক করুন - "✅ MongoDB Connected Successfully!" দেখা উচিত
2. Browser console এ কোনো connection error আছে কিনা দেখুন
3. Database operations (login, add product, etc.) test করুন

---

## 🚨 নিরাপত্তা সতর্কতা

⚠️ **কখনো করবেন না:**
- `.env` ফাইল git এ commit করবেন না
- Connection string public repository তে share করবেন না
- Screenshots/logs এ credentials দেখাবেন না

✅ **করুন:**
- `.gitignore` এ `.env` যোগ করুন (ইতিমধ্যে করা হয়েছে)
- শুধু Vercel Environment Variables ব্যবহার করুন production এর জন্য
- MongoDB Atlas এ specific IP whitelist করুন (optional কিন্তু recommended)

---

## 📞 সমস্যা সমাধান

### Error: "MongoServerError: bad auth"
- Username/Password ভুল আছে
- URL encoding সঠিক নয়

### Error: "MongooseServerSelectionError"
- MongoDB Atlas Network Access সেট করা হয়নি
- Internet connection নেই
- Cluster বন্ধ আছে

### Vercel এ "Failed to connect to database"
- Environment variable সঠিকভাবে set হয়নি
- Redeploy করা হয়নি
- MongoDB Network Access সেট করা হয়নি
