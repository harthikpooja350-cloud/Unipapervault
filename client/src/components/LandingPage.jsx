import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SEO from './SEO';
import PaperCard from './PaperCard';
import { API_BASE } from '../config';

export default function LandingPage() {
    const navigate = useNavigate();
    const [popularPapers, setPopularPapers] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE}/papers/most-downloaded?limit=3`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setPopularPapers(data);
                }
            })
            .catch(err => console.error("Error fetching popular papers:", err));
    }, []);

    const handleDownload = (paper) => {
        // Redirect to app page instead of downloading directly
        navigate('/app');
    };

    const handlePreview = (paper) => {
        // Redirect to app view since we don't have the preview modal here easily
        navigate('/app');
    };

    const posts = [
        {
            title: "5 Hacks to Ace Your Engineering Exams",
            desc: "Struggling with syllabus? Here are the top 5 proven strategies to study smarter, not harder.",
            date: "Dec 30, 2025",
            tag: "Study Tips"
        },
        {
            title: "Understanding the New NEP Syllabus",
            desc: "Confused about the new credits system? We break it down for you in simple terms.",
            date: "Dec 28, 2025",
            tag: "Academic News"
        },
        {
            title: "Top 10 Resources for Coding Interviews",
            desc: "Get placed in top product companies with these handpicked coding resources.",
            date: "Dec 25, 2025",
            tag: "Career"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-cyan-500 selection:text-white">
            <SEO
                title="UniPaper Vault | Best Resource for BCU, BNU & VTU Question Papers"
                description="Download previous year question papers for Bengaluru City University (BCU), Bengaluru North University (BNU), and VTU. Completely free access for engineering students."
            />
            {/* Navbar */}
            <nav className="fixed w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/10">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center">
                            <i className="ri-stack-fill text-white"></i>
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                            UniPaper Vault
                        </span>
                    </div>
                    <button
                        onClick={() => navigate('/app')}
                        className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all hover:scale-105 text-sm font-medium"
                    >
                        Access Vault <i className="ri-arrow-right-line ml-1"></i>
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative pt-24 pb-16 lg:pt-32 lg:pb-20 overflow-hidden">
                <div className="absolute top-0 left-1/4 w-64 h-64 lg:w-96 lg:h-96 bg-cyan-500/20 rounded-full blur-[80px] lg:blur-[128px] pointer-events-none"></div>
                <div className="absolute bottom-0 right-1/4 w-64 h-64 lg:w-96 lg:h-96 bg-blue-600/20 rounded-full blur-[80px] lg:blur-[128px] pointer-events-none"></div>

                <div className="container mx-auto px-6 relative z-10 text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold tracking-wide uppercase mb-6 animate-fade-in-up">
                        The Future of Learning
                    </span>
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-slate-500 drop-shadow-sm">
                        Unlock Your <br className="hidden sm:block" /> Academic Potential
                    </h1>
                    <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Access thousands of previous year question papers, study notes, and exclusive resources designed to help you excel.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => navigate('/app')}
                            className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-lg shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105 transition-all"
                        >
                            Get Started <i className="ri-rocket-line ml-2"></i>
                        </button>
                    </div>
                </div>
            </header>

            {/* Most Popular Section */}
            {popularPapers.length > 0 && (
                <section className="py-20 bg-slate-900 border-t border-white/5">
                    <div className="container mx-auto px-6">
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-3xl font-bold text-white mb-2">Most Popular Resources</h2>
                                <p className="text-slate-400">Top downloaded papers by students this week.</p>
                            </div>
                            <button
                                onClick={() => navigate('/app')}
                                className="text-cyan-400 hover:text-cyan-300 hidden md:inline-flex items-center gap-1 transition-colors"
                            >
                                View all papers <i className="ri-arrow-right-line"></i>
                            </button>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {popularPapers.map((paper) => (
                                <PaperCard
                                    key={paper._id}
                                    paper={paper}
                                    onDownload={() => handleDownload(paper)}
                                    onPreview={() => handlePreview(paper)}
                                    onUpvote={() => navigate('/app')}
                                    variant="dark"
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Content Grid */}
            <section className="py-24 relative border-t border-white/5 bg-white/[0.02]">
                <div className="container mx-auto px-6">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-white mb-2">Latest Insights</h2>
                            <p className="text-slate-400">Tips, tricks, and updates for students.</p>
                        </div>
                        <a href="#" className="text-cyan-400 hover:text-cyan-300 hidden md:inline-flex items-center gap-1">
                            View all posts <i className="ri-arrow-right-line"></i>
                        </a>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {posts.map((post, idx) => (
                            <div key={idx} className="group cursor-pointer">
                                <div className="aspect-video rounded-2xl bg-slate-800 mb-4 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
                                    {/* Placeholder Graphic */}
                                    <div className={`w-full h-full bg-gradient-to-br ${idx === 0 ? 'from-purple-500/20 to-indigo-500/20' : idx === 1 ? 'from-emerald-500/20 to-teal-500/20' : 'from-orange-500/20 to-red-500/20'} group-hover:scale-105 transition-transform duration-500`}></div>

                                    <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white border border-white/10">
                                        {post.tag}
                                    </div>
                                </div>
                                <div className="text-sm text-slate-500 mb-2">{post.date}</div>
                                <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-cyan-400 transition-colors">
                                    {post.title}
                                </h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {post.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-white/10 text-center text-slate-500 text-sm">
                <p>&copy; 2025 UniPaper Vault. Designed for the Future.</p>
            </footer>
        </div>
    );
}
