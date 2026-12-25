import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, Plus, Edit2, Trash2, Shield, User, Lock, 
    Mail, Phone, CheckCircle, XCircle, Eye, EyeOff, Save, X
} from 'lucide-react';
import Swal from 'sweetalert2';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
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
            users: false
        },
        isActive: true
    });

    const [showPassword, setShowPassword] = useState(false);

    // Permission labels in Bangla
    const permissionLabels = {
        dashboard: 'ড্যাশবোর্ড',
        products: 'প্রোডাক্ট লিস্ট',
        addProduct: 'প্রোডাক্ট যোগ করুন',
        customers: 'কাস্টমার লিস্ট',
        addCustomer: 'কাস্টমার যোগ করুন',
        invoices: 'ইনভয়েস লিস্ট',
        createInvoice: 'ইনভয়েস তৈরি করুন',
        quotations: 'কোটেশন লিস্ট',
        createQuotation: 'কোটেশন তৈরি করুন',
        dueList: 'বাকি লিস্ট',
        users: 'ইউজার ম্যানেজমেন্ট'
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            Swal.fire('Error!', 'Failed to load users', 'error');
        } finally {
            setLoading(false);
        }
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
            // Admin gets all permissions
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.username.trim()) {
            Swal.fire('Warning!', 'Username is required', 'warning');
            return;
        }
        
        if (!editingUser && !formData.pass.trim()) {
            Swal.fire('Warning!', 'Password is required', 'warning');
            return;
        }

        try {
            if (editingUser) {
                // Update user
                const response = await axios.put(`/api/users/${editingUser._id}`, formData);
                if (response.data.status === 'Success') {
                    Swal.fire('Success!', 'User updated successfully', 'success');
                    fetchUsers();
                    closeModal();
                }
            } else {
                // Create new user
                const response = await axios.post('/api/users', formData);
                if (response.data.status === 'Success') {
                    Swal.fire('Success!', 'User created successfully', 'success');
                    fetchUsers();
                    closeModal();
                } else if (response.data.message === 'Username already exists') {
                    Swal.fire('Error!', 'Username already exists', 'error');
                }
            }
        } catch (error) {
            console.error('Error saving user:', error);
            Swal.fire('Error!', error.response?.data?.message || 'Failed to save user', 'error');
        }
    };

    const handleEdit = (user) => {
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
        setShowModal(true);
    };

    const handleDelete = async (userId, username) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `Delete user "${username}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.delete(`/api/users/${userId}`);
                if (response.data.status === 'Success') {
                    Swal.fire('Deleted!', 'User has been deleted', 'success');
                    fetchUsers();
                }
            } catch (error) {
                console.error('Error deleting user:', error);
                Swal.fire('Error!', error.response?.data?.message || 'Failed to delete user', 'error');
            }
        }
    };

    const toggleUserStatus = async (userId) => {
        try {
            const response = await axios.patch(`/api/users/${userId}/toggle-active`);
            if (response.data.status === 'Success') {
                Swal.fire('Success!', 'User status updated', 'success');
                fetchUsers();
            }
        } catch (error) {
            console.error('Error toggling user status:', error);
            Swal.fire('Error!', 'Failed to update user status', 'error');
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
                users: false
            },
            isActive: true
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingUser(null);
        setShowPassword(false);
    };

    const getRoleBadgeColor = (role) => {
        switch(role) {
            case 'admin': return 'bg-red-100 text-red-800';
            case 'manager': return 'bg-blue-100 text-blue-800';
            case 'staff': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="text-blue-500" />
                        ইউজার ম্যানেজমেন্ট
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Manage system users and their permissions</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                >
                    <Plus size={20} />
                    নতুন ইউজার
                </button>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contact
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="text-blue-600" size={20} />
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">
                                                {user.fullName || user.username}
                                            </div>
                                            <div className="text-sm text-gray-500">@{user.username}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{user.email || '-'}</div>
                                    <div className="text-sm text-gray-500">{user.phone || '-'}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <button
                                        onClick={() => toggleUserStatus(user._id)}
                                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                                            user.isActive 
                                                ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                                        }`}
                                    >
                                        {user.isActive ? (
                                            <><CheckCircle size={14} /> Active</>
                                        ) : (
                                            <><XCircle size={14} /> Inactive</>
                                        )}
                                    </button>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(user)}
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user._id, user.username)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {users.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Users size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No users found</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                        >
                            {/* Modal Header */}
                            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-gray-800">
                                    {editingUser ? 'ইউজার এডিট করুন' : 'নতুন ইউজার যোগ করুন'}
                                </h2>
                                <button
                                    onClick={closeModal}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <form onSubmit={handleSubmit} className="p-6">
                                {/* Basic Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <User size={16} className="inline mr-1" />
                                            Username *
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Lock size={16} className="inline mr-1" />
                                            Password {!editingUser && '*'}
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="pass"
                                                value={formData.pass}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                required={!editingUser}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        {editingUser && (
                                            <p className="text-xs text-gray-500 mt-1">Leave empty to keep current password</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Mail size={16} className="inline mr-1" />
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Phone size={16} className="inline mr-1" />
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Shield size={16} className="inline mr-1" />
                                            Role *
                                        </label>
                                        <select
                                            value={formData.role}
                                            onChange={(e) => handleRoleChange(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="user">User</option>
                                            <option value="staff">Staff</option>
                                            <option value="manager">Manager</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Permissions */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        <Shield size={16} className="inline mr-1" />
                                        Permissions
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-lg">
                                        {Object.keys(formData.permissions).map((permission) => (
                                            <label
                                                key={permission}
                                                className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded transition"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.permissions[permission]}
                                                    onChange={() => handlePermissionChange(permission)}
                                                    disabled={formData.role === 'admin'}
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                                />
                                                <span className="text-sm text-gray-700">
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
                                <div className="mb-6">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleInputChange}
                                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="text-sm font-medium text-gray-700">
                                            Active User
                                        </span>
                                    </label>
                                </div>

                                {/* Modal Footer */}
                                <div className="flex gap-3 justify-end border-t pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
                                    >
                                        <Save size={18} />
                                        {editingUser ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserManagement;
