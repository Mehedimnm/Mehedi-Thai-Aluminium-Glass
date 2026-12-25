import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, Search, Edit2, Trash2, Shield, User, Lock, 
    Mail, Phone, Eye, EyeOff, Save, X, CheckCircle, XCircle, 
    AlertTriangle, UserPlus, Key
} from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalUsers: 0, activeUsers: 0, admins: 0 });
    
    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [successToast, setSuccessToast] = useState(null);
    
    const [formData, setFormData] = useState({
        username: '',
        pass: '',
        fullName: '',
        email: '',
        phone: '',
        role: 'user',
        permissions: {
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
            windowMeasurement: false,
            users: false
        },
        isActive: true
    });

    const [showPassword, setShowPassword] = useState(false);

    const permissionLabels = {
        dashboard: 'Dashboard',
        products: 'Product List',
        addProduct: 'Add Product',
        customers: 'Customer List',
        addCustomer: 'Add Customer',
        invoices: 'Invoice List',
        createInvoice: 'Create Invoice',
        quotations: 'Quotation List',
        createQuotation: 'Create Quotation',
        dueList: 'Due List',
        windowMeasurement: 'Window Measurement',
        users: 'User Management'
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/users');
            setUsers(response.data);
            calculateStats(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            showSuccess('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const totalUsers = data.length;
        const activeUsers = data.filter(u => u.isActive).length;
        const admins = data.filter(u => u.role === 'admin').length;
        setStats({ totalUsers, activeUsers, admins });
    };

    const showSuccess = (msg) => {
        setSuccessToast(msg);
        setTimeout(() => setSuccessToast(null), 3000);
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handlePermissionChange = (permission) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [permission]: !prev.permissions[permission]
            }
        }));
    };

    const handleRoleChange = (role) => {
        if (role === 'admin') {
            setFormData(prev => ({
                ...prev,
                role: 'admin',
                permissions: Object.keys(prev.permissions).reduce((acc, key) => {
                    acc[key] = true;
                    return acc;
                }, {})
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                role: role
            }));
        }
    };

    const openAddModal = () => {
        setEditingUser(null);
        setFormData({
            username: '',
            pass: '',
            fullName: '',
            email: '',
            phone: '',
            role: 'user',
            permissions: {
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
                windowMeasurement: false,
                users: false
            },
            isActive: true
        });
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            pass: '',
            fullName: user.fullName || '',
            email: user.email || '',
            phone: user.phone || '',
            role: user.role,
            permissions: user.permissions,
            isActive: user.isActive
        });
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        setShowPassword(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.username.trim()) {
            showSuccess('Username is required');
            return;
        }
        
        if (!editingUser && !formData.pass.trim()) {
            showSuccess('Password is required');
            return;
        }

        setProcessing(true);
        try {
            if (editingUser) {
                const response = await axios.put(`/api/users/${editingUser._id}`, formData);
                if (response.data.status === 'Success') {
                    const updatedList = users.map(u => u._id === editingUser._id ? response.data.data : u);
                    setUsers(updatedList);
                    calculateStats(updatedList);
                    closeModal();
                    showSuccess('User updated successfully');
                }
            } else {
                const response = await axios.post('/api/users', formData);
                if (response.data.status === 'Success') {
                    const updatedList = [...users, response.data.data];
                    setUsers(updatedList);
                    calculateStats(updatedList);
                    closeModal();
                    showSuccess('User created successfully');
                } else if (response.data.message === 'Username already exists') {
                    showSuccess('Username already exists');
                }
            }
        } catch (error) {
            console.error('Error saving user:', error);
            showSuccess(error.response?.data?.message || 'Failed to save user');
        } finally {
            setProcessing(false);
        }
    };

    const confirmDelete = (userId) => {
        setDeleteId(userId);
    };

    const executeDelete = async () => {
        setProcessing(true);
        try {
            const response = await axios.delete(`/api/users/${deleteId}`);
            if (response.data.status === 'Success') {
                const updatedList = users.filter(u => u._id !== deleteId);
                setUsers(updatedList);
                calculateStats(updatedList);
                setDeleteId(null);
                showSuccess('User deleted successfully');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            showSuccess(error.response?.data?.message || 'Failed to delete user');
        } finally {
            setProcessing(false);
        }
    };

    const toggleUserStatus = async (userId) => {
        try {
            const response = await axios.patch(`/api/users/${userId}/toggle-active`);
            if (response.data.status === 'Success') {
                const updatedList = users.map(u => u._id === userId ? response.data.data : u);
                setUsers(updatedList);
                calculateStats(updatedList);
                showSuccess('User status updated');
            }
        } catch (error) {
            console.error('Error toggling user status:', error);
            showSuccess('Failed to update user status');
        }
    };

    const getRoleBadgeColor = (role) => {
        switch(role) {
            case 'admin': return 'bg-red-50 text-red-600 border-red-200';
            case 'manager': return 'bg-blue-50 text-blue-600 border-blue-200';
            case 'staff': return 'bg-green-50 text-green-600 border-green-200';
            default: return 'bg-slate-50 text-slate-600 border-slate-200';
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.fullName && user.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Success Toast */}
            <AnimatePresence>
                {successToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-4 right-4 z-50 bg-white border-l-4 border-green-500 rounded-lg shadow-xl p-4 flex items-center gap-3"
                    >
                        <CheckCircle className="text-green-500" size={24} />
                        <span className="font-medium text-slate-800">{successToast}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Total Users</p>
                            <p className="text-3xl font-black text-blue-900 mt-2">{stats.totalUsers}</p>
                        </div>
                        <Users className="text-blue-500 opacity-20" size={48} strokeWidth={1.5} />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Active Users</p>
                            <p className="text-3xl font-black text-green-900 mt-2">{stats.activeUsers}</p>
                        </div>
                        <CheckCircle className="text-green-500 opacity-20" size={48} strokeWidth={1.5} />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-5 border border-red-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-red-600 uppercase tracking-wider">Admins</p>
                            <p className="text-3xl font-black text-red-900 mt-2">{stats.admins}</p>
                        </div>
                        <Shield className="text-red-500 opacity-20" size={48} strokeWidth={1.5} />
                    </div>
                </div>
            </div>

            {/* Header & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                            <Shield className="text-slate-800" size={28} strokeWidth={2.5} />
                            User Management
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">Manage system users and permissions</p>
                    </div>

                    <button
                        onClick={openAddModal}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-5 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-slate-800/20"
                    >
                        <UserPlus size={20} strokeWidth={2.5} />
                        Add New User
                    </button>
                </div>

                {/* Search Bar */}
                <div className="mt-4 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search users by name, username, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors text-sm"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50 border-b-2 border-slate-200">
                                <th className="text-left px-6 py-4 text-xs font-black text-slate-600 uppercase tracking-wider">User</th>
                                <th className="text-left px-6 py-4 text-xs font-black text-slate-600 uppercase tracking-wider">Contact</th>
                                <th className="text-left px-6 py-4 text-xs font-black text-slate-600 uppercase tracking-wider">Role</th>
                                <th className="text-left px-6 py-4 text-xs font-black text-slate-600 uppercase tracking-wider">Status</th>
                                <th className="text-center px-6 py-4 text-xs font-black text-slate-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center">
                                                <User className="text-white" size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{user.fullName || user.username}</p>
                                                <p className="text-xs text-slate-500">@{user.username}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-slate-800">{user.email || '-'}</p>
                                        <p className="text-xs text-slate-500">{user.phone || '-'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getRoleBadgeColor(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => toggleUserStatus(user._id)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                                                user.isActive 
                                                    ? 'bg-green-50 text-green-600 hover:bg-green-100' 
                                                    : 'bg-red-50 text-red-600 hover:bg-red-100'
                                            }`}
                                        >
                                            {user.isActive ? (
                                                <><CheckCircle size={14} /> Active</>
                                            ) : (
                                                <><XCircle size={14} /> Inactive</>
                                            )}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => openEditModal(user)}
                                                className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => confirmDelete(user._id)}
                                                className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredUsers.length === 0 && (
                        <div className="text-center py-12">
                            <Users size={48} className="mx-auto mb-4 text-slate-300" />
                            <p className="text-slate-500">No users found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                        >
                            {/* Modal Header */}
                            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                                <h2 className="text-xl font-black text-slate-800">
                                    {editingUser ? 'Edit User' : 'Add New User'}
                                </h2>
                                <button
                                    onClick={closeModal}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                {/* Basic Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            <User size={16} className="inline mr-1" />
                                            Username *
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            <Lock size={16} className="inline mr-1" />
                                            Password {!editingUser && '*'}
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="pass"
                                                value={formData.pass}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                                required={!editingUser}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        {editingUser && (
                                            <p className="text-xs text-slate-500 mt-1">Leave empty to keep current password</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            <Mail size={16} className="inline mr-1" />
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            <Phone size={16} className="inline mr-1" />
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            <Shield size={16} className="inline mr-1" />
                                            Role *
                                        </label>
                                        <select
                                            value={formData.role}
                                            onChange={(e) => handleRoleChange(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 transition-colors"
                                        >
                                            <option value="user">User</option>
                                            <option value="staff">Staff</option>
                                            <option value="manager">Manager</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Permissions */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-3">
                                        <Key size={16} className="inline mr-1" />
                                        Permissions
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border-2 border-slate-200">
                                        {Object.keys(formData.permissions).map((permission) => (
                                            <label
                                                key={permission}
                                                className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded-lg transition"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.permissions[permission]}
                                                    onChange={() => handlePermissionChange(permission)}
                                                    disabled={formData.role === 'admin'}
                                                    className="w-4 h-4 text-slate-800 rounded focus:ring-2 focus:ring-slate-800"
                                                />
                                                <span className="text-sm text-slate-700">
                                                    {permissionLabels[permission]}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    {formData.role === 'admin' && (
                                        <p className="text-xs text-blue-600 mt-2">
                                            * Admin role has all permissions enabled
                                        </p>
                                    )}
                                </div>

                                {/* Active Status */}
                                <div>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleInputChange}
                                            className="w-4 h-4 text-slate-800 rounded focus:ring-2 focus:ring-slate-800"
                                        />
                                        <span className="text-sm font-bold text-slate-700">
                                            Active User
                                        </span>
                                    </label>
                                </div>

                                {/* Modal Footer */}
                                <div className="flex gap-3 justify-end border-t pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-3 border-2 border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold text-slate-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-all font-bold flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {processing ? (
                                            <>Processing...</>
                                        ) : (
                                            <>
                                                <Save size={18} />
                                                {editingUser ? 'Update' : 'Create'}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {deleteId && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={() => setDeleteId(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                                    <AlertTriangle className="text-red-600" size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-800">Delete User?</h3>
                                    <p className="text-sm text-slate-500">This action cannot be undone</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setDeleteId(null)}
                                    disabled={processing}
                                    className="flex-1 px-4 py-3 border-2 border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold text-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={executeDelete}
                                    disabled={processing}
                                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-bold disabled:opacity-50"
                                >
                                    {processing ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserManagement;
