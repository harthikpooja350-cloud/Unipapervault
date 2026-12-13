import React, { useState } from 'react';

export default function Hero({ onSearch }) {
    const [query, setQuery] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(query);
    }

    return (
        <div className="max-w-4xl mx-auto text-center mb-12 animate-fade-in-up">
            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
                Find Your University <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-400">Question Papers</span>
            </h1>
            <p className="text-lg text-slate-500 mb-8">Access thousands of past year papers, notes, and study resources instantly.</p>

            <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="ri-search-line text-slate-400 group-focus-within:text-primary-500 transition-colors"></i>
                </div>
                <input
                    type="text"
                    className="w-full pl-11 pr-32 py-4 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all text-slate-700 placeholder-slate-400"
                    placeholder="Search by Course, Subject Code (e.g., CS-401), or Topic..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" className="absolute right-2 top-2 bottom-2 px-6 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-sm">
                    Search
                </button>
            </form>
        </div>
    )
}
