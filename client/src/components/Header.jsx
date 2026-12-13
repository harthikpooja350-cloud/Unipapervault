import React, { useState } from 'react';

export default function Header(props) {
    const { onMenuClick, onUploadClick, onLoginClick, user, onLogout, onAboutClick, onContactClick } = props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleShare = async () => {
        const shareData = {
            title: 'UniPaperVault',
            text: 'Check out UniPaperVault - A great place for university papers!',
            url: window.location.href,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error) {
                console.log('Error sharing:', error);
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
            } catch (err) {
                console.error('Failed to copy:', err);
            }
        }
    };

    return (
        <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 transition-all duration-300">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onMenuClick} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                        <i className="ri-filter-3-line text-xl"></i>
                    </button>
                    <a href="#" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-105">
                            <i className="ri-book-open-line text-lg"></i>
                        </div>
                        <span className="font-bold text-xl tracking-tight text-slate-800">UniPaper<span className="text-primary-600">Vault</span></span>
                    </a>
                </div>

                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                    <i className={isMenuOpen ? "ri-close-line text-xl" : "ri-menu-line text-xl"}></i>
                </button>

                <nav className="hidden lg:flex items-center gap-8">
                    {/* Hide extra links for Admin */}
                    {(!user || user.role !== 'admin') && (
                        <>
                            <button onClick={handleShare} className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors flex items-center gap-1">
                                <i className="ri-share-line"></i>
                                Share
                            </button>
                            <button onClick={onAboutClick} className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors">About</button>
                            <button onClick={onContactClick} className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors">Contact</button>

                        </>
                    )}
                    <div className="flex items-center gap-3">
                        {/* P2P Share Material Button for Students and Admins */}
                        <button
                            onClick={() => {
                                if (user) onUploadClick();
                                else onLoginClick();
                            }}
                            className="text-xs sm:text-sm font-semibold text-primary-600 hover:text-white bg-primary-50 hover:bg-primary-600 px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 border border-primary-200/80 shadow-2xs hover:shadow-md"
                            title="Share question papers, lecture notes, or solved answers with peers"
                        >
                            <i className="ri-share-forward-box-line text-base"></i>
                            <span>{user && user.role === 'admin' ? 'Upload Paper' : '🤝 Share Notes / Paper'}</span>
                        </button>

                        {user ? (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-slate-700">Hi, {user.name}</span>
                                <button
                                    onClick={onLogout}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={onLoginClick}
                                className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors shadow-md shadow-primary-500/20"
                            >
                                Login
                            </button>
                        )}
                    </div>
                </nav>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="lg:hidden bg-white border-t border-slate-100 shadow-xl absolute w-full left-0 top-16 animate-fade-in-down">
                    <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
                        <button onClick={() => { handleShare(); setIsMenuOpen(false); }} className="text-left py-2 text-slate-600 font-medium hover:text-primary-600 border-b border-slate-50 flex items-center gap-2">
                            <i className="ri-share-line"></i> Share App
                        </button>
                        <button onClick={() => { onAboutClick(); setIsMenuOpen(false); }} className="text-left py-2 text-slate-600 font-medium hover:text-primary-600 border-b border-slate-50">About</button>
                        <button onClick={() => { onContactClick(); setIsMenuOpen(false); }} className="text-left py-2 text-slate-600 font-medium hover:text-primary-600 border-b border-slate-50">Contact</button>

                        <button
                            onClick={() => {
                                setIsMenuOpen(false);
                                if (user) onUploadClick();
                                else onLoginClick();
                            }}
                            className="text-left py-2.5 text-primary-600 font-semibold border-b border-slate-50 flex items-center gap-2"
                        >
                            <i className="ri-share-forward-box-line text-lg"></i>
                            {user && user.role === 'admin' ? 'Upload Paper' : '🤝 Share Notes / Paper with Peers'}
                        </button>

                        {user ? (
                            <div className="flex flex-col gap-3 pt-2">
                                <span className="text-slate-500 text-sm">Signed in as <span className="font-semibold text-slate-800">{user.name}</span></span>
                                <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="w-full py-2.5 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200">
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => { onLoginClick(); setIsMenuOpen(false); }} className="w-full py-3 bg-primary-600 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20">
                                Login to Account
                            </button>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}
