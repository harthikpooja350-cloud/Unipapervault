import React, { useEffect, useState, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import axios from 'axios';
import { API_BASE } from '../config';
import CommentsSection from './CommentsSection';

// Set up worker
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

// Intelligent Markdown Parser Component for AI Responses
function AiMarkdownRenderer({ text, onSelectQuestion }) {
    if (!text) return null;

    const lines = text.split('\n');
    let inCodeBlock = false;
    let codeBuffer = [];
    const elements = [];

    lines.forEach((line, index) => {
        const trimmed = line.trim();

        if (trimmed.startsWith('```')) {
            if (inCodeBlock) {
                elements.push(
                    <pre key={`code-${index}`} className="bg-slate-900 text-emerald-400 p-3 rounded-xl text-xs overflow-x-auto my-2 font-mono leading-relaxed border border-slate-800">
                        {codeBuffer.join('\n')}
                    </pre>
                );
                codeBuffer = [];
                inCodeBlock = false;
            } else {
                inCodeBlock = true;
            }
            return;
        }

        if (inCodeBlock) {
            codeBuffer.push(line);
            return;
        }

        if (!trimmed) {
            elements.push(<div key={`sp-${index}`} className="h-1.5" />);
            return;
        }

        // Header 3 or 4
        if (trimmed.startsWith('###')) {
            const headingText = trimmed.replace(/^###\s*/, '');
            elements.push(
                <h4 key={`h3-${index}`} className="text-sm font-bold text-slate-900 mt-4 mb-2 flex items-center gap-2 bg-slate-100/90 px-3 py-1.5 rounded-lg border border-slate-200">
                    {headingText}
                </h4>
            );
            return;
        }

        if (trimmed.startsWith('##') || trimmed.startsWith('#')) {
            const headingText = trimmed.replace(/^#+\s*/, '');
            elements.push(
                <h3 key={`h2-${index}`} className="text-base font-bold text-slate-900 mt-4 mb-2 pb-1 border-b border-slate-200">
                    {headingText}
                </h3>
            );
            return;
        }

        // Helper to render bold & italics
        const parseInline = (str) => {
            const parts = str.split(/(\*\*.*?\*\*|\*.*?\*)/g);
            return parts.map((part, pIdx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={pIdx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('*') && part.endsWith('*')) {
                    return <em key={pIdx} className="text-slate-600 italic">{part.slice(1, -1)}</em>;
                }
                return part;
            });
        };

        // Bullet list item
        const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('* ');
        const isNumbered = /^\d+\.\s/.test(trimmed);

        if (isBullet || isNumbered) {
            const content = isBullet ? trimmed.replace(/^[•\-\*]\s*/, '') : trimmed.replace(/^\d+\.\s*/, '');
            const numberMatch = isNumbered ? trimmed.match(/^(\d+)\.\s*/) : null;

            // Check if this bullet looks like a question candidates can solve
            const canSolve = onSelectQuestion && (
                content.includes('Marks') ||
                content.includes('?') ||
                content.includes('Explain') ||
                content.includes('Discuss') ||
                content.includes('Differentiate') ||
                content.includes('Derive') ||
                content.includes('Architecture')
            );

            elements.push(
                <div key={`li-${index}`} className="flex items-start justify-between gap-2.5 my-1.5 p-2 rounded-lg hover:bg-slate-50 transition-colors group">
                    <div className="flex items-start gap-2 flex-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <span className="font-bold text-primary-600 shrink-0 mt-0.5">
                            {isNumbered ? `${numberMatch[1]}.` : '•'}
                        </span>
                        <div className="flex-1">{parseInline(content)}</div>
                    </div>
                    {canSolve && (
                        <button
                            type="button"
                            onClick={() => onSelectQuestion(content.replace(/\s*\([^)]*Marks[^)]*\)/gi, '').trim())}
                            className="shrink-0 opacity-80 group-hover:opacity-100 text-[11px] font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition-all shadow-2xs"
                            title="Generate AI model answer for this question"
                        >
                            <i className="ri-sparkling-fill text-amber-500"></i>
                            <span>Solve</span>
                        </button>
                    )}
                </div>
            );
            return;
        }

        // Standard paragraph
        elements.push(
            <p key={`p-${index}`} className="text-xs sm:text-sm text-slate-700 leading-relaxed my-1">
                {parseInline(trimmed)}
            </p>
        );
    });

    if (inCodeBlock && codeBuffer.length > 0) {
        elements.push(
            <pre key="code-end" className="bg-slate-900 text-emerald-400 p-3 rounded-xl text-xs overflow-x-auto my-2 font-mono leading-relaxed border border-slate-800">
                {codeBuffer.join('\n')}
            </pre>
        );
    }

    return <div className="space-y-1">{elements}</div>;
}

export default function PreviewModal({ paper, onClose, onDownload, user, onLoginRequired, onUpvote }) {
    const [numPages, setNumPages] = useState(null);
    const [containerWidth, setContainerWidth] = useState(null);
    const containerRef = useRef(null);

    // AI Study Assistant states
    const [activeTab, setActiveTab] = useState('pdf'); // 'pdf' | 'ai'
    const [insights, setInsights] = useState(null);
    const [loadingInsights, setLoadingInsights] = useState(false);
    const [insightsError, setInsightsError] = useState(null);
    const [questionInput, setQuestionInput] = useState('');
    const [solvedAnswer, setSolvedAnswer] = useState(null);
    const [loadingSolver, setLoadingSolver] = useState(false);
    const [solverError, setSolverError] = useState(null);
    const [copied, setCopied] = useState(false);

    const upvotesCount = paper?.upvoteCount !== undefined ? paper.upvoteCount : (Array.isArray(paper?.upvotes) ? paper.upvotes.length : 0);
    const hasUpvoted = user && Array.isArray(paper?.upvotes) && paper.upvotes.includes(user.email?.toLowerCase());

    useEffect(() => {
        if (paper) {
            document.body.style.overflow = 'hidden';
            // Reset AI state when new paper is viewed
            setActiveTab('pdf');
            setInsights(null);
            setSolvedAnswer(null);
            setQuestionInput('');
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [paper]);

    useEffect(() => {
        function updateWidth() {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        }

        // Initial measurement
        updateWidth();

        // Update on resize
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, [paper, activeTab]); // Re-measure when paper opens or tab changes

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    const fetchInsights = async () => {
        if (!paper) return;
        setLoadingInsights(true);
        setInsightsError(null);
        try {
            const res = await axios.post(`${API_BASE}/ai/paper-insights`, {
                paperId: paper._id || paper.id,
                subject: paper.subject,
                course: paper.course,
                code: paper.code,
                sem: paper.sem,
                scheme: paper.scheme || paper.type,
                university: paper.university,
                filename: paper.filename
            });
            if (res.data?.insights) {
                setInsights(res.data.insights);
            }
        } catch (err) {
            console.error('Failed to load insights:', err);
            setInsightsError('Could not fetch AI insights right now. Please try again.');
        } finally {
            setLoadingInsights(false);
        }
    };

    const handleSolveQuestion = async (customQ) => {
        const q = (customQ || questionInput || '').trim();
        if (!q) return;
        setLoadingSolver(true);
        setSolverError(null);
        try {
            const res = await axios.post(`${API_BASE}/ai/solve-question`, {
                paperId: paper._id || paper.id,
                question: q,
                subject: paper.subject,
                course: paper.course,
                code: paper.code,
                filename: paper.filename
            });
            if (res.data?.answer) {
                setSolvedAnswer({
                    question: q,
                    answer: res.data.answer
                });
            }
        } catch (err) {
            console.error('Failed to solve question:', err);
            setSolverError('Could not solve this question. Please try again.');
        } finally {
            setLoadingSolver(false);
        }
    };

    const handleCopyAnswer = () => {
        if (!solvedAnswer?.answer) return;
        navigator.clipboard.writeText(solvedAnswer.answer);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!paper) return null;

    const pdfUrl = `http://${window.location.hostname}:5000/uploads/${paper.filename}`;

    return (
        <div className="fixed inset-0 z-[150]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-3xl">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-primary-50 text-primary-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-primary-200">
                                            {paper.materialType || 'Question Paper'}
                                        </span>
                                        <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2 py-0.5 rounded-full">
                                            {paper.code || 'CODE'}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 leading-tight">{paper.subject}</h3>
                                </div>
                                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <i className="ri-close-line text-2xl"></i>
                                </button>
                            </div>

                            {/* Contributor and P2P Details Bar */}
                            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 mb-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2 text-xs text-slate-700">
                                    <span className="font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                        🤝 {paper.isCommunity || paper.uploaderRole === 'student' ? `Shared by ${paper.uploaderName || 'Student Peer'}` : 'Official Paper'}
                                    </span>
                                    <span>• {paper.course}</span>
                                    <span>• {paper.sem}</span>
                                    <span>• {paper.university}</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onUpvote && onUpvote(paper)}
                                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all shadow-2xs ${
                                        hasUpvoted
                                            ? 'bg-rose-50 text-rose-600 border-rose-200'
                                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                >
                                    <i className={`${hasUpvoted ? 'ri-thumb-up-fill text-rose-500' : 'ri-thumb-up-line'}`}></i>
                                    <span>{upvotesCount} Found Helpful</span>
                                </button>
                            </div>

                            {paper.description && (
                                <p className="text-xs text-slate-600 italic mb-3 bg-primary-50/50 p-2 rounded-lg border border-primary-100">
                                    💡 <strong>Peer Note:</strong> "{paper.description}"
                                </p>
                            )}

                            {/* Tabs Switcher: Document Preview vs AI Study Assistant */}
                            <div className="flex items-center gap-2 border-b border-slate-200 mb-3">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('pdf')}
                                    className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                                        activeTab === 'pdf'
                                            ? 'border-primary-600 text-primary-700 bg-primary-50/30 rounded-t-lg'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <i className="ri-file-text-line text-base"></i>
                                    <span>📄 Document Preview</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab('ai');
                                        if (!insights && !loadingInsights) {
                                            fetchInsights();
                                        }
                                    }}
                                    className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                                        activeTab === 'ai'
                                            ? 'border-primary-600 text-primary-700 bg-primary-50/40 rounded-t-lg'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    <i className="ri-sparkling-fill text-amber-500 text-base"></i>
                                    <span className="flex items-center gap-1.5">
                                        <span>✨ AI Study Assistant</span>
                                        <span className="bg-gradient-to-r from-amber-500 to-primary-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider shadow-2xs">
                                            Smart
                                        </span>
                                    </span>
                                </button>
                            </div>

                            {/* Tab 1: Document / PDF Viewer */}
                            {activeTab === 'pdf' && (
                                <div
                                    className="flex justify-center bg-slate-100 rounded-xl overflow-auto h-[45vh] sm:h-[500px] items-start relative group scrollbar-thin scrollbar-thumb-slate-300"
                                    ref={containerRef}
                                >
                                    {paper.filename ? (
                                        <div className="w-full relative min-h-full flex justify-center">
                                            {paper.filename.toLowerCase().endsWith('.pdf') ? (
                                                <div className="relative z-10 py-4">
                                                    <Document
                                                        file={pdfUrl}
                                                        onLoadSuccess={onDocumentLoadSuccess}
                                                        loading={
                                                            <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                                                                <i className="ri-loader-4-line text-2xl animate-spin mb-2"></i>
                                                                <span className="text-sm">Loading PDF...</span>
                                                            </div>
                                                        }
                                                        error={
                                                            <div className="flex flex-col items-center justify-center h-40 text-red-500">
                                                                <i className="ri-error-warning-line text-2xl mb-2"></i>
                                                                <span className="text-sm">Failed to load PDF</span>
                                                            </div>
                                                        }
                                                    >
                                                        {/* Render first page only for preview */}
                                                        <Page
                                                            pageNumber={1}
                                                            width={containerWidth ? Math.min(containerWidth - 32, 600) : 300}
                                                            renderTextLayer={false}
                                                            renderAnnotationLayer={false}
                                                            className="shadow-md"
                                                        />
                                                    </Document>
                                                </div>
                                            ) : (
                                                <div className="w-full h-full flex items-start justify-center overflow-hidden">
                                                    <img
                                                        src={pdfUrl}
                                                        alt={paper.subject}
                                                        className="w-full h-full object-cover object-top"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.nextSibling.style.display = 'block';
                                                        }}
                                                    />
                                                    <div className="hidden text-center p-10 self-center">
                                                        <i className="ri-file-text-line text-4xl text-slate-400 mb-2"></i>
                                                        <p className="text-slate-600">Preview not available for this file type.</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Overlay always on top */}
                                            <div className="absolute inset-0 z-20 bg-gradient-to-t from-white/10 via-transparent to-transparent pointer-events-none sticky top-0 h-full w-full"></div>
                                            <div className="absolute bottom-4 left-0 right-0 z-30 text-center pointer-events-none px-4 sticky">
                                                <span className="bg-slate-900/90 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium shadow-lg backdrop-blur-sm inline-block">
                                                    Preview Limited - Download for Full View
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center p-10 self-center">
                                            <i className="ri-file-close-line text-4xl text-slate-300 mb-2"></i>
                                            <p className="text-slate-500">No preview available.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab 2: AI Study Assistant */}
                            {activeTab === 'ai' && (
                                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 h-[50vh] sm:h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 space-y-4">
                                    {/* AI Hero Banner */}
                                    <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-indigo-900 rounded-xl p-3.5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                                                <i className="ri-sparkling-fill text-amber-300 text-lg"></i>
                                            </div>
                                            <div>
                                                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                                                    Vaulty AI Exam Intelligence
                                                    <span className="bg-amber-400 text-slate-900 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                                        {paper.code || 'Academic'}
                                                    </span>
                                                </h4>
                                                <p className="text-[11px] text-primary-100">
                                                    Core 10-mark questions, key definitions & university model answers.
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={fetchInsights}
                                            disabled={loadingInsights}
                                            className="shrink-0 flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-white/20 transition-all backdrop-blur-sm"
                                        >
                                            <i className={`ri-refresh-line ${loadingInsights ? 'animate-spin' : ''}`}></i>
                                            <span>{loadingInsights ? 'Analyzing...' : 'Refresh Insights'}</span>
                                        </button>
                                    </div>

                                    {/* Interactive Solve Question Bar */}
                                    <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                                                <i className="ri-question-answer-line text-primary-600"></i>
                                                <span>Solve / Explain Any Exam Question</span>
                                            </h5>
                                            <span className="text-[10px] text-slate-400 font-medium">University Model Answers</span>
                                        </div>

                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <input
                                                    type="text"
                                                    value={questionInput}
                                                    onChange={(e) => setQuestionInput(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSolveQuestion()}
                                                    placeholder="Type or paste any question (e.g. 'Explain 2-Phase Locking with diagram')..."
                                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                                />
                                                {questionInput && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuestionInput('')}
                                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                                                    >
                                                        <i className="ri-close-circle-fill"></i>
                                                    </button>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleSolveQuestion()}
                                                disabled={loadingSolver || !questionInput.trim()}
                                                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-sm shrink-0 ${
                                                    loadingSolver || !questionInput.trim()
                                                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                        : 'bg-primary-600 hover:bg-primary-700 text-white active:scale-95'
                                                }`}
                                            >
                                                <i className={`${loadingSolver ? 'ri-loader-4-line animate-spin' : 'ri-sparkling-fill text-amber-300'}`}></i>
                                                <span>{loadingSolver ? 'Solving...' : 'Solve with AI'}</span>
                                            </button>
                                        </div>

                                        {/* Quick Prompt Chips */}
                                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                            <span className="text-[10px] text-slate-400 font-medium mr-1">Quick Prompts:</span>
                                            {[
                                                'Explain top 10-mark question with diagram',
                                                'Tabular comparison & differences',
                                                'Step-by-step mathematical derivation',
                                                'Important definitions & formulas'
                                            ].map((chip, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => {
                                                        setQuestionInput(chip);
                                                        handleSolveQuestion(chip);
                                                    }}
                                                    className="text-[11px] bg-slate-100 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200 transition-colors"
                                                >
                                                    {chip}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Solver Loading State */}
                                        {loadingSolver && (
                                            <div className="mt-3 p-3.5 rounded-xl bg-primary-50/60 border border-primary-100 flex items-center justify-center gap-2 text-primary-700 text-xs sm:text-sm">
                                                <i className="ri-loader-4-line text-lg animate-spin"></i>
                                                <span className="font-medium">Vaulty AI is preparing a structured university-grade model answer...</span>
                                            </div>
                                        )}

                                        {/* Solver Error State */}
                                        {solverError && (
                                            <div className="mt-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                                                <i className="ri-error-warning-line text-base"></i>
                                                <span>{solverError}</span>
                                            </div>
                                        )}

                                        {/* Solved Model Answer Display Card */}
                                        {solvedAnswer && !loadingSolver && (
                                            <div className="mt-3 rounded-xl border border-primary-200 bg-primary-50/20 overflow-hidden shadow-2xs">
                                                <div className="bg-primary-100/70 px-3 py-2 flex items-center justify-between border-b border-primary-200">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-primary-900 truncate">
                                                        <i className="ri-award-line text-primary-600"></i>
                                                        <span className="truncate">Model Answer: "{solvedAnswer.question}"</span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={handleCopyAnswer}
                                                        className="shrink-0 flex items-center gap-1 text-[11px] font-semibold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md transition-all shadow-2xs"
                                                    >
                                                        <i className={`${copied ? 'ri-check-line text-emerald-600' : 'ri-file-copy-line'}`}></i>
                                                        <span>{copied ? 'Copied!' : 'Copy'}</span>
                                                    </button>
                                                </div>

                                                <div className="p-3.5 bg-white">
                                                    <AiMarkdownRenderer text={solvedAnswer.answer} />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* High-Yield Questions & Insights Section */}
                                    <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs">
                                        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100">
                                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                                                <i className="ri-focus-3-line text-amber-500"></i>
                                                <span>High-Yield Questions & Exam Strategy</span>
                                            </h5>
                                            <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                                                🎯 10-Mark Yield
                                            </span>
                                        </div>

                                        {loadingInsights && !insights && (
                                            <div className="py-10 flex flex-col items-center justify-center text-center space-y-2.5">
                                                <div className="relative">
                                                    <div className="w-10 h-10 rounded-full border-3 border-primary-200 border-t-primary-600 animate-spin"></div>
                                                    <i className="ri-sparkling-fill text-amber-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm"></i>
                                                </div>
                                                <div>
                                                    <h6 className="text-xs sm:text-sm font-bold text-slate-800">Analyzing Syllabus & Question Patterns</h6>
                                                    <p className="text-[11px] text-slate-500 mt-0.5 max-w-sm">
                                                        Extracting core 10-mark questions, recurring definitions, and university marking criteria...
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {insightsError && (
                                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <i className="ri-error-warning-line text-base"></i>
                                                    <span>{insightsError}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={fetchInsights}
                                                    className="font-bold underline text-red-800 hover:text-red-900"
                                                >
                                                    Retry
                                                </button>
                                            </div>
                                        )}

                                        {insights && (
                                            <AiMarkdownRenderer
                                                text={insights}
                                                onSelectQuestion={(q) => {
                                                    setQuestionInput(q);
                                                    handleSolveQuestion(q);
                                                }}
                                            />
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Comments Section */}
                        <CommentsSection
                            paperId={paper._id || paper.id}
                            user={user}
                            onLoginRequired={onLoginRequired}
                        />

                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button type="button" className="inline-flex w-full justify-center rounded-xl bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 sm:ml-3 sm:w-auto" onClick={onClose}>Close</button>
                            <button type="button" className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto" onClick={onDownload}>Download Now</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
