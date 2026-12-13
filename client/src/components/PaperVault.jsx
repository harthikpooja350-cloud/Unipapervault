import React, { useState, useEffect } from 'react';
import Header from './Header';
import Hero from './Hero';
import Filters from './Filters';
import AdminDashboard from './AdminDashboard';
import PaperCard from './PaperCard';
import UploadModal from './UploadModal';
import PreviewModal from './PreviewModal';

import LoginModal from './LoginModal';
import AboutModal from './AboutModal';
import ContactModal from './ContactModal';
import FeedbackModal from './FeedbackModal';
import StatusModal from './StatusModal';
import FAQModal from './FAQModal';
import Footer from './Footer';
import AdminPaperManager from './AdminPaperManager';
import AdminUserApproval from './AdminUserApproval';
import SEO from './SEO';
import axios from 'axios';
import { API_BASE } from '../config';

export default function PaperVault() {
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isAboutOpen, setIsAboutOpen] = useState(false);
    const [isContactOpen, setIsContactOpen] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const [notification, setNotification] = useState({ open: false, message: '', type: 'success' });
    const [isFAQOpen, setIsFAQOpen] = useState(false);
    const [isPaperManagerOpen, setIsPaperManagerOpen] = useState(false);
    const [isUserApprovalOpen, setIsUserApprovalOpen] = useState(false);
    const [previewPaper, setPreviewPaper] = useState(null);
    const [user, setUser] = useState(null); // Auth State
    const [refreshKey, setRefreshKey] = useState(0); // Trigger for non-paper updates (like filters)
    const [currentPage, setCurrentPage] = useState(1);

    // Filters State
    const [filters, setFilters] = useState({
        university: '',
        syllabus: 'All',
        sem: '',
        course: '',
        year: '',
        subject: '',
        sort: 'newest',
        search: '', // search query
        materialType: 'All',
        community: 'all' // 'all' | 'official' | 'community'
    });

    const fetchPapers = async () => {
        setLoading(true);
        try {
            const params = { ...filters };
            // Map frontend 'syllabus' to backend 'scheme' and 'type'
            if (filters.syllabus && filters.syllabus !== 'All') {
                params.scheme = filters.syllabus;
                params.type = filters.syllabus;
            }
            if (filters.sem) {
                params.sem = filters.sem;
            }
            if (filters.materialType && filters.materialType !== 'All') {
                params.materialType = filters.materialType;
            }
            if (filters.community === 'community') {
                params.community = 'true';
            } else if (filters.community === 'official') {
                params.community = 'false';
            }

            // Remove internal state keys that are not query params
            delete params.semType;
            delete params.syllabus;

            const res = await axios.get(`${API_BASE}/papers`, { params });
            setPapers(res.data);
        } catch (err) {
            console.error("Failed to fetch papers", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setCurrentPage(1);
        fetchPapers();
        // Check for saved user with error handling
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (err) {
                console.error("Failed to parse user data", err);
                localStorage.removeItem('user');
            }
        }
    }, [filters]);

    // Auto-logout functionality
    useEffect(() => {
        if (!user) return;

        let inactivityTimer;
        const TIMEOUT_DURATION = 10 * 60 * 1000; // 10 minutes

        const resetTimer = () => {
            if (inactivityTimer) clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                handleLogout();
                showNotification("Session expired due to inactivity", "error");
            }, TIMEOUT_DURATION);
        };

        // Initial start
        resetTimer();

        // Event listeners for user activity
        const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
        events.forEach(event => window.addEventListener(event, resetTimer));

        return () => {
            if (inactivityTimer) clearTimeout(inactivityTimer);
            events.forEach(event => window.removeEventListener(event, resetTimer));
        };
    }, [user]); // Re-run when user logs in/out

    const showNotification = (message, type = 'success') => {
        setNotification({ open: true, message, type });
    };

    const handleDownload = async (paper) => {
        if (!user) {
            showNotification("Please login to download papers", 'error');
            setIsLoginOpen(true);
            return;
        }

        try {
            await axios.post(`${API_BASE}/papers/${paper._id}/download`, { email: user?.email });

            // Check if real file exists
            if (paper.filename) {
                // Construct server URL (removing '/api' from base if present, or just using port 5000)
                const fileUrl = `http://${window.location.hostname}:5000/uploads/${paper.filename}`;

                const element = document.createElement('a');
                element.href = fileUrl;
                element.target = '_blank'; // Open in new tab if download is blocked
                element.download = paper.filename; // Hint filename
                document.body.appendChild(element);
                element.click();
                document.body.removeChild(element);
            } else {
                // Fallback for legacy dummy data
                const element = document.createElement('a');
                const fileContent = `This is a dummy question paper for ${paper.subject}.\n\nCourse: ${paper.course}\nUniversity: ${paper.university}\nCode: ${paper.code}`;
                const blob = new Blob([fileContent], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                element.href = url;
                element.download = `${paper.subject.replace(/\s+/g, '_')}_Paper.txt`;
                document.body.appendChild(element);
                element.click();
                document.body.removeChild(element);
            }

            // Refresh to show updated download count
            fetchPapers();
        } catch (err) {
            console.error(err);
            showNotification("Download failed", 'error');
        }
    };

    const handleUpvote = async (paper) => {
        if (!user) {
            showNotification("Please login to upvote and support peer contributors!", 'error');
            setIsLoginOpen(true);
            return;
        }

        try {
            const paperId = paper._id || paper.id;
            const res = await axios.post(`${API_BASE}/papers/${paperId}/upvote`, { email: user.email });
            if (res.data.success) {
                const userEmail = (user.email || '').toLowerCase();
                setPapers(prev => prev.map(p => {
                    if ((p._id || p.id) === paperId) {
                        const existingUpvotes = Array.isArray(p.upvotes) ? [...p.upvotes] : [];
                        const newUpvotes = res.data.upvoted
                            ? (existingUpvotes.includes(userEmail) ? existingUpvotes : [...existingUpvotes, userEmail])
                            : existingUpvotes.filter(e => e !== userEmail);

                        return {
                            ...p,
                            upvotes: newUpvotes,
                            upvoteCount: res.data.upvoteCount
                        };
                    }
                    return p;
                }));

                if (previewPaper && (previewPaper._id || previewPaper.id) === paperId) {
                    setPreviewPaper(prev => ({
                        ...prev,
                        upvoteCount: res.data.upvoteCount,
                        upvotes: res.data.upvoted
                            ? [...(prev.upvotes || []).filter(e => e !== userEmail), userEmail]
                            : (prev.upvotes || []).filter(e => e !== userEmail)
                    }));
                }

                if (res.data.upvoted) {
                    showNotification("Thanks for your upvote! Peer contributor appreciated 👍", 'success');
                } else {
                    showNotification("Upvote removed", 'info');
                }
            }
        } catch (err) {
            console.error("Upvote failed", err);
            showNotification("Failed to update upvote", 'error');
        }
    };

    const handleLogin = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        showNotification(`Welcome back, ${userData.name}!`, 'welcome');
    };

    const handleDelete = async (paperId) => {
        try {
            await axios.delete(`${API_BASE}/papers/${paperId}`);
            // Optimistic update or refetch
            setPapers(prev => prev.filter(p => p._id !== paperId));
            setRefreshKey(prev => prev + 1);
            showNotification("Paper deleted successfully", 'success');
        } catch (err) {
            console.error("Delete failed", err);
            showNotification("Failed to delete paper", 'error');
        }
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('user');
        showNotification("Logged out successfully", 'success');
    };



    return (
        <div className="bg-slate-50 min-h-screen text-slate-900 font-sans">
                <Header
                    onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    onUploadClick={() => setIsUploadOpen(true)}
                    onLoginClick={() => setIsLoginOpen(true)}
                    onAboutClick={() => setIsAboutOpen(true)}
                    onContactClick={() => setIsContactOpen(true)}
                    user={user}
                    onLogout={handleLogout}
                />

                <SEO
                    title="UniPaper Vault | Home"
                    description="Download previous year university question papers for VTU, Anna University, and more. Free study materials for students."
                />

                <main className="pt-24 pb-12 min-h-screen">
                    <div className="container mx-auto px-4">
                        {/* Only show Hero & Search if NOT admin */}
                        {!user || user.role !== 'admin' ? (
                            <Hero
                                onSearch={(q) => setFilters(prev => ({ ...prev, search: q }))}
                            />
                        ) : <div className="mb-8"></div>}

                        <div className="flex flex-col lg:flex-row gap-8 items-start">
                            {user && user.role === 'admin' ? (
                                <AdminDashboard
                                    isOpen={isSidebarOpen}
                                    onClose={() => setIsSidebarOpen(false)}
                                    onManagePapers={() => setIsPaperManagerOpen(true)}
                                    onManageUsers={() => setIsUserApprovalOpen(true)}
                                />
                            ) : (
                                <Filters
                                    isOpen={isSidebarOpen}
                                    onClose={() => setIsSidebarOpen(false)}
                                    filters={filters}
                                    setFilters={setFilters}
                                    onApply={fetchPapers}
                                    refreshKey={refreshKey}
                                />
                            )}

                            <section className="flex-1 w-full">
                                {/* P2P Community Filter Tabs */}
                                <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 scrollbar-none">
                                    {[
                                        { id: 'all', label: '🌟 All Study Materials', icon: 'ri-apps-2-line' },
                                        { id: 'official', label: '🎓 Official Papers', icon: 'ri-government-line' },
                                        { id: 'community', label: '🤝 Student Community Uploads', icon: 'ri-group-line' }
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setFilters(prev => ({ ...prev, community: tab.id }))}
                                            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shadow-2xs ${
                                                filters.community === tab.id
                                                    ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                                                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <i className={tab.icon}></i>
                                            <span>{tab.label}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                                    <h2 className="text-xl font-bold text-slate-800">
                                        Recently Added Study Materials <span className="text-sm font-normal text-slate-500">({papers.length})</span>
                                    </h2>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-slate-500">Sort by:</span>
                                        <div className="relative">
                                            <select
                                                className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:border-primary-500"
                                                value={filters.sort}
                                                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                                            >
                                                <option value="newest">Newest First</option>
                                                <option value="oldest">Oldest First</option>
                                                <option value="popular">Most Downloads</option>
                                                <option value="helpful">👍 Most Helpful (Upvoted)</option>
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-500">
                                                <i className="ri-arrow-down-s-line"></i>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="text-center py-20 text-slate-500">Loading papers...</div>
                                ) : (() => {
                                    const itemsPerPage = 9;
                                    const totalPages = Math.ceil(papers.length / itemsPerPage);
                                    const paginatedPapers = papers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

                                    return (
                                        <>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                                {paginatedPapers.length > 0 ? paginatedPapers.map(paper => (
                                                    <PaperCard
                                                        key={paper._id || paper.id}
                                                        paper={paper}
                                                        onDownload={() => handleDownload(paper)}
                                                        onPreview={() => setPreviewPaper(paper)}
                                                        onUpvote={handleUpvote}
                                                        onDelete={() => handleDelete(paper._id || paper.id)}
                                                        user={user}
                                                    />
                                                )) : (
                                                    <div className="col-span-full text-center py-16 px-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                                                        <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                                                            <i className="ri-file-search-line text-2xl"></i>
                                                        </div>
                                                        <h3 className="text-base font-bold text-slate-800">No Papers Found</h3>
                                                        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                                                            We couldn't find any papers matching your current filters or search query.
                                                        </p>
                                                        <div className="flex flex-wrap items-center justify-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setFilters({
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
                                                                })}
                                                                className="text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
                                                            >
                                                                Reset Filters
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setIsUploadOpen(true)}
                                                                className="text-xs font-semibold px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all shadow-sm"
                                                            >
                                                                Upload Material
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Working Pagination */}
                                            {totalPages > 1 && (
                                                <div className="mt-10 flex justify-center items-center gap-2">
                                                    <button
                                                        disabled={currentPage === 1}
                                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                                        className="px-3 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium"
                                                    >
                                                        Prev
                                                    </button>
                                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                                        <button
                                                            key={page}
                                                            onClick={() => setCurrentPage(page)}
                                                            className={`w-10 h-10 flex items-center justify-center rounded-lg border text-sm font-medium transition-colors ${
                                                                currentPage === page
                                                                    ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                                                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                                            }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    ))}
                                                    <button
                                                        disabled={currentPage === totalPages}
                                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                                        className="px-3 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium"
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </section>
                        </div>
                    </div>
                </main>

                <UploadModal
                    isOpen={isUploadOpen}
                    onClose={() => setIsUploadOpen(false)}
                    onUploadSuccess={() => {
                        fetchPapers();
                        setRefreshKey(prev => prev + 1);
                    }}
                    apiBase={API_BASE}
                    onNotification={showNotification}
                    user={user}
                />



                <LoginModal
                    isOpen={isLoginOpen}
                    onClose={() => setIsLoginOpen(false)}
                    onLogin={handleLogin}
                    onNotification={showNotification}
                />

                <AboutModal
                    isOpen={isAboutOpen}
                    onClose={() => setIsAboutOpen(false)}
                />

                <ContactModal
                    isOpen={isContactOpen}
                    onClose={() => setIsContactOpen(false)}
                />

                <FAQModal
                    isOpen={isFAQOpen}
                    onClose={() => setIsFAQOpen(false)}
                />

                <Footer
                    onAboutClick={() => setIsAboutOpen(true)}
                    onContactClick={() => setIsContactOpen(true)}
                    onFAQClick={() => setIsFAQOpen(true)}
                />

                {/* Sticky Feedback Button - Hide for Admin */}
                {(!user || user.role !== 'admin') && (
                    <button
                        onClick={() => setIsFeedbackOpen(true)}
                        className="fixed right-0 top-1/2 -translate-y-1/2 bg-primary-600 text-white px-1.5 py-3 rounded-l-lg shadow-lg hover:shadow-primary-500/20 z-40 transition-transform hover:-translate-x-1 flex flex-col gap-1 items-center"
                        title="Share Feedback"
                    >
                        <i className="ri-message-2-line text-lg"></i>
                        <span className="text-[10px] font-medium tracking-wide uppercase" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>Feedback</span>
                    </button>
                )}

                <FeedbackModal
                    isOpen={isFeedbackOpen}
                    onClose={() => setIsFeedbackOpen(false)}
                />

                <StatusModal
                    isOpen={notification.open}
                    onClose={() => setNotification({ ...notification, open: false })}
                    message={notification.message}
                    type={notification.type}
                />

                <AdminPaperManager
                    isOpen={isPaperManagerOpen}
                    onClose={() => {
                        setIsPaperManagerOpen(false);
                        fetchPapers();
                    }}
                    onAddClick={() => { setIsPaperManagerOpen(false); setIsUploadOpen(true); }}
                    onNotification={showNotification}
                    onPreview={setPreviewPaper}
                />

                <AdminUserApproval
                    isOpen={isUserApprovalOpen}
                    onClose={() => setIsUserApprovalOpen(false)}
                    onNotification={showNotification}
                />

                {previewPaper && (
                    <PreviewModal
                        paper={previewPaper}
                        onClose={() => setPreviewPaper(null)}
                        onDownload={() => handleDownload(previewPaper)}
                        user={user}
                        onUpvote={handleUpvote}
                        onLoginRequired={() => {
                            setPreviewPaper(null);
                            setIsLoginOpen(true);
                        }}
                    />
                )}

            </div>
    )
}
