import React, { useEffect } from 'react';

export default function WelcomeModal({ isOpen, onClose, userName }) {
    useEffect(() => {
        if (isOpen) {
            // Auto close after 3 seconds
            const timer = setTimeout(() => {
                onClose();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in" onClick={onClose}></div>

            {/* Modal */}
            <div className="relative bg-white rounded-3xl p-8 shadow-2xl transform transition-all animate-bounce-in max-w-sm w-full text-center border-4 border-white/50 bg-clip-padding">
                {/* Decorative gradients */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-t-2xl"></div>

                {/* Icon/Emoji */}
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
                    <span className="text-4xl animate-pulse">🎉</span>
                </div>

                <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome Back!</h2>
                <p className="text-lg text-slate-600 font-medium bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                    {userName || 'Student'}
                </p>

                <p className="text-sm text-slate-400 mt-4">Happy Learning!</p>

                {/* Confetti (CSS-only approximation) */}
                <div className="absolute top-0 left-1/4 w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute top-4 right-1/4 w-3 h-3 bg-red-400 rounded-full animate-ping opacity-50 delay-75"></div>
                <div className="absolute bottom-10 left-10 w-2 h-2 bg-blue-400 rounded-full animate-ping opacity-75 delay-150"></div>
            </div>

            <style jsx>{`
                @keyframes bounce-in {
                    0% { opacity: 0; transform: scale(0.3); }
                    50% { opacity: 1; transform: scale(1.05); }
                    70% { transform: scale(0.9); }
                    100% { transform: scale(1); }
                }
                .animate-bounce-in {
                    animation: bounce-in 0.6s cubic-bezier(0.215, 0.610, 0.355, 1.000) both;
                }
            `}</style>
        </div>
    );
}
