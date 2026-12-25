import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Ruler, Calculator, AlertTriangle, CheckCircle, Maximize2, 
    ArrowUpDown, ArrowLeftRight, RefreshCw, TrendingUp
} from 'lucide-react';

const WindowMeasurement = () => {
    const [height, setHeight] = useState('');
    const [length, setLength] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [focusedField, setFocusedField] = useState(null); // Track which field is focused

    const handleCalculate = async (e) => {
        e.preventDefault();
        setError(null);
        setResult(null);

        // Validation
        if (!height || !length) {
            setError('Please enter both Height and Length');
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
                        <p className="text-sm text-slate-500 mt-1">Thai Glass measurement calculator (mm)</p>
                    </div>
                </div>
            </div>

            {/* Calculator Form */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Input Section with 3D Animation */}
                <div className="lg:col-span-1 space-y-6">
                    {/* 3D Window Diagram */}
                    <motion.div 
                        className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-xl p-8 relative overflow-hidden"
                        style={{ perspective: '1000px' }}
                    >
                        {/* Background pattern */}
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute inset-0" style={{
                                backgroundImage: 'linear-gradient(45deg, #fff 25%, transparent 25%, transparent 75%, #fff 75%, #fff), linear-gradient(45deg, #fff 25%, transparent 25%, transparent 75%, #fff 75%, #fff)',
                                backgroundSize: '20px 20px',
                                backgroundPosition: '0 0, 10px 10px'
                            }}></div>
                        </div>

                        <div className="relative">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 text-center">
                                Window Diagram
                            </p>

                            {/* Animated Window */}
                            <div className="relative mx-auto" style={{ width: '200px', height: '280px' }}>
                                {/* Window Frame */}
                                <motion.div
                                    animate={{
                                        scale: focusedField ? 1.05 : 1,
                                        rotateY: focusedField === 'height' ? 5 : focusedField === 'length' ? -5 : 0
                                    }}
                                    transition={{ duration: 0.3, ease: 'easeOut' }}
                                    className="absolute inset-0"
                                    style={{ transformStyle: 'preserve-3d' }}
                                >
                                    {/* Outer Frame */}
                                    <div className="absolute inset-0 border-4 border-blue-400 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/30"></div>
                                    
                                    {/* Glass Area */}
                                    <div className="absolute inset-6 bg-gradient-to-br from-cyan-400/30 to-blue-500/40 rounded backdrop-blur-sm"></div>
                                    
                                    {/* Center Divider */}
                                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-blue-400 -translate-y-1/2"></div>
                                </motion.div>

                                {/* Height Indicator */}
                                <AnimatePresence>
                                    {focusedField === 'height' && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="absolute left-0 top-0 bottom-0 flex items-center"
                                            style={{ transform: 'translateX(-40px)' }}
                                        >
                                            {/* Vertical Arrow */}
                                            <div className="relative">
                                                <motion.div
                                                    animate={{ y: [0, -10, 0] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                    className="flex flex-col items-center"
                                                >
                                                    <ArrowUpDown className="text-yellow-400" size={24} strokeWidth={3} />
                                                </motion.div>
                                                <div className="absolute left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap">
                                                    <div className="bg-yellow-400 text-slate-900 text-xs font-black px-2 py-1 rounded">
                                                        HEIGHT
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Length Indicator */}
                                <AnimatePresence>
                                    {focusedField === 'length' && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 20 }}
                                            className="absolute left-0 right-0 bottom-0 flex justify-center"
                                            style={{ transform: 'translateY(40px)' }}
                                        >
                                            {/* Horizontal Arrow */}
                                            <div className="relative">
                                                <motion.div
                                                    animate={{ x: [-10, 10, -10] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                    className="flex items-center"
                                                >
                                                    <ArrowLeftRight className="text-green-400" size={24} strokeWidth={3} />
                                                </motion.div>
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap">
                                                    <div className="bg-green-400 text-slate-900 text-xs font-black px-2 py-1 rounded">
                                                        LENGTH
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Measurement Lines */}
                                {focusedField === 'height' && (
                                    <motion.div
                                        initial={{ scaleY: 0 }}
                                        animate={{ scaleY: 1 }}
                                        className="absolute left-0 top-0 bottom-0 w-0.5 bg-yellow-400"
                                        style={{ transform: 'translateX(-15px)', transformOrigin: 'center' }}
                                    ></motion.div>
                                )}

                                {focusedField === 'length' && (
                                    <motion.div
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: 1 }}
                                        className="absolute left-0 right-0 bottom-0 h-0.5 bg-green-400"
                                        style={{ transform: 'translateY(15px)', transformOrigin: 'center' }}
                                    ></motion.div>
                                )}

                                {/* Pulsing Glow Effect */}
                                {focusedField && (
                                    <motion.div
                                        animate={{ 
                                            opacity: [0.3, 0.6, 0.3],
                                            scale: [1, 1.1, 1]
                                        }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 rounded-lg"
                                        style={{
                                            boxShadow: focusedField === 'height' 
                                                ? '0 0 40px rgba(250, 204, 21, 0.5)' 
                                                : '0 0 40px rgba(74, 222, 128, 0.5)',
                                            pointerEvents: 'none'
                                        }}
                                    ></motion.div>
                                )}
                            </div>

                            {/* Instruction Text */}
                            <motion.div
                                key={focusedField}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 text-center"
                            >
                                <p className="text-sm font-bold text-white">
                                    {focusedField === 'height' && '↕ Measuring window height (vertical)'}
                                    {focusedField === 'length' && '↔ Measuring window length (horizontal)'}
                                    {!focusedField && 'Click on input fields below'}
                                </p>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* Input Form */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                            <Calculator size={20} />
                            Input Measurements
                        </h2>

                        <form onSubmit={handleCalculate} className="space-y-4">
                            {/* Height Input */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <ArrowUpDown size={16} className="text-yellow-600" />
                                    Height (mm) *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={height}
                                    onChange={(e) => setHeight(e.target.value)}
                                    onFocus={() => setFocusedField('height')}
                                    onBlur={() => setFocusedField(null)}
                                    placeholder="Enter height in mm"
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-yellow-500 focus:bg-yellow-50 transition-all text-lg font-bold"
                                />
                            </div>

                            {/* Length Input */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <ArrowLeftRight size={16} className="text-green-600" />
                                    Length (mm) *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={length}
                                    onChange={(e) => setLength(e.target.value)}
                                    onFocus={() => setFocusedField('length')}
                                    onBlur={() => setFocusedField(null)}
                                    placeholder="Enter length in mm"
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-green-50 transition-all text-lg font-bold"
                                />
                            </div>

                            {/* Error Message */}
                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="bg-red-50 border-l-4 border-red-500 rounded-lg p-3 flex items-start gap-2"
                                    >
                                        <AlertTriangle className="text-red-500 flex-shrink-0" size={18} />
                                        <p className="text-sm text-red-700 font-medium">{error}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Buttons */}
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-slate-800 hover:bg-slate-900 text-white px-5 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-slate-800/20 flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            Calculating...
                                        </>
                                    ) : (
                                        <>
                                            <Calculator size={18} strokeWidth={2.5} />
                                            Calculate
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-5 py-3 border-2 border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold text-slate-700"
                                >
                                    <RefreshCw size={18} strokeWidth={2.5} />
                                </button>
                            </div>
                        </form>

                        {/* Info Note */}
                        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-xs text-blue-700 font-medium">
                                <strong>Note:</strong> Enter measurements in millimeters (mm). 
                                Results will be calculated automatically.
                            </p>
                        </div>
                    </div>
                </div>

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
