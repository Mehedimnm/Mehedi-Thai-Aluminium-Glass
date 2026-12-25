# 👥 User Management System - Complete Guide

## 🎯 Overview

এখন আপনি সম্পূর্ণভাবে user management এবং permission control করতে পারবেন। প্রতিটি user এর জন্য আলাদা আলাদা access rights set করতে পারবেন।

---

## 🚀 Features

### ✅ Admin Features:
- নতুন user তৈরি করুন
- প্রতিটি user এর permissions customize করুন
- User edit, delete, activate/deactivate করুন
- শুধু Admin User Management page দেখতে পারবে
- Last admin delete করা যাবে না (safety)

### ✅ Permission System:
প্রতিটি user এর জন্য আলাদাভাবে control করতে পারবেন:
- 📊 Dashboard
- 📦 Product List
- ➕ Add Product
- 👥 Customer List
- ➕ Add Customer
- 📄 Invoice List
- ➕ Create Invoice
- 📋 Quotation List
- ➕ Create Quotation
- 💰 Due List
- 🔒 User Management (Admin only)

### ✅ User Roles:
- **Admin** - সব permission automatically
- **Manager** - Custom permissions
- **Staff** - Custom permissions
- **User** - Custom permissions

---

## 📋 How to Use

### 1️⃣ **Login as Admin**

প্রথমে admin হিসেবে login করুন:
```
Username: Admin
Password: @Nijhum@12
```

### 2️⃣ **User Management Page এ যান**

Sidebar এ **"User Management"** / **"ইউজার ম্যানেজমেন্ট"** option এ ক্লিক করুন।

### 3️⃣ **নতুন User তৈরি করুন**

1. **"নতুন ইউজার"** বাটন ক্লিক করুন
2. User তথ্য পূরণ করুন:
   - **Username** * (required) - Login এর জন্য
   - **Password** * (required)
   - **Full Name** - User এর পূর্ণ নাম
   - **Email** - Contact email
   - **Phone** - Contact number
   - **Role** - admin/manager/staff/user

3. **Permissions Select করুন:**
   - যেসব features এ access দিতে চান সেগুলো check করুন
   - Admin role select করলে সব permissions automatically enable হবে

4. **Active User** checkbox - User active/inactive করার জন্য

5. **"Create"** বাটন ক্লিক করুন

### 4️⃣ **User Edit করুন**

1. User table এ **Edit** (পেন্সিল) icon ক্লিক করুন
2. যেকোনো তথ্য পরিবর্তন করুন
3. **"Update"** ক্লিক করুন

**Note:** Password field empty রাখলে পুরানো password ই থাকবে।

### 5️⃣ **User Delete করুন**

1. User table এ **Delete** (trash) icon ক্লিক করুন
2. Confirm করুন

**সতর্কতা:** শেষ admin user delete করা যাবে না।

### 6️⃣ **User Activate/Deactivate করুন**

User table এর **Status** column এ **Active/Inactive** badge ক্লিক করলে status toggle হবে।

**Inactive user login করতে পারবে না।**

---

## 🔐 Permission Details

| Permission | Description | Sidebar Option |
|------------|-------------|----------------|
| **dashboard** | Dashboard দেখতে পারবে | Dashboard |
| **products** | Product list দেখতে পারবে | Inventory/Product List |
| **addProduct** | নতুন product add করতে পারবে | Add Product |
| **customers** | Customer list দেখতে পারবে | Clients/Customer List |
| **addCustomer** | নতুন customer add করতে পারবে | Add Client/Customer |
| **invoices** | Invoice list দেখতে পারবে | Invoices |
| **createInvoice** | নতুন invoice তৈরি করতে পারবে | New Invoice/Create Invoice |
| **quotations** | Quotation list দেখতে পারবে | Estimates/Quotations |
| **createQuotation** | নতুন quotation তৈরি করতে পারবে | New Estimate/Create Quotation |
| **dueList** | Due list দেখতে পারবে | Due Collection/Due List |
| **users** | User management করতে পারবে | User Management |

---

## 👨‍💼 Example User Setups

### **1. Manager (সব access)**
```
Role: Manager
Permissions: সব checkboxes টিক দিন (users ছাড়া)
```
Manager সব কিছু করতে পারবে কিন্তু নতুন user তৈরি করতে পারবে না।

### **2. Sales Person (শুধু invoice তৈরি)**
```
Role: Staff
Permissions:
  ✅ Dashboard
  ✅ Customers (view only)
  ✅ Create Invoice
  ✅ Invoices (view)
  ✅ Due List
```
Sales person শুধু customer দেখতে পারবে এবং invoice তৈরি করতে পারবে।

### **3. Inventory Manager (শুধু products)**
```
Role: Staff
Permissions:
  ✅ Dashboard
  ✅ Products (view)
  ✅ Add Product
```
Inventory manager শুধু products manage করতে পারবে।

### **4. Accountant (শুধু view)**
```
Role: User
Permissions:
  ✅ Dashboard
  ✅ Products (view only)
  ✅ Invoices (view only)
  ✅ Quotations (view only)
  ✅ Due List
```
Accountant সব দেখতে পারবে কিন্তু edit/create করতে পারবে না।

---

## 🔒 Security Features

### ✅ **Role-Based Access Control (RBAC)**
- প্রতিটি page শুধু authorized users দেখতে পারবে
- Sidebar এ শুধু authorized options show হবে

### ✅ **Admin Protection**
- শেষ admin user delete করা যাবে না
- নিরাপত্তার জন্য কমপক্ষে একজন admin থাকতেই হবে

### ✅ **Password Security**
- Password field hidden থাকে (show/hide toggle আছে)
- Edit করার সময় password change optional

### ✅ **Session Management**
- Login করলে user data localStorage এ save হয়
- Logout করলে সব data clear হয়
- 10 minute inactivity timeout

---

## 📱 User Experience

### **Sidebar (Menu)**
- প্রতিটি user login করলে শুধু তার authorized menu items দেখবে
- যেসব features এ access নেই, সেগুলো sidebar এ দেখাবে না

### **Login Experience**
- Login করলে user data save হয়
- Dashboard এ user এর name show হয়
- Permissions অনুযায়ী menu load হয়

### **Logout**
- Logout করলে সব user data clear হয়
- Login page এ redirect হয়

---

## 🛠️ Technical Details

### **Database Schema**

```javascript
{
  username: String,        // Unique username
  pass: String,           // Password (consider hashing)
  fullName: String,       // Full name
  email: String,          // Email address
  phone: String,          // Phone number
  role: String,           // admin/manager/staff/user
  permissions: {
    dashboard: Boolean,
    products: Boolean,
    addProduct: Boolean,
    customers: Boolean,
    addCustomer: Boolean,
    invoices: Boolean,
    createInvoice: Boolean,
    quotations: Boolean,
    createQuotation: Boolean,
    dueList: Boolean,
    users: Boolean
  },
  isActive: Boolean,      // Active/Inactive status
  createdAt: Date,
  updatedAt: Date
}
```

### **API Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get single user |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| PATCH | `/api/users/:id/toggle-active` | Toggle active status |
| POST | `/api/login` | Login (returns user with permissions) |

### **Frontend Utilities**

```javascript
// src/utils/permissions.js

getUserData()              // Get logged-in user data
hasPermission(permission)  // Check if user has permission
isAdmin()                  // Check if user is admin
getUserRole()              // Get user role
getUserName()              // Get user display name
```

---

## 💡 Tips & Best Practices

### ✅ **Do:**
- প্রথমে admin user দিয়ে login করুন
- প্রতিটি employee এর জন্য আলাদা user তৈরি করুন
- শুধু প্রয়োজনীয় permissions দিন
- Password secure রাখুন
- Inactive users periodically review করুন

### ❌ **Don't:**
- একই username দিয়ে multiple users তৈরি করবেন না
- সব users এ admin access দিবেন না
- Password share করবেন না
- Last admin user delete করবেন না
- Inactive admin হিসেবে থাকবেন না

---

## 🎓 Tutorial: First User Setup

### **Step 1: Login as Admin**
```
Username: Admin
Password: @Nijhum@12
```

### **Step 2: Go to User Management**
Sidebar → ইউজার ম্যানেজমেন্ট

### **Step 3: Create First User**
```
Username: mehedi
Password: 123456
Full Name: Mehedi Hasan
Role: Manager
Permissions: সব টিক দিন (users ছাড়া)
```

### **Step 4: Logout and Test**
- Logout করুন
- `mehedi` / `123456` দিয়ে login করুন
- দেখবেন "User Management" option নেই sidebar এ

### **Step 5: Create More Users**
Admin দিয়ে আবার login করে আরও users তৈরি করুন।

---

## 🚨 Troubleshooting

### **সমস্যা: User Management option দেখাচ্ছে না**
**সমাধান:** শুধু Admin user এই option দেখতে পারবে। Admin দিয়ে login করুন।

### **সমস্যা: "Username already exists" error**
**সমাধান:** আলাদা username ব্যবহার করুন। প্রতিটি username unique হতে হবে।

### **সমস্যা: User login করতে পারছে না**
**সমাধান:** 
1. User active আছে কিনা check করুন
2. Username/password সঠিক কিনা verify করুন

### **সমস্যা: Sidebar এ options দেখাচ্ছে না**
**সমাধান:** User এর permissions check করুন। Permission না থাকলে menu item show হবে না।

---

## 🎉 Summary

এখন আপনি:
- ✅ নতুন users তৈরি করতে পারবেন
- ✅ প্রতিটি user এর access control করতে পারবেন
- ✅ Permissions customize করতে পারবেন
- ✅ User activate/deactivate করতে পারবেন
- ✅ রোল-based access control system ব্যবহার করতে পারবেন

**আপনার business এর জন্য perfect user management system ready!** 🚀

---

**Need Help?** Check TROUBLESHOOTING.md or contact support.
