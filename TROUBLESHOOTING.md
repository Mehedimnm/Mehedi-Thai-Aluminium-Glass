# 🔧 Troubleshooting Guide - Vercel Deployment

## 🚨 সমস্যা: "Access Denied" বা White Page

### ১. API Test করুন

Deploy হওয়ার পর, browser এ এই URL গুলো test করুন:

#### **Health Check:**
```
https://your-project-name.vercel.app/api
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "API is running"
}
```

যদি এটি কাজ না করে, তাহলে API deploy হয়নি।

---

### ২. Environment Variable Check

Vercel Dashboard → Your Project → Settings → Environment Variables

**নিশ্চিত করুন:**
- ✅ Key: `MONGO_URI` (সঠিক spelling)
- ✅ Value: `mongodb+srv://Admin:%40Nijhum%4012@cluster0.0zkmpup.mongodb.net/?retryWrites=true&w=majority`
- ✅ সব environment checked (Production, Preview, Development)
- ✅ Save করার পর **Redeploy** করেছেন

---

### ৩. Deployment Logs Check

#### Vercel Dashboard এ:
1. **Deployments** ট্যাব
2. Latest deployment ক্লিক করুন
3. **Function Logs** চেক করুন

**খুঁজুন:**
- ✅ `MongoDB Connected Successfully!`
- ❌ `DB Connection Error`
- ❌ `MONGO_URI is not defined`

---

### ৪. MongoDB Atlas Network Access

MongoDB Atlas Dashboard:
1. **Network Access** সেকশন
2. নিশ্চিত করুন `0.0.0.0/0` added আছে
3. Status "Active" দেখাচ্ছে কিনা

---

### ৫. Browser Console Check

Browser এ F12 চেপে Console দেখুন:

#### যদি দেখেন:
```
Failed to fetch
```
**সমাধান:** API route সঠিক নয় বা CORS issue

#### যদি দেখেন:
```
404 Not Found
```
**সমাধান:** API endpoint ভুল আছে

#### যদি দেখেন:
```
500 Internal Server Error
```
**সমাধান:** Database connection failed বা server error

---

## 🧪 Manual Testing Steps

### Step 1: Test API Health
```bash
curl https://your-project-name.vercel.app/api
```

### Step 2: Test Login Endpoint
```bash
curl -X POST https://your-project-name.vercel.app/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your-password"}'
```

### Step 3: Check if Database Has Users

MongoDB তে manually user add করা আছে কিনা check করুন:

**Collection:** `users`
**Example Document:**
```json
{
  "username": "admin",
  "pass": "123456"
}
```

---

## 🔑 প্রথমবার User তৈরি করুন

যদি database এ কোনো user না থাকে:

### MongoDB Compass বা Atlas UI দিয়ে:

1. **Database:** আপনার database name (default বা custom)
2. **Collection:** `users` (নতুন তৈরি করুন যদি না থাকে)
3. **Insert Document:**

```json
{
  "username": "admin",
  "pass": "admin123"
}
```

4. Save করুন

এখন login করার চেষ্টা করুন:
- **Username:** `admin`
- **Password:** `admin123`

---

## 📊 Common Issues & Solutions

### Issue 1: "Wrong password" সব সময় আসে

**কারণ:**
- Database এ user নেই
- Username/password ভুল
- Database connection হয়নি

**সমাধান:**
1. MongoDB Atlas এ গিয়ে `users` collection check করুন
2. Manually একটি user insert করুন
3. Exact same username/password দিয়ে login করুন

---

### Issue 2: API Response পাচ্ছি না

**কারণ:**
- API serverless function deploy হয়নি
- `/api` route configuration ভুল

**সমাধান:**
1. `https://your-url.vercel.app/api` এ গিয়ে test করুন
2. `vercel.json` check করুন
3. Redeploy করুন

---

### Issue 3: MongoDB Connection Timeout

**কারণ:**
- Network Access সেট করা নেই
- MONGO_URI ভুল আছে
- MongoDB cluster বন্ধ আছে

**সমাধান:**
1. MongoDB Atlas → Network Access → 0.0.0.0/0 allow করুন
2. Environment variable এ MONGO_URI সঠিক আছে কিনা চেক করুন
3. MongoDB Atlas cluster active আছে কিনা দেখুন

---

## 🛠️ Debug Mode Enable

যদি আরও বিস্তারিত error দেখতে চান:

### Frontend (src/Login.jsx তে):
```javascript
// axios call এর catch block এ:
.catch(error => {
  console.error('Login Error:', error);
  console.error('Error Response:', error.response?.data);
  console.error('Error Status:', error.response?.status);
  // ... rest of code
})
```

### Backend (api/index.js তে):
Already enabled! Function logs Vercel dashboard এ দেখা যাবে।

---

## 📞 Final Checklist

Deploy করার পর এগুলো check করুন:

- [ ] `https://your-url.vercel.app/api` কাজ করছে
- [ ] Vercel Environment Variables সঠিকভাবে set করা আছে
- [ ] MongoDB Atlas Network Access `0.0.0.0/0` allow করা আছে
- [ ] MongoDB তে `users` collection এ অন্তত একটি user আছে
- [ ] Browser console এ কোনো error নেই
- [ ] Vercel Function Logs এ "MongoDB Connected" দেখাচ্ছে

---

## 🎯 যদি এখনও কাজ না করে

নিচের তথ্য share করুন:

1. **API Health Check URL:** `https://your-url.vercel.app/api` এর response
2. **Browser Console Error:** F12 → Console tab এর screenshot
3. **Vercel Function Logs:** Latest deployment → Function Logs
4. **Network Tab:** F12 → Network tab → `/api/login` এর response

এই তথ্য দিয়ে আমি সঠিক সমাধান দিতে পারব! 🚀
