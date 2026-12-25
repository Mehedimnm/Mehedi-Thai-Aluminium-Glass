// Get user data from localStorage
export const getUserData = () => {
    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            return JSON.parse(userData);
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }
    return null;
};

// Check if user has specific permission
export const hasPermission = (permission) => {
    const user = getUserData();
    if (!user) return false;
    
    // Admin has all permissions
    if (user.role === 'admin') return true;
    
    return user.permissions && user.permissions[permission] === true;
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
            path: '/window-measurement',
            label: 'জানালার মাপ',
            icon: 'Ruler',
            permission: 'windowMeasurement'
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
