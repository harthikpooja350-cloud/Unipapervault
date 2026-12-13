import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FilterManager from './FilterManager';
import { API_BASE } from '../config';

export default function AdminPaperManager({ isOpen, onClose, onAddClick, onNotification, onPreview }) {
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [error, setError] = useState(null);
    const [showFilterManager, setShowFilterManager] = useState(false);

    // Filters State
    const [filters, setFilters] = useState({
        university: '',
        course: '',
        year: '',
        sem: ''
    });

    const [universities, setUniversities] = useState([]);
    const [courses, setCourses] = useState([]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            // Push history state to allow back button to close modal
            window.history.pushState({ modal: 'adminPaperManager' }, '');
            fetchPapers();
            fetchFilterOptions();

            const handlePopState = () => {
                onClose();
            };

            window.addEventListener('popstate', handlePopState);

            return () => {
                document.body.style.overflow = 'unset';
                window.removeEventListener('popstate', handlePopState);
            };
        }
    }, [isOpen]);

    const fetchFilterOptions = async () => {
        try {
            const [uniRes, courseRes] = await Promise.all([
                axios.get(`${API_BASE}/universities`),
                axios.get(`${API_BASE}/courses`)
            ]);
            setUniversities(uniRes.data);
            setCourses(courseRes.data);
        } catch (err) {
            console.error("Failed to fetch filter options", err);
        }
    };

    const fetchPapers = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`${API_BASE}/papers`);
            setPapers(res.data);
        } catch (err) {
            console.error("Failed to fetch papers", err);
            setError("Failed to load papers. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this paper?")) return;
        try {
            await axios.delete(`${API_BASE}/papers/${id}`);
            setPapers(papers.filter(p => p._id !== id));
            onNotification("Paper deleted successfully", 'success');
        } catch (err) {
            onNotification("Failed to delete paper", 'error');
        }
    };

    const handleDeleteAll = async () => {
        if (papers.length === 0) {
            alert("There are no papers to delete.");
            return;
        }

        const confirmText = window.prompt(
            `⚠️ DANGER: This will permanently delete ALL ${papers.length} papers from the database and remove all physical PDF files from the server.\n\nType 'DELETE ALL' to confirm:`
        );

        if (confirmText !== 'DELETE ALL') {
            if (confirmText !== null) {
                alert("Action cancelled. You must type 'DELETE ALL' in capital letters to confirm.");
            }
            return;
        }

        try {
            setLoading(true);
            const res = await axios.delete(`${API_BASE}/admin/papers/delete-all`);
            setPapers([]);
            onNotification(res.data?.message || "Successfully deleted all papers", 'success');
        } catch (err) {
            console.error("Failed to delete all papers", err);
            onNotification(err.response?.data?.error || "Failed to delete all papers", 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (paper) => {
        setEditingId(paper._id);
        setEditForm({ ...paper });
    };

    const handleSave = async () => {
        try {
            await axios.put(`${API_BASE}/papers/${editingId}`, editForm);
            setPapers(papers.map(p => p._id === editingId ? { ...p, ...editForm } : p));
            setEditingId(null);
            onNotification("Paper updated successfully", 'success');
        } catch (err) {
            onNotification("Failed to update paper", 'error');
        }
    };

    const filteredPapers = papers.filter(p => {
        const searchLower = searchTerm.toLowerCase();
        const courseStr = Array.isArray(p.course) ? p.course.join(' ') : (p.course || '');
        const matchesSearch = p.subject?.toLowerCase().includes(searchLower) ||
            p.code?.toLowerCase().includes(searchLower) ||
            courseStr.toLowerCase().includes(searchLower) ||
            p.university?.toLowerCase().includes(searchLower);

        const matchesUni = !filters.university || p.university?.toLowerCase().includes(filters.university.toLowerCase());
        const matchesCourse = !filters.course || courseStr.toLowerCase().includes(filters.course.toLowerCase());
        const matchesYear = !filters.year || p.year?.toString().includes(filters.year);
        // Simple semantic check for semester (contains) or exact match
        const matchesSem = !filters.sem || p.sem?.toString() === filters.sem || p.sem?.toLowerCase().includes(filters.sem.toLowerCase());

        return matchesSearch && matchesUni && matchesCourse && matchesYear && matchesSem;
    });

    // JSON Import State
    const [showJsonImport, setShowJsonImport] = useState(false);
    const [jsonInput, setJsonInput] = useState('');

    const handleJsonImport = async () => {
        try {
            let data;
            try {
                data = JSON.parse(jsonInput);
            } catch (e) {
                onNotification("Invalid JSON format", 'error');
                return;
            }

            await axios.post(`${API_BASE}/papers`, data, {
                headers: { 'Content-Type': 'application/json' }
            });
            onNotification("Paper imported successfully", 'success');
            setShowJsonImport(false);
            setJsonInput('');
            fetchPapers();
        } catch (err) {
            console.error(err);
            onNotification("Failed to import: " + (err.response?.data?.error || err.message), 'error');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-slate-50 flex flex-col animate-fade-in">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <i className="ri-folder-settings-line text-primary-600"></i> Manage Papers
                </h2>
                <div className="flex gap-4">
                    <button onClick={() => setShowJsonImport(true)} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors flex items-center gap-2">
                        <i className="ri-code-s-slash-line"></i> Import JSON
                    </button>
                    <button onClick={onAddClick} className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors flex items-center gap-2">
                        <i className="ri-add-line"></i> Add Paper
                    </button>
                    <button onClick={() => setShowFilterManager(true)} className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
                        <i className="ri-equalizer-line"></i> Manage Filters
                    </button>
                    <button 
                        onClick={handleDeleteAll} 
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 shadow-2xs hover:shadow-xs active:scale-95"
                        title="Delete all papers permanently"
                    >
                        <i className="ri-delete-bin-2-line text-rose-600"></i> Delete All Papers
                    </button>
                    <button onClick={() => window.history.back()} className="text-slate-500 hover:text-slate-700 bg-slate-100 p-2 rounded-full transition-colors">
                        <i className="ri-arrow-left-line text-xl"></i>
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 max-w-7xl mx-auto w-full">
                {/* Search and Filters */}
                <div className="mb-6 space-y-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                            <input
                                type="text"
                                placeholder="Search by subject, code, course or university..."
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Filter Dropdowns */}
                        <select
                            className="bg-white border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl focus:outline-none focus:border-primary-500 text-sm shadow-sm"
                            value={filters.university}
                            onChange={(e) => setFilters({ ...filters, university: e.target.value })}
                        >
                            <option value="">All Universities</option>
                            {universities.map((uni) => (
                                <option key={uni} value={uni}>{uni}</option>
                            ))}
                        </select>

                        <select
                            className="bg-white border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl focus:outline-none focus:border-primary-500 text-sm shadow-sm"
                            value={filters.course}
                            onChange={(e) => setFilters({ ...filters, course: e.target.value })}
                        >
                            <option value="">All Courses</option>
                            {courses.map((course) => (
                                <option key={course} value={course}>{course}</option>
                            ))}
                        </select>

                        <select
                            className="bg-white border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl focus:outline-none focus:border-primary-500 text-sm shadow-sm"
                            value={filters.year}
                            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        >
                            <option value="">All Years</option>
                            <option value="2025">2025</option>
                            <option value="2024">2024</option>
                            <option value="2023">2023</option>
                            <option value="2022">2022</option>
                        </select>

                        <select
                            className="bg-white border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl focus:outline-none focus:border-primary-500 text-sm shadow-sm"
                            value={filters.sem}
                            onChange={(e) => setFilters({ ...filters, sem: e.target.value })}
                        >
                            <option value="">All Sems</option>
                            <option value="1">Sem 1</option>
                            <option value="2">Sem 2</option>
                            <option value="3">Sem 3</option>
                            <option value="4">Sem 4</option>
                            <option value="5">Sem 5</option>
                            <option value="6">Sem 6</option>
                            <option value="7">Sem 7</option>
                            <option value="8">Sem 8</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                                <tr key="header-row">
                                    <th className="px-4 py-3">Subject / Code</th>
                                    <th className="px-4 py-3">University / Course</th>
                                    <th className="px-4 py-3">Year / Semester</th>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">Uploaded</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr key="loading">
                                        <td colSpan="6" className="px-4 py-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <i className="ri-loader-4-line text-3xl animate-spin text-primary-600"></i>
                                                <span className="font-medium animate-pulse">Loading papers...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr key="error"><td colSpan="6" className="px-4 py-8 text-center text-red-500">{error}</td></tr>
                                ) : filteredPapers.length === 0 ? (
                                    <tr key="empty"><td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                                        No papers found ({papers.length} loaded)
                                    </td></tr>
                                ) : filteredPapers.map(paper => (
                                    <tr key={paper._id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-4 py-3">
                                            {editingId === paper._id ? (
                                                <div className="space-y-2">
                                                    <input className="w-full border rounded p-1" value={editForm.subject} onChange={e => setEditForm({ ...editForm, subject: e.target.value })} placeholder="Subject" />
                                                    <input className="w-full border rounded p-1" value={editForm.code} onChange={e => setEditForm({ ...editForm, code: e.target.value })} placeholder="Code" />
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="font-semibold text-slate-800">{paper.subject}</div>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-xs text-slate-500">{paper.code}</span>
                                                        {(paper.uploaderRole === 'student' || paper.isCommunity) && (
                                                            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-medium border border-emerald-200">
                                                                🤝 {paper.uploaderName || 'Student'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {editingId === paper._id ? (
                                                <div className="space-y-2">
                                                    <input className="w-full border rounded p-1" value={editForm.university} onChange={e => setEditForm({ ...editForm, university: e.target.value })} placeholder="University" />
                                                    <input
                                                        className="w-full border rounded p-1"
                                                        value={Array.isArray(editForm.course) ? editForm.course.join(' / ') : editForm.course}
                                                        onChange={e => setEditForm({ ...editForm, course: e.target.value })}
                                                        placeholder="Course (use / to separate)"
                                                    />
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="text-slate-700">{paper.university}</div>
                                                    <div className="text-xs text-slate-500">{Array.isArray(paper.course) ? paper.course.join(', ') : paper.course}</div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {editingId === paper._id ? (
                                                <div className="space-y-2">
                                                    <input className="w-full border rounded p-1" value={editForm.year} onChange={e => setEditForm({ ...editForm, year: e.target.value })} placeholder="Year" />
                                                    <select className="w-full border rounded p-1" value={editForm.sem} onChange={e => setEditForm({ ...editForm, sem: e.target.value })}>
                                                        <option value="">Sem</option>
                                                        {['1', '2', '3', '4', '5', '6', '7', '8'].map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="flex gap-2">
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium">{paper.year}</span>
                                                        <span className="text-slate-500 text-xs self-center">{paper.sem}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {editingId === paper._id ? (
                                                <select
                                                    className="w-full border rounded p-1"
                                                    value={editForm.type}
                                                    onChange={e => setEditForm({ ...editForm, type: e.target.value })}
                                                >
                                                    <option value="NEP">NEP</option>
                                                    <option value="SEP">SEP</option>
                                                </select>
                                            ) : (
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${paper.type === 'NEP' ? 'bg-purple-50 text-purple-700' : 'bg-green-50 text-green-700'}`}>
                                                    {paper.type || 'NEP'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500">
                                            {paper.createdAt ? new Date(paper.createdAt).toLocaleDateString('en-GB') : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {editingId === paper._id ? (
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={handleSave} className="text-green-600 hover:bg-green-50 p-1.5 rounded"><i className="ri-check-line text-lg"></i></button>
                                                    <button onClick={() => setEditingId(null)} className="text-slate-400 hover:bg-slate-100 p-1.5 rounded"><i className="ri-close-line text-lg"></i></button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => onPreview(paper)} className="text-slate-400 hover:text-purple-600 hover:bg-purple-50 p-1.5 rounded transition-all" title="Preview">
                                                        <i className="ri-eye-line text-lg"></i>
                                                    </button>
                                                    <button onClick={() => handleEditClick(paper)} className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-all" title="Edit">
                                                        <i className="ri-pencil-line text-lg"></i>
                                                    </button>
                                                    <button onClick={() => handleDelete(paper._id)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition-all" title="Delete">
                                                        <i className="ri-delete-bin-line text-lg"></i>
                                                    </button>
                                                    {/* Download Link for admin verification */}
                                                    {paper.filename && (
                                                        <button
                                                            onClick={() => {
                                                                // Open immediately to avoid popup blockers
                                                                const fileUrl = `http://${window.location.hostname}:5000/uploads/${paper.filename}`;
                                                                window.open(fileUrl, '_blank');

                                                                // Track in background
                                                                axios.post(`${API_BASE}/papers/${paper._id}/download`)
                                                                    .catch(err => console.error("Download tracking failed", err));
                                                            }}
                                                            className="text-slate-400 hover:text-green-600 hover:bg-green-50 p-1.5 rounded transition-all"
                                                            title="Download"
                                                        >
                                                            <i className="ri-download-line text-lg"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* JSON Import Modal */}
            {showJsonImport && (
                <div className="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-fade-in-up">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Import Paper via JSON</h3>
                            <button onClick={() => setShowJsonImport(false)} className="text-slate-400 hover:text-slate-600">
                                <i className="ri-close-line text-xl"></i>
                            </button>
                        </div>
                        <div className="p-4">
                            <p className="text-sm text-slate-500 mb-2">Paste your JSON object here. 'sen' will be automatically mapped to 'sem'.</p>
                            <textarea
                                className="w-full h-48 border border-slate-200 rounded-lg p-3 font-mono text-sm focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none resize-none"
                                placeholder='{"subject": "...", "code": "...", ...}'
                                value={jsonInput}
                                onChange={(e) => setJsonInput(e.target.value)}
                            ></textarea>
                        </div>
                        <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                            <button onClick={() => setShowJsonImport(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium text-sm">Cancel</button>
                            <button
                                onClick={handleJsonImport}
                                disabled={!jsonInput.trim()}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium text-sm hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Import Paper
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Filter Manager Modal */}
            <FilterManager
                isOpen={showFilterManager}
                onClose={() => {
                    setShowFilterManager(false);
                    fetchFilterOptions(); // Refresh options when closing manager
                }}
                onNotification={onNotification}
            />

        </div >
    );
}
