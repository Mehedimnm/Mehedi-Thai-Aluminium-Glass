const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config(); 

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(v => v.trim()).filter(Boolean);
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
});

const SESSION_TTL_SECONDS = 8 * 60 * 60;
function sessionSecret() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error('JWT_SECRET must be configured with at least 32 characters');
    }
    return process.env.JWT_SECRET;
}
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const separator = String.fromCharCode(36);
    return ['scrypt', salt, crypto.scryptSync(password, salt, 64).toString('hex')].join(separator);
}
function createSessionToken(user) {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const payload = Buffer.from(JSON.stringify({ sub: String(user._id), iat: now, exp: now + SESSION_TTL_SECONDS })).toString('base64url');
    const unsigned = header + '.' + payload;
    const signature = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest('base64url');
    return unsigned + '.' + signature;
}
function verifySessionToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const unsigned = parts[0] + '.' + parts[1];
    const expected = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest();
    let actual;
    try { actual = Buffer.from(parts[2], 'base64url'); } catch { return null; }
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
        return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
    } catch { return null; }
}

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

// User Model (Updated with roles and permissions)
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    pass: { type: String, required: true },
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    role: { type: String, default: 'user', enum: ['admin', 'user', 'manager', 'staff'] },
    permissions: {
        dashboard: { type: Boolean, default: true },
        products: { type: Boolean, default: false },
        addProduct: { type: Boolean, default: false },
        customers: { type: Boolean, default: false },
        addCustomer: { type: Boolean, default: false },
        invoices: { type: Boolean, default: false },
        createInvoice: { type: Boolean, default: false },
        quotations: { type: Boolean, default: false },
        createQuotation: { type: Boolean, default: false },
        dueList: { type: Boolean, default: false },
        windowMeasurement: { type: Boolean, default: false },
        users: { type: Boolean, default: false }
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});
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

// Require a valid server-signed session for every private API route.
app.use('/api', async (req, res, next) => {
    if (req.path === '/login' || req.path === '/') return next();
    try {
        const authorization = req.headers.authorization || '';
        const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : authorization;
        const session = verifySessionToken(token);
        if (!session) return res.status(401).json({ status: 'Error', message: 'Authentication required' });
        const user = await UserModel.findById(session.sub).select('-pass');
        if (!user || !user.isActive) return res.status(401).json({ status: 'Error', message: 'Session is no longer valid' });
        req.authUser = user;
        if (req.path.startsWith('/users') && user.role !== 'admin') {
            return res.status(403).json({ status: 'Error', message: 'Administrator access required' });
        }

        const permissionRules = [
            ['/products', 'GET', 'products'],
            ['/add-product', 'POST', 'addProduct'],
            ['/update-product/', 'PUT', 'addProduct'],
            ['/delete-product/', 'DELETE', 'addProduct'],
            ['/customers', 'GET', 'customers'],
            ['/add-customer', 'POST', 'addCustomer'],
            ['/update-customer/', 'PUT', 'addCustomer'],
            ['/delete-customer/', 'DELETE', 'addCustomer'],
            ['/invoices', 'GET', 'invoices'],
            ['/due-invoices', 'GET', 'dueList'],
            ['/create-invoice', 'POST', 'createInvoice'],
            ['/update-invoice/', 'PUT', 'createInvoice'],
            ['/delete-invoice/', 'DELETE', 'invoices'],
            ['/quotations', 'GET', 'quotations'],
            ['/create-quotation', 'POST', 'createQuotation'],
            ['/update-quotation/', 'PUT', 'createQuotation'],
            ['/delete-quotation/', 'DELETE', 'quotations'],
            ['/calculate-window', 'POST', 'windowMeasurement']
        ];
        const rule = permissionRules.find(([path, method]) =>
            req.method === method && (req.path === path || (path.endsWith('/') && req.path.startsWith(path)))
        );
        const permission = rule?.[2];
        if (user.role !== 'admin' && permission && user.permissions?.[permission] !== true) {
            return res.status(403).json({ status: 'Error', message: 'You do not have permission to perform this action' });
        }
        next();
    } catch (error) {
        console.error('Authentication middleware error:', error.message);
        res.status(401).json({ status: 'Error', message: 'Invalid session' });
    }
});

// --- API ROUTES ---

// Health check
app.get('/api', (req, res) => {
    res.json({ status: 'OK', message: 'API is running' });
});

// Login API
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
            return res.status(400).json({ status: 'Error', message: 'Username and password are required' });
        }
        const user = await UserModel.findOne({ username: username.trim() });
        if (!user || !user.isActive) {
            return res.status(401).json({ status: 'Error', message: 'Invalid username or password' });
        }

        const separator = String.fromCharCode(36);
        const isHashed = typeof user.pass === 'string' && user.pass.startsWith('scrypt' + separator);
        let passwordValid = false;
        if (isHashed) {
            const parts = user.pass.split(separator);
            const salt = parts[1];
            const storedHex = parts[2] || '';
            const derivedHex = crypto.scryptSync(password, salt, 64).toString('hex');
            const stored = Buffer.from(storedHex, 'hex');
            const derived = Buffer.from(derivedHex, 'hex');
            passwordValid = stored.length === derived.length && crypto.timingSafeEqual(stored, derived);
        } else {
            passwordValid = user.pass === password;
            if (passwordValid) {
                user.pass = hashPassword(password);
                await user.save();
            }
        }
        if (!passwordValid) {
            return res.status(401).json({ status: 'Error', message: 'Invalid username or password' });
        }

        const token = createSessionToken(user);
        return res.json({
            status: 'Success',
            token,
            user: {
                id: user._id,
                username: user.username,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                permissions: user.permissions
            }
        });
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ status: 'Error', message: 'Login failed' });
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
        const user = await UserModel.findById(req.authUser._id); 
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        if (user.pass !== currentPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        
        user.pass = hashPassword(newPassword);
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

// =====================================================
// WINDOW MEASUREMENT APIs
// =====================================================

// Calculate window measurements
app.post('/api/calculate-window', async (req, res) => {
    try {
        const { height, length } = req.body;

        if (!height || !length) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Height and Length are required' 
            });
        }

        const heightNum = parseFloat(height);
        const lengthNum = parseFloat(length);

        if (heightNum <= 0 || lengthNum <= 0) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Values must be greater than 0' 
            });
        }

        if (lengthNum <= 13) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Length must be greater than 13 mm' 
            });
        }

        // Format number (remove decimals if whole number)
        const formatMM = (val) => {
            const rounded = Math.round(val * 100) / 100;
            return rounded === Math.floor(rounded) ? Math.floor(rounded) : rounded;
        };

        // Convert inches to Suta text
        const toSutaText = (inches) => {
            const whole = Math.floor(inches);
            let suta = Math.round((inches - whole) * 8);
            let finalWhole = whole;
            
            if (suta === 8) {
                finalWhole += 1;
                suta = 0;
            }
            
            if (suta === 0) {
                return `${finalWhole} ইঞ্চি`;
            }
            return `${finalWhole}.${suta} সুতা`;
        };

        // Calculate measurements
        const o_side = heightNum;
        const o_top_bottom = lengthNum - 13;

        let s_top_bottom = null;
        let canCalculateSTopBottom = false;
        if (lengthNum > 153) {
            s_top_bottom = (lengthNum - 153) / 2;
            canCalculateSTopBottom = true;
        }

        let s_i_lock = null;
        let canCalculateLock = false;
        if (heightNum > 27) {
            s_i_lock = heightNum - 27;
            canCalculateLock = true;
        }

        let glass_height = null;
        let glass_height_suta = null;
        let canCalculateGlassHeight = false;
        if (heightNum > 107) {
            glass_height = heightNum - 107;
            const glass_height_in = glass_height / 25.4;
            glass_height_suta = toSutaText(glass_height_in);
            canCalculateGlassHeight = true;
        }

        let glass_length = null;
        let glass_length_suta = null;
        let canCalculateGlassLength = false;
        if (s_top_bottom !== null) {
            glass_length = s_top_bottom + 15;
            const glass_length_in = glass_length / 25.4;
            glass_length_suta = toSutaText(glass_length_in);
            canCalculateGlassLength = true;
        }

        const result = {
            input: {
                height: heightNum,
                length: lengthNum
            },
            measurements: {
                o_side: formatMM(o_side),
                o_top: formatMM(o_top_bottom),
                o_bottom: formatMM(o_top_bottom),
                s_top: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_bottom: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                i_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                glass_height: glass_height !== null ? formatMM(glass_height) : null,
                glass_height_suta: glass_height_suta,
                glass_length: glass_length !== null ? formatMM(glass_length) : null,
                glass_length_suta: glass_length_suta
            },
            warnings: {
                s_top_bottom: !canCalculateSTopBottom ? 'Length must be greater than 153 mm' : null,
                lock: !canCalculateLock ? 'Height must be greater than 27 mm' : null,
                glass_height: !canCalculateGlassHeight ? 'Height must be greater than 107 mm' : null,
                glass_length: !canCalculateGlassLength ? 'Length must be greater than 153 mm' : null
            }
        };

        res.json({ status: 'Success', data: result });
    } catch (error) {
        console.error('Window calculation error:', error);
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// Get calculation history (optional - if you want to save calculations)
app.get('/api/window-calculations', async (req, res) => {
    try {
        // This can be implemented if you want to save calculation history
        res.json({ status: 'Success', data: [] });
    } catch (error) {
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// =====================================================
// USER MANAGEMENT APIs
// =====================================================

// Get all users (Admin only)
app.get('/api/users', async (req, res) => {
    try {
        const users = await UserModel.find().select('-pass').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Get single user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-pass');
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Create new user (Admin only)
app.post('/api/users', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions } = req.body;
        
        // Check if username already exists
        const existingUser = await UserModel.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ status: 'Error', message: 'Username already exists' });
        }
        
        // Set default permissions for admin role
        let userPermissions = permissions;
        if (role === 'admin') {
            userPermissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const newUser = await UserModel.create({
            username,
            pass: hashPassword(pass),
            fullName: fullName || '',
            email: email || '',
            phone: phone || '',
            role: role || 'user',
            permissions: userPermissions || {},
            isActive: true
        });
        
        // Return user without password
        const userResponse = newUser.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Update user (Admin only)
app.put('/api/users/:id', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions, isActive } = req.body;
        
        const updateData = {
            updatedAt: Date.now()
        };
        
        if (username) updateData.username = username;
        if (pass) updateData.pass = hashPassword(pass);
        if (fullName !== undefined) updateData.fullName = fullName;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (role) updateData.role = role;
        if (permissions) updateData.permissions = permissions;
        if (isActive !== undefined) updateData.isActive = isActive;
        
        // If role changed to admin, give all permissions
        if (role === 'admin') {
            updateData.permissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const updatedUser = await UserModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).select('-pass');
        
        if (!updatedUser) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        res.json({ status: 'Success', data: updatedUser });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Delete user (Admin only)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        // Prevent deleting the last admin
        if (user.role === 'admin') {
            const adminCount = await UserModel.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return res.status(400).json({ 
                    status: 'Error', 
                    message: 'Cannot delete the last admin user' 
                });
            }
        }
        
        await UserModel.findByIdAndDelete(req.params.id);
        res.json({ status: 'Success', message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Toggle user active status
app.patch('/api/users/:id/toggle-active', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        user.isActive = !user.isActive;
        user.updatedAt = Date.now();
        await user.save();
        
        const userResponse = user.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Export for Vercel serverless
module.exports = app;
 + salt + '
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: String(user._id), iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })).toString('base64url');
    const unsigned = header + '.' + payload;
    const signature = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest('base64url');
    return unsigned + '.' + signature;
}
function verifySessionToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const unsigned = parts[0] + '.' + parts[1];
    const expected = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest();
    let actual;
    try { actual = Buffer.from(parts[2], 'base64url'); } catch { return null; }
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
        return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
    } catch { return null; }
}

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

// User Model (Updated with roles and permissions)
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    pass: { type: String, required: true },
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    role: { type: String, default: 'user', enum: ['admin', 'user', 'manager', 'staff'] },
    permissions: {
        dashboard: { type: Boolean, default: true },
        products: { type: Boolean, default: false },
        addProduct: { type: Boolean, default: false },
        customers: { type: Boolean, default: false },
        addCustomer: { type: Boolean, default: false },
        invoices: { type: Boolean, default: false },
        createInvoice: { type: Boolean, default: false },
        quotations: { type: Boolean, default: false },
        createQuotation: { type: Boolean, default: false },
        dueList: { type: Boolean, default: false },
        windowMeasurement: { type: Boolean, default: false },
        users: { type: Boolean, default: false }
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});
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

// Require a valid server-signed session for every private API route.
app.use('/api', async (req, res, next) => {
    if (req.path === '/login' || req.path === '/') return next();
    try {
        const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
        const session = verifySessionToken(token);
        if (!session) return res.status(401).json({ status: 'Error', message: 'Authentication required' });
        const user = await UserModel.findById(session.sub).select('-pass');
        if (!user || !user.isActive) return res.status(401).json({ status: 'Error', message: 'Session is no longer valid' });
        req.authUser = user;
        if (req.path.startsWith('/users') && user.role !== 'admin') {
            return res.status(403).json({ status: 'Error', message: 'Administrator access required' });
        }

        const permissionRules = [
            ['/products', 'GET', 'products'],
            ['/add-product', 'POST', 'addProduct'],
            ['/update-product/', 'PUT', 'addProduct'],
            ['/delete-product/', 'DELETE', 'addProduct'],
            ['/customers', 'GET', 'customers'],
            ['/add-customer', 'POST', 'addCustomer'],
            ['/update-customer/', 'PUT', 'addCustomer'],
            ['/delete-customer/', 'DELETE', 'addCustomer'],
            ['/invoices', 'GET', 'invoices'],
            ['/due-invoices', 'GET', 'dueList'],
            ['/create-invoice', 'POST', 'createInvoice'],
            ['/update-invoice/', 'PUT', 'createInvoice'],
            ['/delete-invoice/', 'DELETE', 'invoices'],
            ['/quotations', 'GET', 'quotations'],
            ['/create-quotation', 'POST', 'createQuotation'],
            ['/update-quotation/', 'PUT', 'createQuotation'],
            ['/delete-quotation/', 'DELETE', 'quotations'],
            ['/calculate-window', 'POST', 'windowMeasurement']
        ];
        const rule = permissionRules.find(([path, method]) =>
            req.method === method && (req.path === path || (path.endsWith('/') && req.path.startsWith(path)))
        );
        const permission = rule?.[2];
        if (user.role !== 'admin' && permission && user.permissions?.[permission] !== true) {
            return res.status(403).json({ status: 'Error', message: 'You do not have permission to perform this action' });
        }
        next();
    } catch (error) {
        console.error('Authentication middleware error:', error.message);
        res.status(401).json({ status: 'Error', message: 'Invalid session' });
    }
});

// --- API ROUTES ---

// Health check
app.get('/api', (req, res) => {
    res.json({ status: 'OK', message: 'API is running' });
});

// Login API
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await UserModel.findOne({ username: username });
        
        if (!user) {
            return res.json({ status: "Error", message: "User not found" });
        }
        
        if (!user.isActive) {
            return res.status(403).json({ status: "Error", message: "Account is deactivated" });
        }

        const isHashed = typeof user.pass === 'string' && user.pass.startsWith('scrypt
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: "Error", message: "Login failed", details: error.message });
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
        const user = await UserModel.findById(req.authUser._id); 
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        if (user.pass !== currentPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        
        const salt = crypto.randomBytes(16).toString('hex');
        user.pass = 'scrypt
        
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

// =====================================================
// WINDOW MEASUREMENT APIs
// =====================================================

// Calculate window measurements
app.post('/api/calculate-window', async (req, res) => {
    try {
        const { height, length } = req.body;

        if (!height || !length) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Height and Length are required' 
            });
        }

        const heightNum = parseFloat(height);
        const lengthNum = parseFloat(length);

        if (heightNum <= 0 || lengthNum <= 0) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Values must be greater than 0' 
            });
        }

        if (lengthNum <= 13) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Length must be greater than 13 mm' 
            });
        }

        // Format number (remove decimals if whole number)
        const formatMM = (val) => {
            const rounded = Math.round(val * 100) / 100;
            return rounded === Math.floor(rounded) ? Math.floor(rounded) : rounded;
        };

        // Convert inches to Suta text
        const toSutaText = (inches) => {
            const whole = Math.floor(inches);
            let suta = Math.round((inches - whole) * 8);
            let finalWhole = whole;
            
            if (suta === 8) {
                finalWhole += 1;
                suta = 0;
            }
            
            if (suta === 0) {
                return `${finalWhole} ইঞ্চি`;
            }
            return `${finalWhole}.${suta} সুতা`;
        };

        // Calculate measurements
        const o_side = heightNum;
        const o_top_bottom = lengthNum - 13;

        let s_top_bottom = null;
        let canCalculateSTopBottom = false;
        if (lengthNum > 153) {
            s_top_bottom = (lengthNum - 153) / 2;
            canCalculateSTopBottom = true;
        }

        let s_i_lock = null;
        let canCalculateLock = false;
        if (heightNum > 27) {
            s_i_lock = heightNum - 27;
            canCalculateLock = true;
        }

        let glass_height = null;
        let glass_height_suta = null;
        let canCalculateGlassHeight = false;
        if (heightNum > 107) {
            glass_height = heightNum - 107;
            const glass_height_in = glass_height / 25.4;
            glass_height_suta = toSutaText(glass_height_in);
            canCalculateGlassHeight = true;
        }

        let glass_length = null;
        let glass_length_suta = null;
        let canCalculateGlassLength = false;
        if (s_top_bottom !== null) {
            glass_length = s_top_bottom + 15;
            const glass_length_in = glass_length / 25.4;
            glass_length_suta = toSutaText(glass_length_in);
            canCalculateGlassLength = true;
        }

        const result = {
            input: {
                height: heightNum,
                length: lengthNum
            },
            measurements: {
                o_side: formatMM(o_side),
                o_top: formatMM(o_top_bottom),
                o_bottom: formatMM(o_top_bottom),
                s_top: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_bottom: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                i_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                glass_height: glass_height !== null ? formatMM(glass_height) : null,
                glass_height_suta: glass_height_suta,
                glass_length: glass_length !== null ? formatMM(glass_length) : null,
                glass_length_suta: glass_length_suta
            },
            warnings: {
                s_top_bottom: !canCalculateSTopBottom ? 'Length must be greater than 153 mm' : null,
                lock: !canCalculateLock ? 'Height must be greater than 27 mm' : null,
                glass_height: !canCalculateGlassHeight ? 'Height must be greater than 107 mm' : null,
                glass_length: !canCalculateGlassLength ? 'Length must be greater than 153 mm' : null
            }
        };

        res.json({ status: 'Success', data: result });
    } catch (error) {
        console.error('Window calculation error:', error);
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// Get calculation history (optional - if you want to save calculations)
app.get('/api/window-calculations', async (req, res) => {
    try {
        // This can be implemented if you want to save calculation history
        res.json({ status: 'Success', data: [] });
    } catch (error) {
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// =====================================================
// USER MANAGEMENT APIs
// =====================================================

// Get all users (Admin only)
app.get('/api/users', async (req, res) => {
    try {
        const users = await UserModel.find().select('-pass').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Get single user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-pass');
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Create new user (Admin only)
app.post('/api/users', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions } = req.body;
        
        // Check if username already exists
        const existingUser = await UserModel.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ status: 'Error', message: 'Username already exists' });
        }
        
        // Set default permissions for admin role
        let userPermissions = permissions;
        if (role === 'admin') {
            userPermissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const newUser = await UserModel.create({
            username,
            pass: hashPassword(pass),
            fullName: fullName || '',
            email: email || '',
            phone: phone || '',
            role: role || 'user',
            permissions: userPermissions || {},
            isActive: true
        });
        
        // Return user without password
        const userResponse = newUser.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Update user (Admin only)
app.put('/api/users/:id', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions, isActive } = req.body;
        
        const updateData = {
            updatedAt: Date.now()
        };
        
        if (username) updateData.username = username;
        if (pass) updateData.pass = hashPassword(pass);
        if (fullName !== undefined) updateData.fullName = fullName;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (role) updateData.role = role;
        if (permissions) updateData.permissions = permissions;
        if (isActive !== undefined) updateData.isActive = isActive;
        
        // If role changed to admin, give all permissions
        if (role === 'admin') {
            updateData.permissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const updatedUser = await UserModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).select('-pass');
        
        if (!updatedUser) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        res.json({ status: 'Success', data: updatedUser });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Delete user (Admin only)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        // Prevent deleting the last admin
        if (user.role === 'admin') {
            const adminCount = await UserModel.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return res.status(400).json({ 
                    status: 'Error', 
                    message: 'Cannot delete the last admin user' 
                });
            }
        }
        
        await UserModel.findByIdAndDelete(req.params.id);
        res.json({ status: 'Success', message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Toggle user active status
app.patch('/api/users/:id/toggle-active', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        user.isActive = !user.isActive;
        user.updatedAt = Date.now();
        await user.save();
        
        const userResponse = user.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Export for Vercel serverless
module.exports = app;
function createSessionToken(user) {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: String(user._id), iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })).toString('base64url');
    const unsigned = header + '.' + payload;
    const signature = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest('base64url');
    return unsigned + '.' + signature;
}
function verifySessionToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const unsigned = parts[0] + '.' + parts[1];
    const expected = crypto.createHmac('sha256', sessionSecret()).update(unsigned).digest();
    let actual;
    try { actual = Buffer.from(parts[2], 'base64url'); } catch { return null; }
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
        return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
    } catch { return null; }
}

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

// User Model (Updated with roles and permissions)
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    pass: { type: String, required: true },
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    role: { type: String, default: 'user', enum: ['admin', 'user', 'manager', 'staff'] },
    permissions: {
        dashboard: { type: Boolean, default: true },
        products: { type: Boolean, default: false },
        addProduct: { type: Boolean, default: false },
        customers: { type: Boolean, default: false },
        addCustomer: { type: Boolean, default: false },
        invoices: { type: Boolean, default: false },
        createInvoice: { type: Boolean, default: false },
        quotations: { type: Boolean, default: false },
        createQuotation: { type: Boolean, default: false },
        dueList: { type: Boolean, default: false },
        windowMeasurement: { type: Boolean, default: false },
        users: { type: Boolean, default: false }
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});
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

// Require a valid server-signed session for every private API route.
app.use('/api', async (req, res, next) => {
    if (req.path === '/login' || req.path === '/') return next();
    try {
        const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
        const session = verifySessionToken(token);
        if (!session) return res.status(401).json({ status: 'Error', message: 'Authentication required' });
        const user = await UserModel.findById(session.sub).select('-pass');
        if (!user || !user.isActive) return res.status(401).json({ status: 'Error', message: 'Session is no longer valid' });
        req.authUser = user;
        if (req.path.startsWith('/users') && user.role !== 'admin') {
            return res.status(403).json({ status: 'Error', message: 'Administrator access required' });
        }

        const permissionRules = [
            ['/products', 'GET', 'products'],
            ['/add-product', 'POST', 'addProduct'],
            ['/update-product/', 'PUT', 'addProduct'],
            ['/delete-product/', 'DELETE', 'addProduct'],
            ['/customers', 'GET', 'customers'],
            ['/add-customer', 'POST', 'addCustomer'],
            ['/update-customer/', 'PUT', 'addCustomer'],
            ['/delete-customer/', 'DELETE', 'addCustomer'],
            ['/invoices', 'GET', 'invoices'],
            ['/due-invoices', 'GET', 'dueList'],
            ['/create-invoice', 'POST', 'createInvoice'],
            ['/update-invoice/', 'PUT', 'createInvoice'],
            ['/delete-invoice/', 'DELETE', 'invoices'],
            ['/quotations', 'GET', 'quotations'],
            ['/create-quotation', 'POST', 'createQuotation'],
            ['/update-quotation/', 'PUT', 'createQuotation'],
            ['/delete-quotation/', 'DELETE', 'quotations'],
            ['/calculate-window', 'POST', 'windowMeasurement']
        ];
        const rule = permissionRules.find(([path, method]) =>
            req.method === method && (req.path === path || (path.endsWith('/') && req.path.startsWith(path)))
        );
        const permission = rule?.[2];
        if (user.role !== 'admin' && permission && user.permissions?.[permission] !== true) {
            return res.status(403).json({ status: 'Error', message: 'You do not have permission to perform this action' });
        }
        next();
    } catch (error) {
        console.error('Authentication middleware error:', error.message);
        res.status(401).json({ status: 'Error', message: 'Invalid session' });
    }
});

// --- API ROUTES ---

// Health check
app.get('/api', (req, res) => {
    res.json({ status: 'OK', message: 'API is running' });
});

// Login API
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await UserModel.findOne({ username: username });
        
        if (!user) {
            return res.json({ status: "Error", message: "User not found" });
        }
        
        if (!user.isActive) {
            return res.status(403).json({ status: "Error", message: "Account is deactivated" });
        }

        const isHashed = typeof user.pass === 'string' && user.pass.startsWith('scrypt
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: "Error", message: "Login failed", details: error.message });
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
        const user = await UserModel.findById(req.authUser._id); 
        
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        if (user.pass !== currentPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        
        const salt = crypto.randomBytes(16).toString('hex');
        user.pass = 'scrypt
        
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

// =====================================================
// WINDOW MEASUREMENT APIs
// =====================================================

// Calculate window measurements
app.post('/api/calculate-window', async (req, res) => {
    try {
        const { height, length } = req.body;

        if (!height || !length) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Height and Length are required' 
            });
        }

        const heightNum = parseFloat(height);
        const lengthNum = parseFloat(length);

        if (heightNum <= 0 || lengthNum <= 0) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Values must be greater than 0' 
            });
        }

        if (lengthNum <= 13) {
            return res.status(400).json({ 
                status: 'Error', 
                message: 'Length must be greater than 13 mm' 
            });
        }

        // Format number (remove decimals if whole number)
        const formatMM = (val) => {
            const rounded = Math.round(val * 100) / 100;
            return rounded === Math.floor(rounded) ? Math.floor(rounded) : rounded;
        };

        // Convert inches to Suta text
        const toSutaText = (inches) => {
            const whole = Math.floor(inches);
            let suta = Math.round((inches - whole) * 8);
            let finalWhole = whole;
            
            if (suta === 8) {
                finalWhole += 1;
                suta = 0;
            }
            
            if (suta === 0) {
                return `${finalWhole} ইঞ্চি`;
            }
            return `${finalWhole}.${suta} সুতা`;
        };

        // Calculate measurements
        const o_side = heightNum;
        const o_top_bottom = lengthNum - 13;

        let s_top_bottom = null;
        let canCalculateSTopBottom = false;
        if (lengthNum > 153) {
            s_top_bottom = (lengthNum - 153) / 2;
            canCalculateSTopBottom = true;
        }

        let s_i_lock = null;
        let canCalculateLock = false;
        if (heightNum > 27) {
            s_i_lock = heightNum - 27;
            canCalculateLock = true;
        }

        let glass_height = null;
        let glass_height_suta = null;
        let canCalculateGlassHeight = false;
        if (heightNum > 107) {
            glass_height = heightNum - 107;
            const glass_height_in = glass_height / 25.4;
            glass_height_suta = toSutaText(glass_height_in);
            canCalculateGlassHeight = true;
        }

        let glass_length = null;
        let glass_length_suta = null;
        let canCalculateGlassLength = false;
        if (s_top_bottom !== null) {
            glass_length = s_top_bottom + 15;
            const glass_length_in = glass_length / 25.4;
            glass_length_suta = toSutaText(glass_length_in);
            canCalculateGlassLength = true;
        }

        const result = {
            input: {
                height: heightNum,
                length: lengthNum
            },
            measurements: {
                o_side: formatMM(o_side),
                o_top: formatMM(o_top_bottom),
                o_bottom: formatMM(o_top_bottom),
                s_top: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_bottom: s_top_bottom !== null ? formatMM(s_top_bottom) : null,
                s_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                i_lock: s_i_lock !== null ? formatMM(s_i_lock) : null,
                glass_height: glass_height !== null ? formatMM(glass_height) : null,
                glass_height_suta: glass_height_suta,
                glass_length: glass_length !== null ? formatMM(glass_length) : null,
                glass_length_suta: glass_length_suta
            },
            warnings: {
                s_top_bottom: !canCalculateSTopBottom ? 'Length must be greater than 153 mm' : null,
                lock: !canCalculateLock ? 'Height must be greater than 27 mm' : null,
                glass_height: !canCalculateGlassHeight ? 'Height must be greater than 107 mm' : null,
                glass_length: !canCalculateGlassLength ? 'Length must be greater than 153 mm' : null
            }
        };

        res.json({ status: 'Success', data: result });
    } catch (error) {
        console.error('Window calculation error:', error);
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// Get calculation history (optional - if you want to save calculations)
app.get('/api/window-calculations', async (req, res) => {
    try {
        // This can be implemented if you want to save calculation history
        res.json({ status: 'Success', data: [] });
    } catch (error) {
        res.status(500).json({ status: 'Error', error: error.message });
    }
});

// =====================================================
// USER MANAGEMENT APIs
// =====================================================

// Get all users (Admin only)
app.get('/api/users', async (req, res) => {
    try {
        const users = await UserModel.find().select('-pass').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Get single user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id).select('-pass');
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Create new user (Admin only)
app.post('/api/users', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions } = req.body;
        
        // Check if username already exists
        const existingUser = await UserModel.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ status: 'Error', message: 'Username already exists' });
        }
        
        // Set default permissions for admin role
        let userPermissions = permissions;
        if (role === 'admin') {
            userPermissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const newUser = await UserModel.create({
            username,
            pass: hashPassword(pass),
            fullName: fullName || '',
            email: email || '',
            phone: phone || '',
            role: role || 'user',
            permissions: userPermissions || {},
            isActive: true
        });
        
        // Return user without password
        const userResponse = newUser.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Update user (Admin only)
app.put('/api/users/:id', async (req, res) => {
    try {
        const { username, pass, fullName, email, phone, role, permissions, isActive } = req.body;
        
        const updateData = {
            updatedAt: Date.now()
        };
        
        if (username) updateData.username = username;
        if (pass) updateData.pass = hashPassword(pass);
        if (fullName !== undefined) updateData.fullName = fullName;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (role) updateData.role = role;
        if (permissions) updateData.permissions = permissions;
        if (isActive !== undefined) updateData.isActive = isActive;
        
        // If role changed to admin, give all permissions
        if (role === 'admin') {
            updateData.permissions = {
                dashboard: true,
                products: true,
                addProduct: true,
                customers: true,
                addCustomer: true,
                invoices: true,
                createInvoice: true,
                quotations: true,
                createQuotation: true,
                dueList: true,
                windowMeasurement: true,
                users: true
            };
        }
        
        const updatedUser = await UserModel.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).select('-pass');
        
        if (!updatedUser) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        res.json({ status: 'Success', data: updatedUser });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Delete user (Admin only)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        // Prevent deleting the last admin
        if (user.role === 'admin') {
            const adminCount = await UserModel.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return res.status(400).json({ 
                    status: 'Error', 
                    message: 'Cannot delete the last admin user' 
                });
            }
        }
        
        await UserModel.findByIdAndDelete(req.params.id);
        res.json({ status: 'Success', message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Toggle user active status
app.patch('/api/users/:id/toggle-active', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ status: 'Error', message: 'User not found' });
        }
        
        user.isActive = !user.isActive;
        user.updatedAt = Date.now();
        await user.save();
        
        const userResponse = user.toObject();
        delete userResponse.pass;
        
        res.json({ status: 'Success', data: userResponse });
    } catch (err) {
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Export for Vercel serverless
module.exports = app;
