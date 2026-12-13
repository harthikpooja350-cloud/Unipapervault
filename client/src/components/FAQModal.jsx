import React, { useState, useEffect } from 'react';

export default function FAQModal({ isOpen, onClose }) {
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

    const faqs = [
        {
            question: "How do I download papers?",
            answer: "Simply search for the subject or university you need, click on the paper card to preview it, and then click the 'Download PDF' button."
        },
        {
            question: "Is this service free?",
            answer: "Yes! UniPaper Vault is completely free for students. Our mission is to make educational resources accessible to everyone."
        },
        {
            question: "How can I upload my own papers?",
            answer: "If you have papers to share, you can log in as a contributor/admin. Once logged in, click the 'Upload' button in the header."
        },
        {
            question: "Can I upload multiple files at once?",
            answer: "Yes! In the Upload menu, switch the mode to 'Entire Folder' to upload a whole directory of papers simultaneously."
        },
        {
            question: "What if I can't find my university?",
            answer: "We are constantly expanding our database. You can use the 'Contact Us' form to request your university or specific subjects."
        }
    ];

    return (
        <div className="fixed inset-0 z-[100]" aria-labelledby="modal-title-faq" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center">
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all w-full max-w-2xl">
                        <div className="bg-white px-6 py-8">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
                                        <i className="ri-question-answer-line text-2xl"></i>
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900">
                                        Frequently Asked Questions
                                    </h3>
                                </div>
                                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <i className="ri-close-line text-2xl"></i>
                                </button>
                            </div>

                            <div className="space-y-4">
                                {faqs.map((faq, index) => (
                                    <div key={index} className="border border-slate-200 rounded-lg overflow-hidden hover:border-primary-200 transition-all">
                                        <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-800 border-b border-slate-100">
                                            {faq.question}
                                        </div>
                                        <div className="bg-white px-4 py-3 text-slate-600 text-sm leading-relaxed">
                                            {faq.answer}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
