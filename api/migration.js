// Migration script to update existing admin user with permissions
const mongoose = require('mongoose');
require('dotenv').config();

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
        users: { type: Boolean, default: false }
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model("users", UserSchema);

async function migrateUsers() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Find all users
        const users = await UserModel.find();
        console.log(`📊 Found ${users.length} users`);

        for (const user of users) {
            console.log(`\n👤 Checking user: ${user.username}`);
            
            let needsUpdate = false;
            const updates = {};

            // Check if permissions field exists
            if (!user.permissions) {
                needsUpdate = true;
                // If user is admin or username is 'Admin', give all permissions
                if (user.role === 'admin' || user.username === 'Admin') {
                    updates.permissions = {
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
                        users: true
                    };
                    updates.role = 'admin';
                    updates.isActive = true;
                    console.log('   ✅ Will add admin permissions');
                } else {
                    // Default permissions for non-admin
                    updates.permissions = {
                        dashboard: true,
                        products: false,
                        addProduct: false,
                        customers: false,
                        addCustomer: false,
                        invoices: false,
                        createInvoice: false,
                        quotations: false,
                        createQuotation: false,
                        dueList: false,
                        users: false
                    };
                    console.log('   ✅ Will add default permissions');
                }
            }

            // Check if role field is missing
            if (!user.role) {
                needsUpdate = true;
                updates.role = user.username === 'Admin' ? 'admin' : 'user';
                console.log(`   ✅ Will set role to: ${updates.role}`);
            }

            // Check if isActive field is missing
            if (user.isActive === undefined) {
                needsUpdate = true;
                updates.isActive = true;
                console.log('   ✅ Will set isActive to true');
            }

            // Update if needed
            if (needsUpdate) {
                await UserModel.updateOne(
                    { _id: user._id },
                    { $set: updates }
                );
                console.log('   ✅ User updated successfully!');
            } else {
                console.log('   ℹ️  User already has all fields');
            }
        }

        console.log('\n🎉 Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

// Run migration
migrateUsers();
