// Get user data from localStorage
export const getUserData = () => {
    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            const parsed = JSON.parse(userData);
            console.log('👤 User Data:', parsed); // Debug
            return parsed;
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }
    console.warn('⚠️ No user data found in localStorage'); // Debug
    return null;
};

// Check if user has specific permission
export const hasPermission = (permission) => {
    const user = getUserData();
    if (!user) {
        console.warn(`⚠️ No user, permission "${permission}" denied`); // Debug
        return false;
    }
    
    // Admin has all permissions
    if (user.role === 'admin') {
        console.log(`✅ Admin user, permission "${permission}" granted`); // Debug
        return true;
    }
    
    const hasAccess = user.permissions && user.permissions[permission] === true;
    console.log(`${hasAccess ? '✅' : '❌'} Permission "${permission}": ${hasAccess}`); // Debug
    
    return hasAccess;
};

// Check if user is admin
export const isAdmin = () => {
    const user = getUserData();
    return user && user.role === 'admin';
};

// Get user role
export const getUserRole = () => {
    const user = getUserData();
    return user ? user.role : null;
};

// Get user full name or username
export const getUserName = () => {
    const user = getUserData();
    if (!user) return 'User';
    return user.fullName || user.username || 'User';
};

// Get menu items based on permissions
export const getAuthorizedMenuItems = () => {
    const allMenuItems = [
        {
            path: '/dashboard',
            label: 'ড্যাশবোর্ড',
            icon: 'LayoutDashboard',
            permission: 'dashboard'
        },
        {
            path: '/products',
            label: 'প্রোডাক্ট লিস্ট',
            icon: 'Package',
            permission: 'products'
        },
        {
            path: '/add-product',
            label: 'প্রোডাক্ট এড করুন',
            icon: 'PackagePlus',
            permission: 'addProduct'
        },
        {
            path: '/customers',
            label: 'কাস্টমার লিস্ট',
            icon: 'Users',
            permission: 'customers'
        },
        {
            path: '/add-customer',
            label: 'কাস্টমার এড করুন',
            icon: 'UserPlus',
            permission: 'addCustomer'
        },
        {
            path: '/invoices',
            label: 'ইনভয়েস লিস্ট',
            icon: 'FileText',
            permission: 'invoices'
        },
        {
            path: '/create-invoice',
            label: 'ইনভয়েস তৈরি করুন',
            icon: 'Receipt',
            permission: 'createInvoice'
        },
        {
            path: '/quotations',
            label: 'কোটেশন লিস্ট',
            icon: 'Files',
            permission: 'quotations'
        },
        {
            path: '/create-quotation',
            label: 'কোটেশন তৈরি করুন',
            icon: 'FileSpreadsheet',
            permission: 'createQuotation'
        },
        {
            path: '/due-list',
            label: 'বাকি লিস্ট',
            icon: 'Wallet',
            permission: 'dueList'
        },
        {
            path: '/users',
            label: 'ইউজার ম্যানেজমেন্ট',
            icon: 'Shield',
            permission: 'users'
        }
    ];

    // Filter menu items based on permissions
    return allMenuItems.filter(item => hasPermission(item.permission));
};

// Clear user data on logout
export const clearUserData = () => {
    localStorage.removeItem('userData');
};
