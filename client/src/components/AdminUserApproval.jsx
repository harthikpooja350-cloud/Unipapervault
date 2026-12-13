
import React, { useState, useEffect } from 'react';
import axios from 'axios';

import { API_BASE } from '../config';

export default function AdminUserApproval({ isOpen, onClose, onNotification }) {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            fetchPendingUsers();
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    const fetchPendingUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/admin/pending-users`);
            setPendingUsers(res.data);
        } catch (err) {
            console.error("Failed to fetch pending users", err);
            if (onNotification) onNotification("Failed to load pending approvals", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (userId, approve) => {
        try {
            const res = await axios.post(`${API_BASE}/admin/approve-user`, { userId, approve });
            if (res.data.success) {
                if (onNotification) onNotification(res.data.message, approve ? "success" : "info");
                // Remove from local list
                setPendingUsers(prev => prev.filter(u => u._id !== userId));
            }
        } catch (err) {
            console.error("Action failed", err);
            if (onNotification) onNotification("Action failed", "error");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[150]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-xl">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <i className="ri-user-settings-line text-blue-600"></i> Admin Approvals
                                </h3>
                                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <i className="ri-close-line text-2xl"></i>
                                </button>
                            </div>

                            <div className="min-h-[200px]">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                                        <i className="ri-loader-4-line text-3xl animate-spin mb-2"></i>
                                        Loading...
                                    </div>
                                ) : pendingUsers.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-40 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                                        <i className="ri-check-double-line text-4xl mb-2"></i>
                                        <p>No pending approvals</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {pendingUsers.map(user => (
                                            <div key={user._id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                <div>
                                                    <h4 className="font-bold text-slate-800">{user.name}</h4>
                                                    <div className="text-sm text-slate-500 flex items-center gap-2">
                                                        <span>{user.email}</span>
                                                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Pending</span>
                                                    </div>
                                                    <div className="text-xs text-slate-400 mt-1">
                                                        Requested: {new Date(user.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleAction(user._id, false)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Reject"
                                                    >
                                                        <i className="ri-close-circle-line text-2xl"></i>
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(user._id, true)}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                        title="Approve"
                                                    >
                                                        <i className="ri-checkbox-circle-line text-2xl"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
