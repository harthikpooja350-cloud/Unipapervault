import React, { useEffect } from 'react';

export default function AboutModal({ isOpen, onClose }) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100]" aria-labelledby="modal-title-about" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center">
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all w-full max-w-2xl">
                        <div className="bg-white px-6 py-8 md:px-10 md:py-12">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white shadow-lg">
                                        <i className="ri-book-open-line text-xl"></i>
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900">About UniPaper Vault</h3>
                                </div>
                                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <i className="ri-close-line text-3xl"></i>
                                </button>
                            </div>

                            <div className="space-y-6 text-slate-600 leading-relaxed">
                                <p>
                                    Welcome to <strong className="text-slate-900">UniPaper Vault</strong>, your premier destination for accessing previous year university question papers. We understand the importance of past resources in academic success, and our mission is to make them easily accessible to every student.
                                </p>

                                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                                    <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                        <i className="ri-lightbulb-line text-primary-600"></i>
                                        Why use UniPaper Vault?
                                    </h4>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-start gap-2">
                                            <i className="ri-check-line text-green-500 mt-1"></i>
                                            <span>Comprehensive collection of papers across various universities and courses.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <i className="ri-check-line text-green-500 mt-1"></i>
                                            <span>Easy-to-use search and filter options to find exactly what you need.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <i className="ri-check-line text-green-500 mt-1"></i>
                                            <span>Seamless preview and download experience.</span>
                                        </li>
                                    </ul>
                                </div>

                                <p>
                                    Whether you are preparing for semester exams or just want to practice, UniPaper Vault is here to support your academic journey.
                                </p>

                                <div className="pt-4 border-t border-slate-100 text-center text-sm text-slate-500">
                                    © {new Date().getFullYear()} UniPaper Vault. All rights reserved.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
