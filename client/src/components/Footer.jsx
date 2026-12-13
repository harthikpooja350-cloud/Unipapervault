import React from 'react';

export default function Footer({ onAboutClick, onContactClick, onFAQClick }) {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-2 mb-4 text-white">
                            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg">
                                <i className="ri-book-open-line text-lg"></i>
                            </div>
                            <span className="font-bold text-xl tracking-tight">UniPaper<span className="text-primary-500">Vault</span></span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Your one-stop archive for university question papers. Study smarter, not harder.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            <li><button onClick={onAboutClick} className="hover:text-primary-500 transition-colors text-left">About Us</button></li>
                            <li><button onClick={onContactClick} className="hover:text-primary-500 transition-colors text-left">Contact Support</button></li>
                            <li><button onClick={onFAQClick} className="hover:text-primary-500 transition-colors text-left">Frequently Asked Questions</button></li>
                            <li><a href="#" className="hover:text-primary-500 transition-colors">Privacy Policy</a></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Contact</h4>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-2">
                                <i className="ri-mail-line text-primary-500"></i>
                                <a href="mailto:support@unipapervault.com" className="hover:text-white transition-colors">support@unipapervault.com</a>
                            </li>
                            <li className="flex items-center gap-2">
                                <i className="ri-map-pin-line text-primary-500"></i>
                                <span>Bangalore, India</span>
                            </li>
                        </ul>
                    </div>

                    {/* Socials */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Follow Us</h4>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 hover:text-white transition-all duration-300">
                                <i className="ri-instagram-line text-xl"></i>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300">
                                <i className="ri-linkedin-fill text-xl"></i>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-all duration-300">
                                <i className="ri-twitter-x-line text-xl"></i>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300">
                                <i className="ri-youtube-fill text-xl"></i>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
                    <p>© {currentYear} UniPaper Vault. All rights reserved.</p>
                    <p>Designed with ❤️ for Students by Student</p>
                </div>
            </div>
        </footer>
    );
}
