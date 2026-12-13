import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

export default function FilterManager({ isOpen, onClose, onNotification }) {
    const [activeTab, setActiveTab] = useState('course'); // 'course' or 'university'
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [newValue, setNewValue] = useState('');
    const [updating, setUpdating] = useState(false);
    const [selectedItems, setSelectedItems] = useState([]);
    const [mergeTarget, setMergeTarget] = useState('');
    const [isMergeMode, setIsMergeMode] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchItems();
            setSelectedItems([]);
            setIsMergeMode(false);
        }
    }, [isOpen, activeTab]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const endpoint = activeTab === 'course' ? 'courses' : 'universities';
            const res = await axios.get(`${API_BASE}/${endpoint}`);
            setItems(res.data);
        } catch (err) {
            console.error("Failed to fetch items", err);
            onNotification("Failed to load list", 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setNewValue(item);
    };

    const handleSave = async () => {
        if (!newValue.trim() || newValue === editingItem) {
            setEditingItem(null);
            return;
        }

        if (!window.confirm(`Are you sure you want to rename "${editingItem}" to "${newValue}"?\nThis will update all associated papers.`)) {
            return;
        }

        performUpdate({
            type: activeTab,
            oldValue: editingItem,
            newValue: newValue.trim()
        });
    };

    const performUpdate = async (payload) => {
        setUpdating(true);
        try {
            // Check if it's a merge or rename
            const isMerge = !!payload.sources;
            const url = isMerge ? `${API_BASE}/admin/merge-metadata` : `${API_BASE}/admin/update-metadata`;

            const res = await axios.post(url, payload);

            if (res.data.success) {
                onNotification(res.data.message, 'success');
                setEditingItem(null);
                setIsMergeMode(false);
                setSelectedItems([]);
                fetchItems(); // Refresh list
            }
        } catch (err) {
            console.error("Update failed", err);
            onNotification("Failed to update. Please try again.", 'error');
        } finally {
            setUpdating(false);
        }
    }

    const toggleSelection = (item) => {
        if (selectedItems.includes(item)) {
            setSelectedItems(selectedItems.filter(i => i !== item));
        } else {
            setSelectedItems([...selectedItems, item]);
        }
    };

    const handleMergeClick = () => {
        if (selectedItems.length < 2) return;
        setMergeTarget(selectedItems[0]); // Default to first selected
        setIsMergeMode(true);
    };

    const confirmMerge = () => {
        if (!mergeTarget.trim()) return;

        if (!window.confirm(`Are you sure you want to MERGE ${selectedItems.length} items into "${mergeTarget}"?\nThis cannot be undone.`)) {
            return;
        }

        performUpdate({
            type: activeTab,
            sources: selectedItems,
            target: mergeTarget.trim()
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-fade-in-up">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Manage Filters</h2>
                        <p className="text-sm text-slate-500">Rename or merge courses and universities</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                        <i className="ri-close-line text-xl"></i>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-200">
                    <button
                        className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'course' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                        onClick={() => setActiveTab('course')}
                    >
                        Courses
                    </button>
                    <button
                        className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'university' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                        onClick={() => setActiveTab('university')}
                    >
                        Universities
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 relative">
                    {/* Merge Header Actions */}
                    {selectedItems.length > 0 && (
                        <div className="sticky top-0 z-10 bg-primary-50 border border-primary-200 rounded-xl p-3 mb-4 flex justify-between items-center shadow-sm animate-fade-in">
                            <span className="text-primary-800 font-medium text-sm">{selectedItems.length} selected</span>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedItems([])} className="text-xs text-slate-500 hover:text-slate-800 underline">Clear</button>
                                <button
                                    onClick={handleMergeClick}
                                    disabled={selectedItems.length < 2}
                                    className="bg-primary-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Merge Selected
                                </button>
                            </div>
                        </div>
                    )}

                    {isMergeMode && (
                        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 animate-fade-in">
                            <div className="w-full max-w-sm space-y-4">
                                <h3 className="text-lg font-bold text-slate-800 text-center">Merge {selectedItems.length} Items</h3>
                                <p className="text-sm text-slate-500 text-center">Select the target name to merge all items into, or type a new one.</p>

                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Target Name</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={mergeTarget}
                                            onChange={(e) => setMergeTarget(e.target.value)}
                                            className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500"
                                            list="merge-suggestions"
                                        />
                                        <i className="ri-arrow-down-s-line absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                                    </div>
                                    <datalist id="merge-suggestions">
                                        {selectedItems.map(item => <option key={item} value={item} />)}
                                    </datalist>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button onClick={() => setIsMergeMode(false)} className="flex-1 py-2 bg-slate-100 text-slate-600 font-medium rounded-lg hover:bg-slate-200">Cancel</button>
                                    <button onClick={confirmMerge} disabled={updating} className="flex-1 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 flex justify-center items-center gap-2">
                                        {updating && <i className="ri-loader-4-line animate-spin"></i>}
                                        Confirm Merge
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <i className="ri-loader-4-line text-3xl animate-spin text-primary-600"></i>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {items.length === 0 ? (
                                <p className="text-center text-slate-500 py-8">No items found.</p>
                            ) : (
                                items.map((item, index) => (
                                    <div key={index} className={`flex items-center justify-between p-3 border rounded-xl transition-all group ${selectedItems.includes(item) ? 'bg-primary-50 border-primary-200' : 'bg-white border-slate-100 hover:border-primary-100 hover:shadow-sm'}`}>
                                        {editingItem === item ? (
                                            <div className="flex-1 flex items-center gap-2 animate-fade-in">
                                                <input
                                                    type="text"
                                                    value={newValue}
                                                    onChange={(e) => setNewValue(e.target.value)}
                                                    className="flex-1 px-3 py-1.5 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm"
                                                    autoFocus
                                                />
                                                <button
                                                    onClick={handleSave}
                                                    disabled={updating}
                                                    className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
                                                    title="Save"
                                                >
                                                    {updating ? <i className="ri-loader-4-line animate-spin"></i> : <i className="ri-check-line font-bold"></i>}
                                                </button>
                                                <button
                                                    onClick={() => setEditingItem(null)}
                                                    className="p-1.5 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-100 transition-colors"
                                                    title="Cancel"
                                                >
                                                    <i className="ri-close-line font-bold"></i>
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        onClick={() => toggleSelection(item)}
                                                        className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer transition-colors ${selectedItems.includes(item) ? 'bg-primary-600 border-primary-600' : 'border-slate-300 hover:border-primary-400'}`}
                                                    >
                                                        {selectedItems.includes(item) && <i className="ri-check-line text-white text-xs"></i>}
                                                    </div>
                                                    <span className="text-slate-700 font-medium cursor-pointer" onClick={() => toggleSelection(item)}>{item}</span>
                                                </div>
                                                <button
                                                    onClick={() => handleEditClick(item)}
                                                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                    title="Rename"
                                                >
                                                    <i className="ri-pencil-line"></i>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 text-center">
                    Renaming an item here will verify and update it across all existing papers.
                </div>
            </div>
        </div>
    );
}
