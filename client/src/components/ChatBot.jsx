import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

const QUICK_CHIPS = [
    { label: '📚 BCA Papers', prompt: 'Show BCA papers' },
    { label: '📥 How to download?', prompt: 'How can I download question papers?' },
    { label: '💡 Exam tips', prompt: 'Give me exam preparation tips' },
    { label: '🔄 NEP vs SEP', prompt: 'What is NEP and SEP scheme?' },
    { label: '🏫 Universities', prompt: 'Which universities are supported?' }
];

// Helper to format simple markdown (**bold**, bullet points, newlines)
function FormattedMessage({ text, isUser }) {
    if (!text) return null;

    const lines = text.split('\n');
    return (
        <div className="space-y-1.5 leading-relaxed text-[13.5px]">
            {lines.map((line, idx) => {
                if (!line.trim()) {
                    return <div key={idx} className="h-1" />;
                }

                // Parse **bold** and *italic* tokens
                const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
                const renderedParts = parts.map((part, pIdx) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                            <strong key={pIdx} className={isUser ? 'font-bold text-white' : 'font-bold text-slate-900'}>
                                {part.slice(2, -2)}
                            </strong>
                        );
                    }
                    if (part.startsWith('*') && part.endsWith('*')) {
                        return <em key={pIdx} className="italic">{part.slice(1, -1)}</em>;
                    }
                    return part;
                });

                if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                    return (
                        <div key={idx} className="flex items-start gap-2 ml-1">
                            <span className={isUser ? 'text-white font-bold' : 'text-primary-500 font-bold'}>•</span>
                            <span className="flex-1">{renderedParts}</span>
                        </div>
                    );
                }

                return <p key={idx}>{renderedParts}</p>;
            })}
        </div>
    );
}

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'bot',
            text: "Hello! 👋 I'm your **UniPaper Vault Assistant**.\n\nAsk me about past question papers, exam tips, supported courses, or download instructions!",
            papers: []
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen, isLoading]);

    const handleSend = async (messageText) => {
        const textToSend = (typeof messageText === 'string' ? messageText : input).trim();
        if (!textToSend || isLoading) return;

        const userMsg = { role: 'user', text: textToSend, papers: [] };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_BASE}/chat`, {
                message: textToSend
            });

            const botReply = response.data?.reply || "I'm here to help! Could you please specify your course or question?";
            const matchedPapers = Array.isArray(response.data?.papers) ? response.data.papers : [];

            setMessages(prev => [
                ...prev,
                {
                    role: 'bot',
                    text: botReply,
                    papers: matchedPapers
                }
            ]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [
                ...prev,
                {
                    role: 'bot',
                    text: "I couldn't reach the server right now. Please ensure the backend is running and try again.",
                    papers: []
                }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePaperDownload = (paper) => {
        if (paper.filename) {
            const fileUrl = `http://${window.location.hostname}:5000/uploads/${paper.filename}`;
            window.open(fileUrl, '_blank');
        } else {
            const element = document.createElement('a');
            const fileContent = `UniPaper Vault\n------------------\nSubject: ${paper.subject}\nCourse: ${Array.isArray(paper.course) ? paper.course.join(', ') : paper.course}\nCode: ${paper.code || 'N/A'}\nSemester: ${paper.sem || 'N/A'}\nYear: ${paper.year || 'N/A'}\nUniversity: ${paper.university || 'N/A'}`;
            const blob = new Blob([fileContent], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            element.href = url;
            element.download = `${(paper.subject || 'paper').replace(/\s+/g, '_')}_Paper.txt`;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
        }
    };

    const handleClearChat = () => {
        setMessages([
            {
                role: 'bot',
                text: "Chat cleared! How can I help you with your studies or question papers?",
                papers: []
            }
        ]);
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999] font-sans">
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle UniPaper Vault Assistant"
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 shadow-2xl group ${
                    isOpen ? 'bg-slate-900 rotate-90 text-white' : 'bg-primary-600 hover:bg-primary-700 hover:scale-105 active:scale-95 text-white'
                }`}
            >
                {isOpen ? (
                    <i className="ri-close-line text-2xl"></i>
                ) : (
                    <div className="relative">
                        <i className="ri-chat-smile-3-line text-2xl"></i>
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400"></span>
                        </span>
                    </div>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="absolute bottom-16 right-0 w-[calc(100vw-2rem)] sm:w-[410px] max-w-[420px] h-[610px] max-h-[calc(100vh-110px)] bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.2)] flex flex-col border border-slate-200/80 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
                    {/* Header */}
                    <div className="p-4 sm:p-5 bg-gradient-to-r from-primary-600 via-primary-700 to-indigo-700 text-white flex items-center justify-between shadow-md">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner border border-white/20">
                                <i className="ri-robot-3-line text-2xl text-white"></i>
                            </div>
                            <div>
                                <h3 className="font-bold text-base sm:text-lg leading-tight flex items-center gap-1.5">
                                    Vault Assistant
                                </h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                                    <span className="text-xs font-medium text-white/90">Native Academic Assistant</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleClearChat}
                                title="Clear conversation"
                                className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/80 hover:text-white"
                            >
                                <i className="ri-delete-bin-line text-lg"></i>
                            </button>
                            <button 
                                onClick={() => setIsOpen(false)}
                                title="Close chat"
                                className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/80 hover:text-white"
                            >
                                <i className="ri-close-line text-xl"></i>
                            </button>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div 
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/80"
                    >
                        {messages.map((msg, i) => (
                            <div 
                                key={i} 
                                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div className={`max-w-[88%] p-3.5 sm:p-4 rounded-2xl text-slate-800 relative shadow-sm ${
                                    msg.role === 'user' 
                                        ? 'bg-primary-600 text-white rounded-tr-none' 
                                        : 'bg-white border border-slate-200/70 rounded-tl-none'
                                }`}>
                                    <FormattedMessage text={msg.text} isUser={msg.role === 'user'} />
                                    
                                    {/* Render Matched Papers Cards if any */}
                                    {msg.papers && msg.papers.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                                <i className="ri-file-list-3-line text-primary-500"></i> Matched Papers:
                                            </p>
                                            <div className="space-y-2">
                                                {msg.papers.map((p, pIndex) => (
                                                    <div 
                                                        key={pIndex} 
                                                        className="bg-slate-50 hover:bg-slate-100/90 border border-slate-200 rounded-xl p-2.5 transition-colors flex items-center justify-between gap-2"
                                                    >
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-bold text-slate-800 truncate" title={p.subject}>
                                                                {p.subject}
                                                            </p>
                                                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                                                                <span className="bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-medium">
                                                                    {p.code || 'Paper'}
                                                                </span>
                                                                <span>{Array.isArray(p.course) ? p.course.join(', ') : p.course}</span>
                                                                {p.sem && <span>• {p.sem}</span>}
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handlePaperDownload(p)}
                                                            className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm transition-transform active:scale-95 shrink-0"
                                                            title="Download paper"
                                                        >
                                                            <i className="ri-download-line"></i> Get
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <span className="text-[10px] text-slate-400 mt-1 px-1">
                                    {msg.role === 'user' ? 'You' : 'Vault Assistant'}
                                </span>
                            </div>
                        ))}
                        
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3.5 rounded-2xl rounded-tl-none border border-slate-200/70 shadow-sm flex items-center gap-2">
                                    <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-duration:800ms]"></div>
                                    <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-duration:800ms] [animation-delay:200ms]"></div>
                                    <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-duration:800ms] [animation-delay:400ms]"></div>
                                    <span className="text-xs text-slate-400 ml-1">Searching vault...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Suggestion Chips */}
                    <div className="px-4 py-2 bg-slate-100/90 border-t border-slate-200/80 overflow-x-auto scrollbar-none flex gap-1.5">
                        {QUICK_CHIPS.map((chip, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(chip.prompt)}
                                disabled={isLoading}
                                className="whitespace-nowrap bg-white hover:bg-primary-50 hover:text-primary-700 text-slate-700 border border-slate-200 hover:border-primary-300 text-xs font-medium px-2.5 py-1 rounded-full transition-all shadow-2xs active:scale-95 disabled:opacity-50"
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div className="p-3.5 sm:p-4 bg-white border-t border-slate-100">
                        <div className="flex items-center gap-2 bg-slate-100 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all border border-transparent focus-within:border-primary-500/30">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about papers, tips, schemes..."
                                className="flex-1 bg-transparent border-none focus:outline-none text-sm px-2 text-slate-800 placeholder:text-slate-400"
                            />
                            <button
                                onClick={() => handleSend()}
                                disabled={isLoading || !input.trim()}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                                    input.trim() 
                                        ? 'bg-primary-600 text-white shadow-md active:scale-90 scale-100' 
                                        : 'text-slate-400 bg-slate-200 cursor-not-allowed'
                                }`}
                                aria-label="Send message"
                            >
                                <i className="ri-send-plane-fill text-base"></i>
                            </button>
                        </div>
                        <p className="text-center text-[10px] text-slate-400 mt-2 font-medium">
                            UniPaper Vault Academic Assistant • Always Available
                        </p>
                    </div>
                </div>
            )}
            
            {/* Simple Animations Layer */}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slide-in-bottom {
                    from { transform: translateY(16px); }
                    to { transform: translateY(0); }
                }
                .animate-in {
                    animation: fade-in 0.25s ease-out, slide-in-bottom 0.25s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .scrollbar-none::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-none {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />
        </div>
    );
};

export default ChatBot;
