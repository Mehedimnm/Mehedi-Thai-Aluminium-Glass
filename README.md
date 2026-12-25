# Mehedi Thai Aluminium & Glass - Business Management System

A modern, full-stack business management application for Mehedi Thai Aluminium & Glass, built with React, Express, and MongoDB.

## 🚀 Live Demo

**Production URL:** `https://your-project-name.vercel.app`

## 📋 Features

- 🔐 **Secure Authentication** - Login system with session management
- 👥 **User Management** - Complete role-based access control system
  - Create unlimited users
  - Assign custom permissions to each user
  - 4 user roles: Admin, Manager, Staff, User
  - 11 permission controls for different features
  - Active/inactive user status
- 📦 **Product Management** - Add, edit, delete products with stock tracking
- 👥 **Customer Management** - Maintain customer database
- 🧾 **Invoice Generation** - Create and manage invoices with automatic numbering
- 💰 **Due Payment Tracking** - Track pending payments
- 📄 **Quotation System** - Generate professional quotations
- 📊 **Dashboard** - Business overview and analytics
- 🖨️ **Print Support** - Print-ready invoice and quotation templates
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🔒 **Permission-Based UI** - Sidebar shows only authorized features

## 🛠️ Tech Stack

**Frontend:**
- React 19
- React Router DOM
- Vite
- Tailwind CSS
- Framer Motion
- Axios
- Recharts
- SweetAlert2

**Backend:**
- Node.js
- Express.js
- MongoDB (Mongoose)
- Vercel Serverless Functions

**Deployment:**
- Frontend: Vercel (Static)
- Backend: Vercel Serverless Functions
- Database: MongoDB Atlas

## 📂 Project Structure

```
Mehedi-Thai-Aluminium-Glass/
├── api/                      # Backend API (Vercel Serverless)
│   ├── index.js             # Main API handler
│   └── package.json         # API dependencies
├── public/                   # Static assets
│   └── favicon.svg
├── src/                      # React frontend source
│   ├── components/
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── server/                   # Local development server
│   └── index.js             # Express server for local dev
├── dist/                     # Build output (generated)
├── vercel.json              # Vercel configuration
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind CSS config
└── package.json             # Project dependencies
```

## 🔧 Installation & Setup

### Prerequisites

- Node.js 18+ 
- MongoDB Atlas account
- Vercel account (for deployment)

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mehedimnm/Mehedi-Thai-Aluminium-Glass.git
   cd Mehedi-Thai-Aluminium-Glass
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   
   Create a `.env` file in the root:
   ```env
   MONGO_URI=your_mongodb_connection_string
   ```

4. **Run frontend (Vite dev server):**
   ```bash
   npm run dev
   ```

5. **Run backend (in separate terminal):**
   ```bash
   cd server
   npm start
   ```

6. **Open browser:**
   ```
   http://localhost:5173
   ```

## 🚀 Deployment to Vercel

Detailed deployment guide: See **[VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)**

**Quick steps:**

1. Push code to GitHub
2. Import project in Vercel Dashboard
3. Set environment variable: `MONGO_URI`
4. Deploy!

## 🔐 Default Login

After first deployment, create a user in MongoDB:

**Collection:** `users`
```json
{
  "username": "Admin",
  "pass": "your_password",
  "fullName": "Admin User",
  "role": "admin",
  "permissions": {
    "dashboard": true,
    "products": true,
    "addProduct": true,
    "customers": true,
    "addCustomer": true,
    "invoices": true,
    "createInvoice": true,
    "quotations": true,
    "createQuotation": true,
    "dueList": true,
    "users": true
  },
  "isActive": true
}
```

**Login credentials:**
- Username: `Admin`
- Password: `your_password`

**After login:** Admin can create more users from User Management page.

## 📚 Documentation

- **[USER_MANAGEMENT_GUIDE.md](./USER_MANAGEMENT_GUIDE.md)** - Complete user management and permissions guide
- **[VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)** - Complete Vercel deployment guide
- **[ENV_SETUP.md](./ENV_SETUP.md)** - Environment variables setup
- **[QUICK_SETUP.md](./QUICK_SETUP.md)** - First time user creation guide
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions

## 🔒 Security

- Passwords are stored in plain text (consider hashing with bcrypt for production)
- MongoDB connection secured with Network Access whitelist
- Environment variables protected via Vercel
- Session management with 10-minute inactivity timeout
- CORS enabled for API access

## 🤝 Contributing

This is a private business application. For feature requests or bug reports, please contact the administrator.

## 📄 License

Private - All rights reserved.

## 👨‍💻 Developer

**Mehedi Hasan**

## 📞 Support

For technical support or issues:
- Check **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)**
- Review Vercel Function Logs
- Check browser console for errors

## 🎉 Acknowledgments

Built with modern web technologies for efficient business management.

---

**Version:** 1.0  
**Last Updated:** December 2024
