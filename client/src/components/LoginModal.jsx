import React, { useState, useEffect } from 'react';
import axios from 'axios';

import { API_BASE } from '../config';

export default function LoginModal({ isOpen, onClose, onLogin, onNotification }) {
    // Toggles
    const [activeTab, setActiveTab] = useState('student'); // 'student' | 'admin'
    const [isLogin, setIsLogin] = useState(true); // Toggle Login/Signup (Student only)
    // 'main' | 'forgot-password-email' | 'forgot-password-otp' | 'forgot-password-new' | 'how-it-works'
    const [view, setView] = useState('main');

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // OTP Flow State
    const [otp, setOtp] = useState('');
    const [devOtp, setDevOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI Loading & Timer State
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(0);

    // Status
    const [statusMsg, setStatusMsg] = useState('');

    // Google Login State
    const [googleName, setGoogleName] = useState('');
    const [googleEmail, setGoogleEmail] = useState('');
    const [googleLoading, setGoogleLoading] = useState(false);

    // Email Validation State
    const [emailValid, setEmailValid] = useState(null); // null, true, false
    const [emailChecking, setEmailChecking] = useState(false);
    const [emailFeedback, setEmailFeedback] = useState('');

    // Debounce Email Validation
    useEffect(() => {
        const checkEmail = async () => {
            // Reset if empty
            if (!email) {
                setEmailValid(null);
                setEmailFeedback('');
                return;
            }

            // Basic regex local check first to save API calls
            const basicRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!basicRegex.test(email)) {
                setEmailValid(false);
                setEmailFeedback('Invalid email format');
                return;
            }

            setEmailChecking(true);
            try {
                const res = await axios.post(`${API_BASE}/validate-email`, { email });
                if (res.data.is_valid) {
                    setEmailValid(true);
                    setEmailFeedback('');
                } else {
                    setEmailValid(false);
                    setEmailFeedback(res.data.reason || "Invalid email domain");
                }
            } catch (err) {
                console.error("Email validation error", err);
                // Don't block user if validation service fails, just warn or ignore
                setEmailFeedback("Could not verify email (server error)");
                setEmailValid(null);
            } finally {
                setEmailChecking(false);
            }
        };

        const timeoutId = setTimeout(() => {
            if (email) checkEmail();
        }, 800); // 800ms debounce

        return () => clearTimeout(timeoutId);
        return () => clearTimeout(timeoutId);
    }, [email]);

    // Scroll Lock Effect
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
            // Also reset state on unmount if needed, but handled by isOpen toggle mostly
        }
    }, [isOpen]);



    if (!isOpen) return null;

    const resetState = () => {
        setEmail('');
        setPassword('');
        setName('');
        setOtp('');
        setDevOtp('');
        setNewPassword('');
        setConfirmPassword('');
        setStatusMsg('');
        setIsLoading(false);
        setTimer(0);
        setView('main');
        setIsLogin(true); // Default to login
        setActiveTab('student'); // Default to student
        setEmailValid(null);
        setEmailFeedback('');
        setEmailChecking(false);
        setGoogleName('');
        setGoogleEmail('');
        setGoogleLoading(false);
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const handleRequestOTP = async (e) => {
        if (e) e.preventDefault();

        setIsLoading(true);
        setStatusMsg('');

        try {
            const res = await axios.post(`${API_BASE}/request-otp`, { email });
            setStatusMsg(res.data.message);
            if (res.data.otp) {
                setDevOtp(res.data.otp);
            }
            // Move to next step if success
            if (res.data.success) {
                // Start 30s timer
                setTimer(30);
                const countdown = setInterval(() => {
                    setTimer((prev) => {
                        if (prev <= 1) {
                            clearInterval(countdown);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

                // Only change view if currently in email view (handles resend case)
                if (view === 'forgot-password-email') {
                    setView('forgot-password-otp');
                }
            }
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 404 && !err.response.data?.error) {
                setStatusMsg("Error: Backend route missing. Restart server.");
            } else {
                setStatusMsg(err.response?.data?.error || "Failed to send OTP");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_BASE}/verify-otp`, { email, otp });
            setStatusMsg(res.data.message);
            if (res.data.success) setView('forgot-password-new');
        } catch (err) {
            setStatusMsg(err.response?.data?.error || "Invalid OTP");
        }
    };

    const validatePassword = (pwd) => {
        if (pwd.length < 8) return "Password must be at least 8 characters long";
        if (!/[a-zA-Z]/.test(pwd)) return "Password must contain at least one letter";
        if (!/\d/.test(pwd)) return "Password must contain at least one number";
        if (!/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(pwd)) return "Password must contain at least one special character";
        return null;
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setStatusMsg("Passwords do not match");
            return;
        }

        const errorMsg = validatePassword(newPassword);
        if (errorMsg) {
            setStatusMsg(errorMsg);
            return;
        }

        try {
            const res = await axios.post(`${API_BASE}/reset-password`, { email, newPassword });
            if (res.data.success) {
                onNotification("Password changed successfully! Please login with your new password.", 'success');
                handleClose();
            }
        } catch (err) {
            setStatusMsg(err.response?.data?.error || "Failed to reset password");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMsg('');

        // Prepare Payload
        const payload = { email, password };
        if (!isLogin) {
            payload.name = name;
            payload.role = activeTab; // 'student' or 'admin'
        }

        try {
            let response;
            if (isLogin) {
                // Login
                response = await axios.post(`${API_BASE}/login`, payload);
            } else {
                // Signup Validation
                const errorMsg = validatePassword(password);
                if (errorMsg) {
                    setStatusMsg(errorMsg);
                    return;
                }
                // Signup
                response = await axios.post(`${API_BASE}/signup`, payload);
            }

            if (response.data.success) {
                // Check if approval is required (Admin Signup case)
                if (response.data.requiresApproval) {
                    setStatusMsg("Account created! Waiting for Main Admin approval.");
                    // Don't close modal, let them see message
                } else {
                    onLogin(response.data.user);
                    handleClose();
                }
            }
        } catch (err) {
            console.error(err);
            // Handle 403 Forbidden (Approval Required) explicitly if needed, or just show error
            setStatusMsg(err.response?.data?.error || "Authentication failed");
        }
    };

    const handleGoogleLogin = async (customEmail, customName) => {
        const targetEmail = (customEmail || googleEmail || '').trim();
        if (!targetEmail) {
            setStatusMsg("Please enter a valid Gmail address");
            return;
        }
        const targetName = (customName || googleName || '').trim() || targetEmail.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase());

        setGoogleLoading(true);
        setStatusMsg('');
        try {
            const res = await axios.post(`${API_BASE}/google-login`, {
                email: targetEmail,
                name: targetName,
                googleId: 'g_' + Date.now()
            });
            if (res.data.success) {
                onLogin(res.data.user);
                if (onNotification) {
                    onNotification(`Welcome, ${res.data.user.name}! Signed in with Google.`, 'success');
                }
                handleClose();
            }
        } catch (err) {
            console.error("Google sign in failed", err);
            setStatusMsg(err.response?.data?.error || "Google sign-in failed. Please try again.");
        } finally {
            setGoogleLoading(false);
        }
    };

    const renderGooglePicker = () => (
        <div className="space-y-5 animate-fade-in">
            <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 mx-auto flex items-center justify-center mb-3 shadow-sm border border-red-100">
                    <i className="ri-google-fill text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Sign in with Google</h3>
                <p className="text-xs text-slate-500 mt-1">Choose a demo account or sign in with your Gmail</p>
            </div>

            {/* Quick 1-Click Demo Account */}
            <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quick Accounts (1-Click)</span>
                <button
                    type="button"
                    disabled={googleLoading}
                    onClick={() => handleGoogleLogin('student.demo@gmail.com', 'Demo Student')}
                    className="w-full p-3 border border-slate-200 hover:border-primary-400 rounded-xl bg-slate-50/50 hover:bg-primary-50/30 transition-all flex items-center justify-between group text-left disabled:opacity-60"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                            S
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-slate-800 group-hover:text-primary-700">Demo Student</div>
                            <div className="text-xs text-slate-500">student.demo@gmail.com</div>
                        </div>
                    </div>
                    <i className="ri-arrow-right-s-line text-slate-400 group-hover:text-primary-600 text-lg"></i>
                </button>
            </div>

            <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400">Or use your own Gmail</span>
                </div>
            </div>

            {/* Custom Gmail Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleGoogleLogin(); }} className="space-y-3">
                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Your Name</label>
                    <input
                        type="text"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                        placeholder="e.g. Alex Johnson"
                        value={googleName}
                        onChange={e => setGoogleName(e.target.value)}
                        disabled={googleLoading}
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Gmail Address</label>
                    <input
                        type="email"
                        required
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                        placeholder="you@gmail.com"
                        value={googleEmail}
                        onChange={e => setGoogleEmail(e.target.value)}
                        disabled={googleLoading}
                    />
                </div>

                {statusMsg && <div className="text-xs text-center text-red-500">{statusMsg}</div>}

                <button
                    type="submit"
                    disabled={googleLoading}
                    className={`w-full py-2.5 text-white font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2 ${
                        googleLoading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'
                    }`}
                >
                    {googleLoading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Connecting...</span>
                        </>
                    ) : (
                        <>
                            <i className="ri-google-fill text-lg"></i>
                            <span>Continue with Google</span>
                        </>
                    )}
                </button>
            </form>

            <div className="pt-2 text-center">
                <button
                    type="button"
                    onClick={() => { setView('main'); setStatusMsg(''); }}
                    className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                    ← Back to standard login
                </button>
            </div>
        </div>
    );

    // --- RENDER HELPERS ---

    const renderTabs = () => (
        <div className="flex border-b border-slate-200 mb-6">
            <button
                className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'student' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
                onClick={() => { setActiveTab('student'); setStatusMsg(''); }}
            >
                Student
            </button>
            <button
                className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'admin' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
                onClick={() => { setActiveTab('admin'); setStatusMsg(''); }}
            >
                Admin
            </button>
        </div>
    );

    const renderHowItWorks = () => (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">How it works</h3>

            <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold shrink-0">1</div>
                <div>
                    <h4 className="font-semibold text-slate-800">Search for Papers</h4>
                    <p className="text-sm text-slate-600">Use existing filters to find papers by University, Course, Year, or Semester.</p>
                </div>
            </div>

            <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold shrink-0">2</div>
                <div>
                    <h4 className="font-semibold text-slate-800">Download Instantly</h4>
                    <p className="text-sm text-slate-600">Click download to get the PDF or text file immediately.</p>
                </div>
            </div>

            <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold shrink-0">3</div>
                <div>
                    <h4 className="font-semibold text-slate-800">Contribute</h4>
                    <p className="text-sm text-slate-600">Upload papers you have to help other students. (Login required)</p>
                </div>
            </div>

            <button onClick={() => setView('main')} className="w-full mt-4 text-primary-600 font-semibold hover:underline">
                Back to Login
            </button>
        </div>
    );

    const renderForgotPasswordEmail = () => (
        <form onSubmit={handleRequestOTP} className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Reset Password</h3>
            <p className="text-sm text-slate-600 mb-4">Enter your email to receive an OTP.</p>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                    type="email"
                    required
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="you@university.edu"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={isLoading}
                />
            </div>

            {statusMsg && <div className={`text-sm text-center ${statusMsg.includes('OTP') || statusMsg.includes('sent') ? 'text-green-600' : 'text-red-500'}`}>{statusMsg}</div>}

            <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 text-white font-bold rounded-lg shadow-lg shadow-primary-500/30 transition-all flex items-center justify-center gap-2 ${isLoading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
            >
                {isLoading ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Sending...
                    </>
                ) : 'Send OTP'}
            </button>
            <button type="button" onClick={() => { setView('main'); setStatusMsg(''); }} className="w-full text-slate-500 text-sm hover:text-slate-800">
                Cancel
            </button>
        </form>
    );

    const renderForgotPasswordOTP = () => (
        <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                    <i className="ri-shield-keyhole-line"></i>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Verify OTP</h3>
                <p className="text-slate-600 mb-6">Enter the 4-digit code sent to <br /><span className="font-semibold text-slate-800">{email}</span></p>
            </div>

            <div>
                <input
                    type="text"
                    required
                    maxLength="4"
                    className="w-full h-16 text-center text-3xl font-bold tracking-[1em] text-slate-800 border-2 border-slate-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-300"
                    placeholder="0000"
                    value={otp}
                    onChange={e => {
                        // Only allow numbers
                        const val = e.target.value.replace(/\D/g, '');
                        setOtp(val);
                    }}
                />
            </div>

            {/* Quick Auto-fill if available */}
            {devOtp && (
                <div className="bg-indigo-50 border border-indigo-200/80 rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div className="text-left text-xs text-indigo-900">
                        <span className="font-semibold">Quick Code:</span> <span className="font-mono font-bold tracking-widest text-primary-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200">{devOtp}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setOtp(devOtp)}
                        className="px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-lg shadow-sm transition-transform active:scale-95 shrink-0"
                    >
                        Auto-fill
                    </button>
                </div>
            )}

            {/* Spam Folder Advisory */}
            <div className="bg-amber-50 border border-amber-200/90 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2.5 text-left">
                <i className="ri-mail-unread-line text-lg text-amber-600 shrink-0 mt-0.5"></i>
                <div>
                    <span className="font-bold">Check your Spam / Junk folder:</span>
                    <p className="text-amber-700 mt-0.5 leading-relaxed">
                        If the email doesn't appear in your Primary Inbox, please check your <strong>Spam</strong> or <strong>Promotions</strong> folder.
                    </p>
                </div>
            </div>

            {statusMsg && <div className={`text-sm text-center font-medium ${statusMsg.includes('Verified') || statusMsg.includes('sent') ? 'text-green-600' : 'text-red-500'}`}>{statusMsg}</div>}

            <button type="submit" className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-primary-500/30 transition-all transform active:scale-[0.98]">
                Verify & Proceed
            </button>

            <button
                type="button"
                onClick={() => handleRequestOTP()}
                disabled={timer > 0 || isLoading}
                className={`w-full text-sm font-medium ${timer > 0 ? 'text-slate-400' : 'text-primary-600 hover:text-primary-700 hover:underline'}`}
            >
                {timer > 0 ? `Resend Code in ${timer}s` : (isLoading ? 'Sending...' : 'Resend Code')}
            </button>
        </form>
    );

    const renderForgotPasswordNew = () => (
        <form onSubmit={handleResetPassword} className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800 mb-2">New Password</h3>
            <p className="text-sm text-slate-600 mb-4">Create a new password for your account.</p>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                <div className="relative">
                    <input
                        type={showPassword ? "text" : "password"}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all pr-10"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                    />
                    <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        <i className={`ri-eye-${showPassword ? 'line' : 'off-line'}`}></i>
                    </button>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                    <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all pr-10"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                    />
                    <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                        <i className={`ri-eye-${showConfirmPassword ? 'line' : 'off-line'}`}></i>
                    </button>
                </div>
            </div>

            {statusMsg && <div className="text-sm text-center text-red-500">{statusMsg}</div>}

            <button type="submit" className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg shadow-lg shadow-primary-500/30 transition-all">
                Update Password
            </button>
        </form>
    );

    const renderMainForm = () => (
        <div>
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">
                    {activeTab === 'student' ? (isLogin ? 'Student Login' : 'Create Account') : 'Admin Portal'}
                </h3>
            </div>

            {/* Login/Signup Toggle is irrelevant for Admin, logic handled in renderTabs/state */}

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name field only for Student Signup */}
                {/* Name field for Signup */}
                {!isLogin && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                            placeholder="John Doe"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                        <input
                            type="email"
                            required
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 outline-none transition-all ${emailValid === false ? 'border-red-300 focus:ring-red-200' :
                                emailValid === true ? 'border-green-300 focus:ring-green-200' :
                                    'border-slate-200 focus:ring-primary-500'
                                }`}
                            placeholder={activeTab === 'admin' ? "admin@unipaper.com" : "you@university.edu"}
                            value={email}
                            onChange={e => {
                                setEmail(e.target.value);
                                setEmailValid(null); // Reset immediately on type
                            }}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {emailChecking && <div className="w-4 h-4 border-2 border-primary-500 border-t-white rounded-full animate-spin"></div>}
                            {!emailChecking && emailValid === true && <i className="ri-checkbox-circle-fill text-green-500 text-lg"></i>}
                            {!emailChecking && emailValid === false && <i className="ri-error-warning-fill text-red-500 text-lg"></i>}
                        </div>
                    </div>
                    {emailFeedback && emailValid === false && <p className="text-xs text-red-500 mt-1">{emailFeedback}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all pr-10"
                            placeholder="••••••••"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            <i className={`ri-eye-${showPassword ? 'line' : 'off-line'}`}></i>
                        </button>
                    </div>
                    {/* Forgot Password Link (Student Only or Both? usually needed for both, but for this specific strict admin check it might not work unless we add admin email to DB. We'll leave it for both but it will only work if email is in DB) */}
                    {isLogin && (
                        <div className="text-right mt-1">
                            <button type="button" onClick={() => { setView('forgot-password-email'); setStatusMsg(''); }} className="text-xs text-primary-600 hover:underline">
                                Forgot Password?
                            </button>
                        </div>
                    )}
                </div>

                {statusMsg && <div className="text-sm text-red-500 text-center">{statusMsg}</div>}

                <button
                    type="submit"
                    className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg shadow-lg shadow-primary-500/30 transition-all transform active:scale-95"
                >
                    {isLogin ? 'Sign In' : 'Sign Up'}
                </button>

                {/* Google Sign In - Student Only */}
                {activeTab === 'student' && (
                    <>
                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">Or continue with</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => { setView('google-picker'); setStatusMsg(''); }}
                            className="w-full py-2.5 border border-slate-200 bg-white text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow"
                        >
                            <i className="ri-google-fill text-xl text-red-500"></i>
                            <span>Continue with Google</span>
                        </button>
                    </>
                )}
            </form>

            <div className="mt-6 flex justify-between items-center text-sm">
                <button onClick={() => setView('how-it-works')} className="text-slate-500 hover:text-slate-800 flex items-center gap-1">
                    <i className="ri-information-line"></i> How it works
                </button>

                <div className="text-slate-600">
                    {isLogin ? "No account? " : "Has account? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-primary-600 font-semibold hover:underline"
                    >
                        {isLogin ? 'Sign up' : 'Log in'}
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[100]" aria-labelledby="modal-title-login" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={handleClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center">
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all w-full max-w-md">
                        {/* Close Button top-right (absolute) */}
                        <div className="absolute top-4 right-4 z-20">
                            <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-1 transition-colors">
                                <i className="ri-close-line text-xl"></i>
                            </button>
                        </div>

                        <div className="bg-white px-6 py-8">
                            {/* Main Content */}
                            {view === 'google-picker' ? (
                                renderGooglePicker()
                            ) : view === 'how-it-works' ? (
                                renderHowItWorks()
                            ) : (
                                <>
                                    {renderTabs()}
                                    {view === 'forgot-password-email' && renderForgotPasswordEmail()}
                                    {view === 'forgot-password-otp' && renderForgotPasswordOTP()}
                                    {view === 'forgot-password-new' && renderForgotPasswordNew()}
                                    {view === 'main' && renderMainForm()}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
