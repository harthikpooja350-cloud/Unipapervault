import React, { useState, useEffect } from 'react';
import axios from 'axios';

import { API_BASE } from '../config';

export default function AdminPaperMap({ onClose }) {
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tree, setTree] = useState({});

    useEffect(() => {
        fetchPapers();
    }, []);

    const fetchPapers = async () => {
        try {
            const res = await axios.get(`${API_BASE}/papers`);
            setPapers(res.data);
            buildTree(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const buildTree = (data) => {
        const hierarchy = {};

        data.forEach(paper => {
            const uni = paper.university || 'Unknown University';
            let course = paper.course || 'Unknown Course';
            if (Array.isArray(course)) {
                course = course.length > 0 ? course[0] : 'Unknown Course';
            }

            // Normalize Course Names
            const lowerCourse = course.toLowerCase().replace(/\./g, '');
            if (lowerCourse === 'bcom') course = 'B.Com';
            else if (lowerCourse === 'bsc') course = 'B.Sc';
            else if (lowerCourse === 'ba') course = 'B.A';

            const year = paper.year || 'Unknown Year';
            const subject = paper.subject || 'Unknown Subject';

            if (!hierarchy[uni]) hierarchy[uni] = {};
            if (!hierarchy[uni][course]) hierarchy[uni][course] = {};
            if (!hierarchy[uni][course][year]) hierarchy[uni][course][year] = [];

            hierarchy[uni][course][year].push(paper);
        });

        setTree(hierarchy);
    };

    const TreeNode = ({ label, children, level, isLeaf }) => {
        const [expanded, setExpanded] = useState(true);

        // Colors for levels
        const colors = [
            'border-l-4 border-indigo-500 bg-indigo-50/50', // Level 0 (Uni)
            'border-l-4 border-purple-500 bg-purple-50/50', // Level 1 (Course)
            'border-l-4 border-pink-500 bg-pink-50/50',     // Level 2 (Year)
            'border-l-4 border-green-500 bg-green-50/50'     // Level 3 (Subject/Paper)
        ];

        const colorClass = colors[level] || 'bg-white';

        if (isLeaf) {
            return (
                <div className="ml-6 mt-2 p-2 rounded-md border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow flex items-center gap-2">
                    <i className="ri-file-text-line text-green-600"></i>
                    <div className="flex flex-col">
                        <span className="font-medium text-slate-700 text-sm">{label.subject}</span>
                        <span className="text-xs text-slate-500">{label.code} • {label.type}</span>
                    </div>
                </div>
            );
        }

        return (
            <div className="ml-4 mt-2">
                <div
                    className={`p-3 rounded-lg shadow-sm cursor-pointer flex items-center justify-between hover:bg-opacity-80 transition-colors ${colorClass}`}
                    onClick={() => setExpanded(!expanded)}
                >
                    <div className="flex items-center gap-2">
                        {level === 0 && <i className="ri-community-line text-indigo-600"></i>}
                        {level === 1 && <i className="ri-book-2-line text-purple-600"></i>}
                        {level === 2 && <i className="ri-calendar-line text-pink-600"></i>}
                        <span className="font-semibold text-slate-800">{label}</span>
                        <span className="bg-white/50 px-2 py-0.5 rounded-full text-xs font-bold text-slate-600 border border-slate-200/50">
                            {Array.isArray(children) ? children.length : Object.keys(children).length}
                        </span>
                    </div>
                    <i className={`ri-arrow-down-s-line transition-transform ${expanded ? 'rotate-180' : ''}`}></i>
                </div>

                {expanded && (
                    <div className="border-l-2 border-slate-200 ml-4 pl-2 mb-2">
                        {Array.isArray(children) ? (
                            children.map((paper, idx) => (
                                <TreeNode key={idx} label={paper} level={level + 1} isLeaf={true} />
                            ))
                        ) : (
                            Object.keys(children).map((key, idx) => (
                                <TreeNode key={idx} label={key} children={children[key]} level={level + 1} />
                            ))
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl h-[90vh] flex flex-col relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                            <i className="ri-mind-map text-xl"></i>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Paper Mind Map</h2>
                            <p className="text-sm text-slate-500">Visualizing {papers.length} papers</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <i className="ri-close-line text-2xl text-slate-500"></i>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-3 text-slate-500">
                            <i className="ri-loader-4-line text-3xl animate-spin text-primary-500"></i>
                            <p>Loading data...</p>
                        </div>
                    ) : Object.keys(tree).length === 0 ? (
                        <div className="text-center py-20 text-slate-500">No papers found to visualize.</div>
                    ) : (
                        <div className="space-y-4 max-w-4xl mx-auto">
                            {Object.keys(tree).map((uni, idx) => (
                                <TreeNode key={idx} label={uni} children={tree[uni]} level={0} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
