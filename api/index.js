const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); 

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(cors());

// --- Database Connection (singleton for serverless) ---
let cachedDb = null;

async function connectToDatabase() {
    if (cachedDb) {
        console.log('✅ Using cached database connection');
        return cachedDb;
    }

    const mongoUri = process.env.MONGO_URI;
    
    if (!mongoUri) {
        throw new Error('❌ MONGO_URI is not defined in environment variables');
    }

    console.log('🔄 Connecting to MongoDB...');
    
    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        
        cachedDb = conn;
        console.log('✅ MongoDB Connected Successfully!');
        return cachedDb;
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err);
        throw err;
    }
}

// --- Database Models (Schemas) ---

// User Model
const UserSchema = new mongoose.Schema({ username: String, pass: String });
const UserModel = mongoose.models.users || mongoose.model("users", UserSchema);

// Admin Profile Model
const AdminSchema = new mongoose.Schema({
    name: { type: String, default: 'Mehedi Hasan' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    avatar: { type: String, default: '' },
    role: { type: String, default: 'Admin' }
}, { timestamps: true });
const AdminModel = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

// Product Model
const ProductSchema = new mongoose.Schema({
    name: String,
    category: String,
    price: Number,
    stock: Number,
    unit: String,
    alertQty: String,
    date: { type: Date, default: Date.now }
});
const ProductModel = mongoose.models.products || mongoose.model("products", ProductSchema);

// Customer Model
const CustomerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    mobile: String,
    address: String,
    date: { type: Date, default: Date.now }
}, { collection: 'customers' });
const CustomerModel = mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);

// Invoice Model
const InvoiceSchema = new mongoose.Schema({
    invoiceNo: { type: String, required: true },
    date: { type: Date, default: Date.now },
    customer: {
        name: String,
        mobile: String,
        address: String
    },
    items: [
        {
            _id: String,
            name: String,
            unit: String,
            price: Number,
            qty: Number,
            feet: String,        
            calcBy: String,      
            description: String, 
            total: Number
        }
    ],
    payment: {
        subTotal: Number,
        discount: Number,
        grandTotal: Number,
        paid: Number,
        due: Number,
        method: String,
        history: [
            {
                date: { type: Date, default: Date.now },
                amount: Number,
                method: String,
                remark: String
            }
        ]
    }
}, { timestamps: true });
const InvoiceModel = mongoose.models.Invoice || mongoose.model("Invoice", InvoiceSchema);

// Quotation Model
const QuotationSchema = new mongoose.Schema({
    quotationNo: { type: String, required: true },
    date: { type: Date, default: Date.now },
    customer: {
        name: String,
        mobile: String,
        address: String
    },
    items: [
        {
            _id: String, 
            name: String,
            unit: String,
            price: Number,
            qty: Number,
            feet: String,        
            calcBy: String,      
            description: String, 
            total: Number
        }
    ],
    payment: {
        subTotal: Number,
        discount: Number,
        grandTotal: Number,
        paid: Number,
        due: Number
    }
}, { timestamps: true });
const QuotationModel = mongoose.models.Quotation || mongoose.model("Quotation", QuotationSchema);

// --- Middleware to ensure DB connection ---
app.use(async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error('Database connection error:', error);
        res.status(500).json({ error: 'Database connection failed', details: error.message });
    }
});

// --- API ROUTES ---

// Health check
app.get('/api', (req, res) => {
    res.json({ status: 'OK', message: 'API is running' });
});

// Setup endpoint - Create first user (TEMPORARY - Remove after first use)
app.post('/api/setup', async (req, res) => {
    try {
        // Check if user already exists
        const existingUser = await UserModel.findOne({ username: 'Admin' });
        
        if (existingUser) {
            return res.json({ 
                status: 'Info', 
                message: 'User already exists',
                user: { username: existingUser.username }
            });
        }

        // Create new user
        const newUser = await UserModel.create({
            username: 'Admin',
            pass: '@Nijhum@12'
        });

        res.json({ 
            status: 'Success', 
            message: 'User created successfully!',
            user: { username: newUser.username }
        });
    } catch (error) {
        console.error('Setup error:', error);
        res.status(500).json({ 
            status: 'Error', 
            error: error.message 
        });
    }
});

// Login API
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await UserModel.findOne({ username: username });
        if(user && user.pass === password) {
            res.json("Success");
        } else {
            res.json("Wrong password");
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// Admin Profile APIs
app.get('/api/admin-profile', async (req, res) => {
    try {
        let admin = await AdminModel.findOne();
        if (!admin) {
            admin = await AdminModel.create({
                name: 'Mehedi Hasan',
                email: '',
                phone: '',
                avatar: '',
                role: 'Admin'
            });
        }
        res.json(admin);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get admin profile' });
    }
});

app.put('/api/admin-profile', async (req, res) => {
    try {
        const { name, email, phone, avatar } = req.body;
        let admin = await AdminModel.findOne();
        
        if (!admin) {
            admin = await AdminModel.create({
                name: name || 'Mehedi Hasan',
                email: email || '',
                phone: phone || '',
                avatar: avatar || '',
                role: 'Admin'
            });
        } else {
            admin.name = name || admin.name;
            admin.email = email || admin.email;
            admin.phone = phone || admin.phone;
            if (avatar !== undefined) admin.avatar = avatar;
            await admin.save();
        }
        res.json(admin);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

app.put('/api/change-password', async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await UserModel.findOne(); 
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        if (user.pass !== currentPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        
        user.pass = newPassword;
        await user.save();
        
        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to change password' });
    }
});

// Product APIs
app.post('/api/add-product', async (req, res) => {
    try {
        const newProduct = await ProductModel.create(req.body);
        res.json({ status: "Success", data: newProduct });
    } catch (err) {
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.get('/api/products', async (req, res) => {
    try {
        const products = await ProductModel.find().sort({ date: -1 });
        res.json(products);
    } catch (err) {
        res.json({ error: err.message });
    }
});

app.put('/api/update-product/:id', async (req, res) => {
    try {
        const updatedProduct = await ProductModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ status: "Success", data: updatedProduct });
    } catch (err) {
        res.json({ status: "Error", error: err.message });
    }
});

app.delete('/api/delete-product/:id', async (req, res) => {
    try {
        await ProductModel.findByIdAndDelete(req.params.id);
        res.json({ status: "Success" });
    } catch (err) {
        res.json({ status: "Error", error: err.message });
    }
});

// Customer APIs
app.post('/api/add-customer', async (req, res) => {
    try {
        const newCustomer = await CustomerModel.create(req.body);
        res.json({ status: "Success", data: newCustomer });
    } catch (err) {
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.get('/api/customers', async (req, res) => {
    try {
        const customers = await CustomerModel.find().sort({ date: -1 });
        res.json(customers);
    } catch (err) {
        res.json({ error: err.message });
    }
});

app.put('/api/update-customer/:id', async (req, res) => {
    try {
        const updated = await CustomerModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ status: "Success", data: updated });
    } catch (err) { res.json({ status: "Error", error: err.message }); }
});

app.delete('/api/delete-customer/:id', async (req, res) => {
    try {
        await CustomerModel.findByIdAndDelete(req.params.id);
        res.json({ status: "Success" });
    } catch (err) { res.json({ status: "Error", error: err.message }); }
});

// Invoice APIs
app.post('/api/create-invoice', async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { customer, items, payment } = req.body;
        const count = await InvoiceModel.countDocuments();
        const invoiceNo = "INV-" + (1000 + count + 1);

        const initialHistory = [];
        if (payment.paid > 0) {
            initialHistory.push({
                date: new Date(),
                amount: payment.paid,
                method: payment.method || 'Cash',
                remark: 'Initial Payment'
            });
        }

        const newInvoice = new InvoiceModel({
            invoiceNo: invoiceNo,
            customer: customer,
            items: items,
            payment: { ...payment, history: initialHistory }
        });

        await newInvoice.save({ session });

        for (const item of items) {
            if (item._id) {
                await ProductModel.updateOne(
                    { _id: item._id },
                    { $inc: { stock: -item.qty } } 
                ).session(session);
            }
        }

        await session.commitTransaction();
        session.endSession();
        res.json({ status: "Success", data: newInvoice });

    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.put('/api/update-invoice/:id', async (req, res) => {
    try {
        const { customer, items, payment } = req.body;
        const existingInvoice = await InvoiceModel.findById(req.params.id);
        let updatedHistory = payment.history || (existingInvoice ? existingInvoice.payment.history : []);

        const updatedInvoice = await InvoiceModel.findByIdAndUpdate(
            req.params.id,
            { customer, items, payment: { ...payment, history: updatedHistory } },
            { new: true }
        );
        res.json({ status: "Success", data: updatedInvoice });
    } catch (err) {
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.get('/api/invoices', async (req, res) => {
    try {
        const invoices = await InvoiceModel.find().sort({ createdAt: -1 });
        res.json(invoices);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

app.get('/api/due-invoices', async (req, res) => {
    try {
        const dues = await InvoiceModel.find({ "payment.due": { $gt: 0 } }).sort({ createdAt: -1 });
        res.json(dues);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

app.delete('/api/delete-invoice/:id', async (req, res) => {
    try {
        await InvoiceModel.findByIdAndDelete(req.params.id);
        res.json({ status: 'Success' });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Quotation APIs
app.post('/api/create-quotation', async (req, res) => {
    try {
        const { customer, items, payment } = req.body;
        const count = await QuotationModel.countDocuments();
        const quotationNo = "QT-" + (1000 + count + 1);

        const newQuotation = new QuotationModel({
            quotationNo: quotationNo,
            customer: customer,
            items: items,
            payment: payment
        });

        await newQuotation.save();
        res.json({ status: "Success", data: newQuotation });
    } catch (err) {
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.put('/api/update-quotation/:id', async (req, res) => {
    try {
        const updatedQuotation = await QuotationModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json({ status: "Success", data: updatedQuotation });
    } catch (err) {
        res.status(500).json({ status: "Error", error: err.message });
    }
});

app.get('/api/quotations', async (req, res) => {
    try {
        const quotations = await QuotationModel.find().sort({ createdAt: -1 });
        res.json(quotations);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

app.delete('/api/delete-quotation/:id', async (req, res) => {
    try {
        await QuotationModel.findByIdAndDelete(req.params.id);
        res.json({ status: 'Success' });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Export for Vercel serverless
module.exports = app;
