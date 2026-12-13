
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminPaperMap from './AdminPaperMap';

import { API_BASE } from '../config';

export default function AdminDashboard({ isOpen, onClose, onManagePapers, onManageUsers }) {
    const [stats, setStats] = useState({
        usersCount: 0,
        papersCount: 0,
        downloadsCount: 0,
        messages: [],
        logs: []
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showMindMap, setShowMindMap] = useState(false);

    useEffect(() => {
        fetchStats();
    }, [isOpen]);

    const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`${API_BASE}/admin/stats`);
            if (res.data.success) {
                setStats(res.data.stats);
            }
        } catch (err) {
            console.error("Failed to fetch admin stats", err);
            setError("Failed to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMessage = async (id) => {
        if (!window.confirm("Delete this feedback message?")) return;
        try {
            await axios.delete(`${API_BASE}/contact/${id}`);
            // Remove locally
            setStats(prev => ({
                ...prev,
                messages: prev.messages.filter(m => m._id !== id)
            }));
        } catch (err) {
            console.error("Failed to delete message", err);
            alert("Failed to delete message");
        }
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose}></div>
            )}

            <aside className={`w-full lg:w-80 flex-shrink-0 bg-white lg:bg-transparent z-50 fixed lg:static top-0 left-0 h-full lg:h-auto transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} overflow-y-auto`}>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-24 h-full lg:h-auto p-5">

                    <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                            <i className="ri-dashboard-3-line text-primary-600"></i> Admin Dashboard
                        </h2>
                        <button onClick={onClose} className="lg:hidden text-slate-500"><i className="ri-close-line text-xl"></i></button>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3 mb-6">
                        <button
                            onClick={() => { onManagePapers(); onClose(); }}
                            className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                        >
                            <i className="ri-folder-settings-line"></i> Manage Papers
                        </button>
                        <button
                            onClick={() => { setShowMindMap(true); onClose(); }}
                            className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                        >
                            <i className="ri-mind-map"></i> Visual Map
                        </button>
                        <button
                            onClick={() => { onManageUsers(); onClose(); }}
                            className="w-full bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                        >
                            <i className="ri-user-settings-line"></i> Manage Admins
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                            <i className="ri-loader-4-line text-3xl animate-spin text-primary-600"></i>
                            <span className="font-medium animate-pulse">Loading stats...</span>
                        </div>
                    ) : error ? (
                        <div className="text-center py-10 text-red-500 flex flex-col gap-2">
                            <i className="ri-error-warning-line text-3xl"></i>
                            <span>{error}</span>
                            <button onClick={fetchStats} className="text-sm underline text-red-600">Retry</button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Stats Cards */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                                    <div className="text-xs text-blue-600 font-semibold uppercase">Users</div>
                                    <div className="text-2xl font-bold text-slate-800">{stats.usersCount}</div>
                                </div>
                                <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                                    <div className="text-xs text-purple-600 font-semibold uppercase">Papers</div>
                                    <div className="text-2xl font-bold text-slate-800">{stats.papersCount}</div>
                                </div>
                                <div className="bg-green-50 p-3 rounded-xl border border-green-100 col-span-2">
                                    <div className="text-xs text-green-600 font-semibold uppercase">Total Downloads</div>
                                    <div className="text-2xl font-bold text-slate-800">{stats.downloadsCount}</div>
                                </div>
                            </div>

                            {/* Recent Feedback */}
                            <div>
                                <h3 className="font-semibold text-slate-800 mb-3 text-sm uppercase tracking-wide">Recent Feedback</h3>
                                <div className="space-y-3">
                                    {stats.messages.length > 0 ? stats.messages.map((msg, idx) => (
                                        <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm group relative">
                                            <button
                                                onClick={() => handleDeleteMessage(msg._id)}
                                                className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                                                title="Delete Message"
                                            >
                                                <i className="ri-delete-bin-line"></i>
                                            </button>
                                            <div className="flex justify-between items-center mb-1 pr-6">
                                                <span className="font-semibold text-slate-700">{msg.name || 'Anonymous'}</span>
                                                <span className="text-xs text-slate-400">{new Date(msg.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-slate-600 line-clamp-3 italic">"{msg.message}"</p>
                                            {msg.email && <div className="text-xs text-primary-500 mt-1">{msg.email}</div>}
                                        </div>
                                    )) : (
                                        <div className="text-slate-400 text-sm text-center py-4">No recent messages</div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Activity Logs */}
                            <div className="border-t border-slate-100 pt-5">
                                <h3 className="font-semibold text-slate-800 mb-3 text-sm uppercase tracking-wide">Recent Activity</h3>
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                    {stats.logs && stats.logs.length > 0 ? stats.logs.map((log, idx) => {
                                        const dateStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                        
                                        // Formatter for action text
                                        let actionText = "";
                                        let iconClass = "ri-pulse-line text-slate-400";
                                        
                                        if (log.action === 'login') {
                                            actionText = `${log.email} logged in`;
                                            iconClass = "ri-login-circle-line text-green-500";
                                        } else if (log.action === 'signup') {
                                            actionText = `${log.email} signed up`;
                                            iconClass = "ri-user-add-line text-blue-500";
                                        } else if (log.action === 'download') {
                                            actionText = `${log.email} downloaded "${log.details?.subject || 'a paper'}"`;
                                            iconClass = "ri-download-cloud-line text-blue-500";
                                        } else if (log.action === 'upload') {
                                            actionText = `${log.email} uploaded "${log.details?.subject || 'a paper'}"`;
                                            iconClass = "ri-upload-cloud-line text-indigo-500";
                                        } else {
                                            actionText = `${log.email}: ${log.action}`;
                                        }
                                        
                                        return (
                                            <div key={idx} className="flex gap-2 items-start text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                                                <i className={`${iconClass} text-base shrink-0 mt-0.5`}></i>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-slate-600 font-medium break-words leading-tight">{actionText}</p>
                                                    <span className="text-[10px] text-slate-400 mt-0.5 block">{dateStr}</span>
                                                </div>
                                            </div>
                                        );
                                    }) : (
                                        <div className="text-slate-400 text-xs text-center py-4">No recent activity</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            {showMindMap && (
                <AdminPaperMap onClose={() => setShowMindMap(false)} />
            )}
        </>
    );
}
