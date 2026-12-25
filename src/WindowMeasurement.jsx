import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Ruler, Calculator, AlertTriangle, CheckCircle, Maximize2, 
    ArrowUpDown, ArrowLeftRight, RefreshCw, TrendingUp, X, Edit3
} from 'lucide-react';

const WindowMeasurement = () => {
    const [height, setHeight] = useState('');
    const [length, setLength] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [hoveredSection, setHoveredSection] = useState(null); // Track hover on window sections
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(null); // 'height' or 'length'
    const [tempValue, setTempValue] = useState('');

    // Open modal to input measurement
    const openMeasurementModal = (type) => {
        setModalType(type);
        setTempValue(type === 'height' ? height : length);
        setShowModal(true);
    };

    // Save measurement from modal
    const saveMeasurement = () => {
        if (!tempValue || parseFloat(tempValue) <= 0) {
            return;
        }
        
        if (modalType === 'height') {
            setHeight(tempValue);
        } else {
            setLength(tempValue);
        }
        
        setShowModal(false);
        setTempValue('');
    };

    // Auto calculate when both values are set
    const handleCalculate = async () => {
        setError(null);
        setResult(null);

        // Validation
        if (!height || !length) {
            setError('Please enter both Height and Length by clicking on the window');
            return;
        }

        const heightNum = parseFloat(height);
        const lengthNum = parseFloat(length);

        if (isNaN(heightNum) || isNaN(lengthNum)) {
            setError('Please enter valid numbers');
            return;
        }

        if (heightNum <= 0 || lengthNum <= 0) {
            setError('Values must be greater than 0');
            return;
        }

        if (lengthNum <= 13) {
            setError('Length must be greater than 13 mm');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post('/api/calculate-window', {
                height: heightNum,
                length: lengthNum
            });

            if (response.data.status === 'Success') {
                setResult(response.data.data);
            } else {
                setError(response.data.message || 'Calculation failed');
            }
        } catch (err) {
            console.error('Calculation error:', err);
            setError(err.response?.data?.message || 'Failed to calculate. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Auto calculate when both measurements are entered
    React.useEffect(() => {
        if (height && length && parseFloat(height) > 0 && parseFloat(length) > 0) {
            handleCalculate();
        }
    }, [height, length]);

    const handleReset = () => {
        setHeight('');
        setLength('');
        setResult(null);
        setError(null);
    };

    const MeasurementCard = ({ label, value, unit = 'mm', pieces, warning, icon: Icon }) => {
        if (warning) {
            return (
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="text-yellow-600 flex-shrink-0" size={20} />
                        <div>
                            <p className="font-bold text-slate-800 text-sm mb-1">{label}</p>
                            <p className="text-xs text-yellow-700">{warning}</p>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">{label}</p>
                    {Icon && <Icon className="text-slate-400" size={18} />}
                </div>
                <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-black text-slate-800">{value}</p>
                    <p className="text-sm font-bold text-slate-500">{unit}</p>
                </div>
                {pieces && (
                    <p className="text-lg text-red-600 mt-2 font-black">{pieces}</p>
                )}
            </div>
        );
    };

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center">
                        <Ruler className="text-white" size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800">Window Measurement Calculator</h1>
                        <p className="text-sm text-slate-500 mt-1">Click on window sections to enter measurements</p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 3D Realistic Window - Left Side */}
                <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-black rounded-2xl shadow-2xl p-8 relative overflow-hidden">
                        {/* Animated Background */}
                        <div className="absolute inset-0 opacity-5">
                            <motion.div
                                animate={{
                                    backgroundPosition: ['0% 0%', '100% 100%']
                                }}
                                transition={{
                                    duration: 20,
                                    repeat: Infinity,
                                    repeatType: 'reverse'
                                }}
                                className="absolute inset-0"
                                style={{
                                    backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                                    backgroundSize: '30px 30px'
                                }}
                            />
                        </div>

                        <div className="relative">
                            {/* Title */}
                            <div className="text-center mb-6">
                                <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-2">
                                    3D Window Model
                                </h3>
                                <p className="text-xs text-slate-500">Click to measure</p>
                            </div>

                            {/* 3D Window Container */}
                            <div 
                                className="relative mx-auto"
                                style={{ 
                                    width: '280px', 
                                    height: '400px',
                                    perspective: '1200px',
                                    perspectiveOrigin: 'center center'
                                }}
                            >
                                {/* Main Window Structure */}
                                <motion.div
                                    animate={{
                                        rotateX: hoveredSection === 'height' ? -5 : hoveredSection === 'length' ? 5 : 0,
                                        rotateY: hoveredSection === 'height' ? 8 : hoveredSection === 'length' ? -8 : 0,
                                        scale: hoveredSection ? 1.05 : 1
                                    }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 200,
                                        damping: 20
                                    }}
                                    className="relative w-full h-full"
                                    style={{
                                        transformStyle: 'preserve-3d',
                                        transform: 'translateZ(0)'
                                    }}
                                >
                                    {/* Outer Frame Shadow */}
                                    <div 
                                        className="absolute inset-0 rounded-2xl"
                                        style={{
                                            transform: 'translateZ(-20px)',
                                            background: 'rgba(0,0,0,0.5)',
                                            filter: 'blur(20px)'
                                        }}
                                    />

                                    {/* Window Outer Frame */}
                                    <div 
                                        className="absolute inset-0 rounded-2xl overflow-hidden"
                                        style={{
                                            transform: 'translateZ(0)',
                                            background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 50%, #475569 100%)',
                                            boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.3), inset 0 -2px 10px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.5)'
                                        }}
                                    >
                                        {/* Inner Glass Area */}
                                        <div 
                                            className="absolute inset-6 rounded-xl overflow-hidden"
                                            style={{
                                                background: 'linear-gradient(135deg, rgba(147,197,253,0.4) 0%, rgba(96,165,250,0.6) 50%, rgba(59,130,246,0.4) 100%)',
                                                backdropFilter: 'blur(10px)',
                                                boxShadow: 'inset 0 2px 15px rgba(255,255,255,0.4), inset 0 -2px 15px rgba(0,0,0,0.3)'
                                            }}
                                        >
                                            {/* Glass Reflection Effect */}
                                            <motion.div
                                                animate={{
                                                    x: [-50, 50],
                                                    opacity: [0.3, 0.6, 0.3]
                                                }}
                                                transition={{
                                                    duration: 3,
                                                    repeat: Infinity,
                                                    ease: 'easeInOut'
                                                }}
                                                className="absolute inset-0"
                                                style={{
                                                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
                                                    transform: 'skewX(-20deg)'
                                                }}
                                            />
                                        </div>

                                        {/* Center Horizontal Divider */}
                                        <div 
                                            className="absolute left-6 right-6 top-1/2 -translate-y-1/2 rounded-full"
                                            style={{
                                                height: '8px',
                                                background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
                                                boxShadow: '0 2px 5px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.3)'
                                            }}
                                        />

                                        {/* Center Vertical Divider */}
                                        <div 
                                            className="absolute top-6 bottom-6 left-1/2 -translate-x-1/2 rounded-full"
                                            style={{
                                                width: '8px',
                                                background: 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
                                                boxShadow: '0 2px 5px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.3)'
                                            }}
                                        />

                                        {/* Window Handle */}
                                        <div 
                                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg"
                                            style={{
                                                width: '50px',
                                                height: '12px',
                                                background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                                                boxShadow: '0 3px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.5)',
                                                transform: 'translateZ(5px)'
                                            }}
                                        />
                                    </div>

                                    {/* HEIGHT Measurement Zone (Left Side) */}
                                    <motion.button
                                        onClick={() => openMeasurementModal('height')}
                                        onMouseEnter={() => setHoveredSection('height')}
                                        onMouseLeave={() => setHoveredSection(null)}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="absolute left-0 top-1/2 -translate-y-1/2 cursor-pointer"
                                        style={{
                                            transform: 'translateX(-60px) translateY(-50%) translateZ(30px)',
                                            transformStyle: 'preserve-3d'
                                        }}
                                    >
                                        <div className="relative">
                                            {/* Height Arrow */}
                                            <motion.div
                                                animate={{
                                                    y: hoveredSection === 'height' ? [0, -15, 0] : 0,
                                                    scale: hoveredSection === 'height' ? 1.2 : 1
                                                }}
                                                transition={{
                                                    duration: 1.5,
                                                    repeat: hoveredSection === 'height' ? Infinity : 0
                                                }}
                                                className="relative"
                                            >
                                                <div 
                                                    className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full p-3 shadow-2xl"
                                                    style={{
                                                        boxShadow: hoveredSection === 'height' 
                                                            ? '0 0 30px rgba(251, 191, 36, 0.8), 0 0 60px rgba(251, 191, 36, 0.4)'
                                                            : '0 10px 20px rgba(0,0,0,0.3)'
                                                    }}
                                                >
                                                    <ArrowUpDown className="text-white" size={24} strokeWidth={3} />
                                                </div>
                                            </motion.div>

                                            {/* Label */}
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ 
                                                    opacity: hoveredSection === 'height' ? 1 : 0.7,
                                                    x: hoveredSection === 'height' ? -5 : 0
                                                }}
                                                className="absolute left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap"
                                            >
                                                <div className="bg-yellow-400 text-slate-900 text-xs font-black px-3 py-1.5 rounded-lg shadow-lg">
                                                    {height ? `${height} mm` : 'HEIGHT'}
                                                </div>
                                            </motion.div>

                                            {/* Edit Icon */}
                                            {height && (
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-lg"
                                                >
                                                    <Edit3 size={12} className="text-yellow-600" />
                                                </motion.div>
                                            )}
                                        </div>
                                    </motion.button>

                                    {/* LENGTH Measurement Zone (Bottom) */}
                                    <motion.button
                                        onClick={() => openMeasurementModal('length')}
                                        onMouseEnter={() => setHoveredSection('length')}
                                        onMouseLeave={() => setHoveredSection(null)}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="absolute left-1/2 bottom-0 -translate-x-1/2 cursor-pointer"
                                        style={{
                                            transform: 'translateX(-50%) translateY(60px) translateZ(30px)',
                                            transformStyle: 'preserve-3d'
                                        }}
                                    >
                                        <div className="relative">
                                            {/* Length Arrow */}
                                            <motion.div
                                                animate={{
                                                    x: hoveredSection === 'length' ? [-15, 15, -15] : 0,
                                                    scale: hoveredSection === 'length' ? 1.2 : 1
                                                }}
                                                transition={{
                                                    duration: 1.5,
                                                    repeat: hoveredSection === 'length' ? Infinity : 0
                                                }}
                                                className="relative"
                                            >
                                                <div 
                                                    className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-full p-3 shadow-2xl"
                                                    style={{
                                                        boxShadow: hoveredSection === 'length' 
                                                            ? '0 0 30px rgba(74, 222, 128, 0.8), 0 0 60px rgba(74, 222, 128, 0.4)'
                                                            : '0 10px 20px rgba(0,0,0,0.3)'
                                                    }}
                                                >
                                                    <ArrowLeftRight className="text-white" size={24} strokeWidth={3} />
                                                </div>
                                            </motion.div>

                                            {/* Label */}
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ 
                                                    opacity: hoveredSection === 'length' ? 1 : 0.7,
                                                    y: hoveredSection === 'length' ? 5 : 0
                                                }}
                                                className="absolute left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap"
                                            >
                                                <div className="bg-green-400 text-slate-900 text-xs font-black px-3 py-1.5 rounded-lg shadow-lg">
                                                    {length ? `${length} mm` : 'LENGTH'}
                                                </div>
                                            </motion.div>

                                            {/* Edit Icon */}
                                            {length && (
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-lg"
                                                >
                                                    <Edit3 size={12} className="text-green-600" />
                                                </motion.div>
                                            )}
                                        </div>
                                    </motion.button>

                                    {/* Measurement Lines */}
                                    <AnimatePresence>
                                        {hoveredSection === 'height' && (
                                            <motion.div
                                                initial={{ scaleY: 0, opacity: 0 }}
                                                animate={{ scaleY: 1, opacity: 1 }}
                                                exit={{ scaleY: 0, opacity: 0 }}
                                                className="absolute left-0 top-0 bottom-0"
                                                style={{
                                                    width: '3px',
                                                    background: 'linear-gradient(to bottom, transparent, #fbbf24, transparent)',
                                                    transform: 'translateX(-30px) translateZ(20px)',
                                                    boxShadow: '0 0 20px rgba(251, 191, 36, 0.8)'
                                                }}
                                            />
                                        )}

                                        {hoveredSection === 'length' && (
                                            <motion.div
                                                initial={{ scaleX: 0, opacity: 0 }}
                                                animate={{ scaleX: 1, opacity: 1 }}
                                                exit={{ scaleX: 0, opacity: 0 }}
                                                className="absolute left-0 right-0 bottom-0"
                                                style={{
                                                    height: '3px',
                                                    background: 'linear-gradient(to right, transparent, #4ade80, transparent)',
                                                    transform: 'translateY(30px) translateZ(20px)',
                                                    boxShadow: '0 0 20px rgba(74, 222, 128, 0.8)'
                                                }}
                                            />
                                        )}
                                    </AnimatePresence>

                                    {/* Ambient Glow */}
                                    <AnimatePresence>
                                        {hoveredSection && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="absolute inset-0 rounded-2xl pointer-events-none"
                                                style={{
                                                    boxShadow: hoveredSection === 'height'
                                                        ? '0 0 60px rgba(251, 191, 36, 0.4)'
                                                        : '0 0 60px rgba(74, 222, 128, 0.4)',
                                                    transform: 'translateZ(10px)'
                                                }}
                                            />
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </div>

                            {/* Status Text */}
                            <motion.div
                                key={hoveredSection || 'default'}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-8 text-center"
                            >
                                <p className="text-sm font-bold text-white">
                                    {hoveredSection === 'height' && '↕ Click to measure window height'}
                                    {hoveredSection === 'length' && '↔ Click to measure window length'}
                                    {!hoveredSection && height && length && '✓ Both measurements entered'}
                                    {!hoveredSection && (!height || !length) && 'Hover and click to measure'}
                                </p>
                            </motion.div>

                            {/* Loading Indicator */}
                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="mt-6 flex items-center justify-center gap-2"
                                >
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <p className="text-sm text-slate-300">Calculating...</p>
                                </motion.div>
                            )}

                            {/* Reset Button */}
                            {(height || length) && !loading && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="mt-6 flex justify-center"
                                >
                                    <button
                                        onClick={handleReset}
                                        className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-lg flex items-center gap-2"
                                    >
                                        <RefreshCw size={16} />
                                        Reset
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Measurement Input Modal */}
                <AnimatePresence>
                    {showModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                            onClick={() => setShowModal(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 20 }}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
                            >
                                {/* Modal Header */}
                                <div 
                                    className={`p-6 ${
                                        modalType === 'height' 
                                            ? 'bg-gradient-to-br from-yellow-400 to-orange-500' 
                                            : 'bg-gradient-to-br from-green-400 to-emerald-500'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {modalType === 'height' ? (
                                                <ArrowUpDown className="text-white" size={28} strokeWidth={3} />
                                            ) : (
                                                <ArrowLeftRight className="text-white" size={28} strokeWidth={3} />
                                            )}
                                            <div>
                                                <h3 className="text-2xl font-black text-white">
                                                    Enter {modalType === 'height' ? 'Height' : 'Length'}
                                                </h3>
                                                <p className="text-white/80 text-sm font-medium mt-1">
                                                    Window {modalType === 'height' ? 'vertical' : 'horizontal'} measurement
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors"
                                        >
                                            <X className="text-white" size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="p-6">
                                    <label className="block text-sm font-bold text-slate-700 mb-3">
                                        Measurement in millimeters (mm)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={tempValue}
                                        onChange={(e) => setTempValue(e.target.value)}
                                        placeholder={`Enter ${modalType} in mm`}
                                        autoFocus
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                saveMeasurement();
                                            }
                                        }}
                                        className={`w-full px-4 py-4 text-2xl font-black border-3 rounded-xl focus:outline-none transition-all ${
                                            modalType === 'height'
                                                ? 'border-yellow-300 focus:border-yellow-500 bg-yellow-50'
                                                : 'border-green-300 focus:border-green-500 bg-green-50'
                                        }`}
                                    />

                                    {/* Quick Buttons */}
                                    <div className="mt-4 flex gap-2">
                                        <button
                                            onClick={saveMeasurement}
                                            disabled={!tempValue || parseFloat(tempValue) <= 0}
                                            className={`flex-1 font-bold py-3 rounded-xl text-white transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                                                modalType === 'height'
                                                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:shadow-yellow-500/50'
                                                    : 'bg-gradient-to-r from-green-400 to-emerald-500 hover:shadow-green-500/50'
                                            }`}
                                        >
                                            <CheckCircle className="inline mr-2" size={18} />
                                            Save Measurement
                                        </button>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="px-6 py-3 border-2 border-slate-300 rounded-xl hover:bg-slate-50 transition-colors font-bold text-slate-700"
                                        >
                                            Cancel
                                        </button>
                                    </div>

                                    {/* Info */}
                                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                                        <p className="text-xs text-blue-700 font-medium">
                                            💡 <strong>Tip:</strong> Press Enter to save quickly
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Error Display */}
                {error && (
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-red-50 border-2 border-red-200 rounded-xl p-6 flex items-start gap-3"
                        >
                            <AlertTriangle className="text-red-500 flex-shrink-0 mt-1" size={24} />
                            <div>
                                <h4 className="text-lg font-black text-red-800 mb-1">Error</h4>
                                <p className="text-red-700 font-medium">{error}</p>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Results Section */}
                <div className="lg:col-span-2">
                    <AnimatePresence mode="wait">
                        {result ? (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-6"
                            >
                                {/* Input Summary */}
                                <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl p-5">
                                    <h3 className="text-sm font-black text-blue-800 uppercase tracking-wider mb-3">Input Values</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-blue-600 font-bold mb-1">Height</p>
                                            <p className="text-2xl font-black text-blue-900">{result.input.height} mm</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-blue-600 font-bold mb-1">Length</p>
                                            <p className="text-2xl font-black text-blue-900">{result.input.length} mm</p>
                                        </div>
                                    </div>
                                </div>

                                {/* O-Frame Measurements */}
                                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                                    <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                                        <Maximize2 size={20} />
                                        O-Frame Measurements
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <MeasurementCard 
                                            label="O/Side" 
                                            value={result.measurements.o_side}
                                        />
                                        <MeasurementCard 
                                            label="O/Top" 
                                            value={result.measurements.o_top}
                                        />
                                        <MeasurementCard 
                                            label="O/Bottom (H)" 
                                            value={result.measurements.o_bottom}
                                        />
                                    </div>
                                </div>

                                {/* S-Frame Measurements */}
                                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                                    <h3 className="text-lg font-black text-slate-800 mb-4">S-Frame Measurements</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <MeasurementCard 
                                            label="S/Top" 
                                            value={result.measurements.s_top}
                                            pieces="(২ পিছ)"
                                            warning={result.warnings.s_top_bottom}
                                        />
                                        <MeasurementCard 
                                            label="S/Bottom" 
                                            value={result.measurements.s_bottom}
                                            pieces="(২ পিছ)"
                                            warning={result.warnings.s_top_bottom}
                                        />
                                    </div>
                                </div>

                                {/* Lock Measurements */}
                                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                                    <h3 className="text-lg font-black text-slate-800 mb-4">Lock Measurements</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <MeasurementCard 
                                            label="S/Lock" 
                                            value={result.measurements.s_lock}
                                            pieces="(২ পিছ)"
                                            warning={result.warnings.lock}
                                        />
                                        <MeasurementCard 
                                            label="I/Lock" 
                                            value={result.measurements.i_lock}
                                            pieces="(২ পিছ)"
                                            warning={result.warnings.lock}
                                        />
                                    </div>
                                </div>

                                {/* Glass Measurements */}
                                <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-xl p-5">
                                    <h3 className="text-lg font-black text-green-800 mb-4 flex items-center gap-2">
                                        <TrendingUp size={20} />
                                        Glass Measurements
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {result.warnings.glass_height ? (
                                            <MeasurementCard 
                                                label="Glass Height" 
                                                warning={result.warnings.glass_height}
                                            />
                                        ) : (
                                            <div className="bg-white border-2 border-green-300 rounded-xl p-4">
                                                <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-3">Glass Height</p>
                                                <div className="space-y-2">
                                                    <p className="text-3xl font-black text-green-900">{result.measurements.glass_height_suta}</p>
                                                    <p className="text-sm text-green-700 font-medium">({result.measurements.glass_height} mm)</p>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {result.warnings.glass_length ? (
                                            <MeasurementCard 
                                                label="Glass Length" 
                                                warning={result.warnings.glass_length}
                                            />
                                        ) : (
                                            <div className="bg-white border-2 border-green-300 rounded-xl p-4">
                                                <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-3">Glass Length</p>
                                                <div className="space-y-2">
                                                    <p className="text-3xl font-black text-green-900">{result.measurements.glass_length_suta}</p>
                                                    <p className="text-sm text-green-700 font-medium">({result.measurements.glass_length} mm)</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center"
                            >
                                <Ruler size={64} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
                                <h3 className="text-xl font-bold text-slate-800 mb-2">No Calculations Yet</h3>
                                <p className="text-slate-500">Enter height and length to calculate window measurements</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default WindowMeasurement;
