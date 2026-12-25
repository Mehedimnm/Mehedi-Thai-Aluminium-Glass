# ⚡ Quick Setup Guide - First Time User Creation

## 🎯 সমস্যা: "Wrong password" দেখাচ্ছে

এর মানে API কাজ করছে ✅ কিন্তু database এ user নেই।

---

## 🚀 সমাধান: 3টি সহজ পদ্ধতি

### **Method 1: Setup Page দিয়ে (সবচেয়ে সহজ) ⭐**

1. Vercel deployment সম্পন্ন হওয়ার পর, browser এ যান:
   ```
   https://your-project-name.vercel.app/setup.html
   ```

2. **"Create User"** বাটন ক্লিক করুন

3. সফল হলে **Login Page** এ যান

4. Login credentials:
   - **Username:** `Admin`
   - **Password:** `@Nijhum@12`

5. ✅ Done!

**⚠️ Important:** Login করার পর `public/setup.html` ফাইলটি delete করে দিন (security এর জন্য)

---

### **Method 2: API Endpoint দিয়ে**

Browser এ এই URL টি খুলুন:
```
https://your-project-name.vercel.app/api/setup
```

(POST request, তাই Postman/Insomnia দরকার হবে, অথবা browser console এ)

**Browser Console দিয়ে (F12):**
```javascript
fetch('/api/setup', { method: 'POST' })
  .then(r => r.json())
  .then(d => console.log(d))
```

---

### **Method 3: MongoDB Atlas UI দিয়ে (Manual)**

1. **MongoDB Atlas** এ লগইন করুন: https://cloud.mongodb.com

2. আপনার **Cluster** → **Collections** বাটন

3. Database সিলেক্ট করুন (যেমন: `test`)

4. **Create Collection** → Name: `users`

5. `users` collection এ **Insert Document**:
   ```json
   {
     "username": "Admin",
     "pass": "@Nijhum@12"
   }
   ```

6. **Insert** ক্লিক করুন

7. এখন login করুন!

---

## ✅ Verification

### Login করার আগে Check করুন:

#### 1. API Health Check:
```
https://your-project-name.vercel.app/api
```

**Expected Response:**
```json
{"status":"OK","message":"API is running"}
```

#### 2. MongoDB Connection:
Vercel Dashboard → Latest Deployment → Functions → Logs

**Look for:**
```
✅ MongoDB Connected Successfully!
```

---

## 🔐 Default Login Credentials

প্রথমবার এই credentials দিয়ে login করুন:

| Field    | Value        |
|----------|--------------|
| Username | `Admin`      |
| Password | `@Nijhum@12` |

**💡 Note:** Login করার পর Dashboard থেকে password change করতে পারবেন।

---

## 🧹 Setup করার পর

1. **Delete setup page:**
   ```bash
   rm public/setup.html
   ```

2. **Remove setup endpoint** from `api/index.js` (optional, security):
   
   Setup endpoint টি comment out করে দিন:
   ```javascript
   // app.post('/api/setup', async (req, res) => {
   //   ... 
   // });
   ```

3. Commit এবং push করুন

---

## 🚨 যদি এখনও কাজ না করে

### Check করুন:

1. **Environment Variable:**
   - Vercel → Settings → Environment Variables
   - `MONGO_URI` সঠিকভাবে set করা আছে কিনা

2. **MongoDB Network Access:**
   - MongoDB Atlas → Network Access
   - `0.0.0.0/0` allow করা আছে কিনা

3. **Browser Console:**
   - F12 → Console tab
   - কোনো error দেখাচ্ছে কিনা

4. **Vercel Function Logs:**
   - Deployment → Functions tab
   - Error logs আছে কিনা

---

## 📞 সাহায্য দরকার?

যদি এখনও সমস্যা হয়, এগুলো check করুন:

- [ ] Vercel deployment সফল হয়েছে
- [ ] Environment variable `MONGO_URI` set করা আছে
- [ ] MongoDB Network Access সেট করা আছে
- [ ] `/api` endpoint কাজ করছে
- [ ] Browser console এ error নেই

**Still stuck?** Check `TROUBLESHOOTING.md` for detailed debugging steps.

---

## 🎉 সম্পন্ন!

Setup সফল হলে আপনি এখন:

✅ Login করতে পারবেন  
✅ Products যোগ করতে পারবেন  
✅ Customers manage করতে পারবেন  
✅ Invoices তৈরি করতে পারবেন  
✅ Quotations তৈরি করতে পারবেন  

**Happy coding! 🚀**
