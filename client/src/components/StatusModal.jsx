import React, { useEffect } from 'react';

export default function StatusModal({ isOpen, onClose, message, type = 'success' }) {
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    let icon = 'ri-information-line';
    let colorClass = 'text-blue-500';
    let bgClass = 'bg-blue-50';

    if (type === 'success') {
        icon = 'ri-checkbox-circle-line';
        colorClass = 'text-green-500';
        bgClass = 'bg-green-50';
    } else if (type === 'error') {
        icon = 'ri-error-warning-line';
        colorClass = 'text-red-500';
        bgClass = 'bg-red-50';
    } else if (type === 'welcome') {
        icon = 'ri-emotion-happy-line';
        colorClass = 'text-purple-500';
        bgClass = 'bg-purple-50';
    }

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 pointer-events-none">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 flex items-center gap-4 pointer-events-auto min-w-[300px]">
                <div className={`w-12 h-12 rounded-full ${bgClass} ${colorClass} flex items-center justify-center flex-shrink-0`}>
                    <i className={`${icon} text-2xl`}></i>
                </div>
                <div>
                    <h3 className={`font-bold text-lg ${colorClass} capitalize`}>{type === 'welcome' ? 'Welcome!' : type}</h3>
                    <p className="text-slate-600 font-medium">{message}</p>
                </div>
            </div>
        </div>
    );
}
