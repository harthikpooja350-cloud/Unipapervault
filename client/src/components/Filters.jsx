import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

export default function Filters({ isOpen, onClose, filters, setFilters, onApply, refreshKey }) {
    const [universities, setUniversities] = useState([]);
    const [courses, setCourses] = useState([]);
    const [years, setYears] = useState(['2025', '2024']);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [uniRes, courseRes, yearRes] = await Promise.all([
                    axios.get(`${API_BASE}/universities`),
                    axios.get(`${API_BASE}/courses`),
                    axios.get(`${API_BASE}/years`).catch(() => ({ data: ['2025', '2024'] }))
                ]);

                setUniversities(uniRes.data || []);
                setCourses(courseRes.data || []);
                if (yearRes && Array.isArray(yearRes.data) && yearRes.data.length > 0) {
                    setYears(yearRes.data);
                }
                setError(null);
            } catch (err) {
                console.error("Failed to fetch filter data", err);
                setError("Failed to load filter options");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [refreshKey]);

    // Local state for deferred/synchronized filtering
    const [tempFilters, setTempFilters] = useState(filters);

    // Sync local state when parent filters change (e.g. on reset from outside or initial load)
    useEffect(() => {
        setTempFilters(filters);
    }, [filters]);

    useEffect(() => {
        const handleScrollLock = () => {
            if (isOpen && window.innerWidth < 1024) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = 'unset';
            }
        };

        handleScrollLock(); // Initial check
        window.addEventListener('resize', handleScrollLock);

        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('resize', handleScrollLock);
        };
    }, [isOpen]);

    const handleChange = (key, value) => {
        const updated = { ...tempFilters, [key]: value };
        setTempFilters(updated);
        // Live update parent filters for instant filtering
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApply = () => {
        setFilters(tempFilters);
        if (onClose) onClose();
    };

    const handleReset = () => {
        const resetState = {
            university: '',
            syllabus: 'All',
            sem: '',
            course: '',
            year: '',
            subject: '',
            sort: 'newest',
            search: '',
            materialType: 'All',
            community: 'all'
        };
        setTempFilters(resetState);
        setFilters(resetState);
        if (onClose) onClose();
    };

    return (
        <>
            {/* Mobile Toggle Overlay */}
            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose}></div>
            )}

            <aside className={`w-full lg:w-72 flex-shrink-0 bg-white lg:bg-transparent z-50 fixed lg:static top-0 left-0 h-full lg:h-auto transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} overflow-y-auto lg:overflow-visible`}>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-24 h-full lg:h-auto">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                            <i className="ri-sound-module-line text-primary-600"></i> Refine Search
                        </h2>
                        <button onClick={onClose} className="lg:hidden text-slate-500"><i className="ri-close-line text-xl"></i></button>
                    </div>

                    <div className="p-5 space-y-6">
                        {/* Resource Type (P2P Category) */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Resource Type</label>
                            <select
                                className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-lg focus:outline-none focus:border-primary-500"
                                value={tempFilters.materialType || 'All'}
                                onChange={(e) => handleChange('materialType', e.target.value)}
                            >
                                <option value="All">All Resources</option>
                                <option value="Question Paper">📄 Question Papers</option>
                                <option value="Handwritten Notes">✍️ Handwritten Notes</option>
                                <option value="Solved Solutions">💡 Solved Solutions</option>
                                <option value="Formula Sheet">📑 Formula Sheets</option>
                            </select>
                        </div>

                        {/* University */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">University</label>
                            <select
                                className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-lg focus:outline-none focus:border-primary-500"
                                value={tempFilters.university || ''}
                                onChange={(e) => handleChange('university', e.target.value)}
                            >
                                <option value="">All Universities</option>
                                {loading ? (
                                    <option disabled>Loading...</option>
                                ) : error ? (
                                    <option disabled>Error loading universities</option>
                                ) : universities.length > 0 ? (
                                    universities.map((uni, idx) => (
                                        <option key={idx} value={uni}>{uni}</option>
                                    ))
                                ) : (
                                    <option value="" disabled>No universities found</option>
                                )}
                            </select>
                        </div>

                        {/* Scheme */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scheme</label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { label: 'All', value: 'All' },
                                    { label: 'NEP', value: 'NEP' },
                                    { label: 'SEP 2024-25', value: 'SEP' }
                                ].map(opt => (
                                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="syllabus"
                                            checked={tempFilters.syllabus === opt.value}
                                            onChange={() => handleChange('syllabus', opt.value)}
                                            className="text-primary-600 focus:ring-primary-500"
                                        />
                                        <span className="text-sm text-slate-600">{opt.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Year */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Year</label>
                            <select
                                className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-lg focus:outline-none focus:border-primary-500"
                                value={tempFilters.year || ''}
                                onChange={(e) => handleChange('year', e.target.value)}
                            >
                                <option value="">All Years</option>
                                {years.map((yr, idx) => (
                                    <option key={idx} value={yr}>{yr}</option>
                                ))}
                            </select>
                        </div>

                        {/* Semester */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Semester</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['1', '2', '3', '4', '5', '6'].map(sem => (
                                    <label key={sem} className="flex items-center justify-center gap-2 cursor-pointer border border-slate-200 rounded-lg p-2 hover:bg-slate-50 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-700">
                                        <input
                                            type="radio"
                                            name="sem"
                                            value={sem}
                                            checked={tempFilters.sem === sem}
                                            onChange={() => handleChange('sem', sem)}
                                            className="hidden"
                                        />
                                        <span className="text-sm font-medium">{sem}</span>
                                    </label>
                                ))}
                                <label className="col-span-3 flex items-center justify-center gap-2 cursor-pointer border border-slate-200 rounded-lg p-2 hover:bg-slate-50 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-700">
                                    <input
                                        type="radio"
                                        name="sem"
                                        value=""
                                        checked={!tempFilters.sem}
                                        onChange={() => handleChange('sem', '')}
                                        className="hidden"
                                    />
                                    <span className="text-sm font-medium">All Semesters</span>
                                </label>
                            </div>
                        </div>

                        {/* Course */}
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Course</label>
                            <select
                                className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-lg focus:outline-none focus:border-primary-500"
                                value={tempFilters.course || ''}
                                onChange={(e) => handleChange('course', e.target.value)}
                            >
                                <option value="">All Courses</option>
                                {loading ? (
                                    <option disabled>Loading courses...</option>
                                ) : courses.length > 0 ? (
                                    courses.map((c, idx) => (
                                        <option key={idx} value={c}>{c}</option>
                                    ))
                                ) : (
                                    <option value="" disabled>No courses found</option>
                                )}
                            </select>
                        </div>


                    </div>
                    <div className="p-5 border-t border-slate-100 bg-slate-50/50">
                        <button
                            onClick={handleApply}
                            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors shadow-sm"
                        >
                            Apply Filters
                        </button>
                        <button
                            onClick={handleReset}
                            className="w-full py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg font-medium transition-colors mt-3"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </aside>
        </>
    )
}
