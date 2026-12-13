import React from 'react';

export default function PaperCard({ paper, onDownload, onPreview, onUpvote, user, onDelete, variant = 'light' }) {
    const isDark = variant === 'dark';
    const materialType = paper.materialType || paper.type || 'Question Paper';
    const upvotesCount = paper.upvoteCount !== undefined ? paper.upvoteCount : (Array.isArray(paper.upvotes) ? paper.upvotes.length : 0);
    const hasUpvoted = user && Array.isArray(paper.upvotes) && paper.upvotes.includes(user.email?.toLowerCase());

    const getMaterialBadge = (type) => {
        switch (type) {
            case 'Handwritten Notes':
                return { label: '✍️ Notes', bg: isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200' };
            case 'Solved Solutions':
                return { label: '💡 Solved', bg: isDark ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-amber-50 text-amber-700 border-amber-200' };
            case 'Formula Sheet':
                return { label: '📑 Formulas', bg: isDark ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-purple-50 text-purple-700 border-purple-200' };
            default:
                return { label: '📄 QP', bg: isDark ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200' };
        }
    };

    const badge = getMaterialBadge(materialType);

    return (
        <div className={`${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-slate-200'} rounded-2xl border p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up flex flex-col justify-between`}>
            <div>
                {/* Header Badges */}
                <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`${isDark ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-slate-100 text-slate-700 border-slate-200'} px-2 py-0.5 rounded-md text-xs font-semibold border`}>
                            {paper.code || 'PAPER'}
                        </span>
                        <span className={`${badge.bg} px-2 py-0.5 rounded-md text-xs font-semibold border`}>
                            {badge.label}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Peer Upvote Button */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onUpvote) onUpvote(paper);
                            }}
                            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border transition-all ${
                                hasUpvoted
                                    ? 'bg-rose-50 text-rose-600 border-rose-200 font-semibold'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                            title="Helpful material upvote"
                        >
                            <i className={`${hasUpvoted ? 'ri-thumb-up-fill text-rose-500' : 'ri-thumb-up-line'}`}></i>
                            <span>{upvotesCount}</span>
                        </button>

                        <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-400'} font-medium flex items-center`}>
                            <i className="ri-download-cloud-2-line mr-1"></i> {paper.downloads || 0}
                        </span>
                    </div>
                </div>

                {/* Title */}
                <h3 className={`font-bold ${isDark ? 'text-slate-100 group-hover:text-cyan-400' : 'text-slate-800 group-hover:text-primary-600'} text-lg mb-2 leading-tight transition-colors line-clamp-2`}>
                    {paper.subject}
                </h3>

                {/* Contributor Tag (P2P Credit) */}
                <div className="mb-3 flex items-center gap-1.5 text-xs">
                    {paper.isCommunity || paper.uploaderRole === 'student' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full font-medium text-[11px]">
                            <span>🤝</span> Shared by {paper.uploaderName || 'Student Peer'}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full font-medium text-[11px]">
                            <span>🎓</span> Official Paper
                        </span>
                    )}
                </div>

                {/* Optional Note / Tips */}
                {paper.description && (
                    <p className="text-xs text-slate-500 italic mb-3 line-clamp-1 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        "{paper.description}"
                    </p>
                )}

                <div className={`flex flex-wrap gap-y-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-5`}>
                    <div className="flex items-center w-1/2">
                        <i className="ri-calendar-line mr-2 opacity-70"></i>
                        {paper.year}
                    </div>
                    <div className="flex items-center w-1/2">
                        <i className="ri-bank-line mr-2 opacity-70"></i>
                        <span className="truncate">{paper.university}</span>
                    </div>
                    <div className="flex items-center w-1/2">
                        <i className="ri-git-branch-line mr-2 opacity-70"></i>
                        {paper.sem}
                    </div>
                    <div className="flex items-center w-1/2">
                        <i className="ri-book-mark-line mr-2 opacity-70"></i>
                        {paper.scheme || paper.type}
                    </div>
                    {/* Course Row - Full Width */}
                    <div className="flex items-center w-full mt-2">
                        <i className="ri-graduation-cap-line mr-2 opacity-70"></i>
                        <span className="truncate" title={Array.isArray(paper.course) ? paper.course.join(', ') : paper.course}>
                            {Array.isArray(paper.course) ? paper.course.join(', ') : paper.course}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex gap-2.5 mt-auto pt-2 border-t border-slate-100">
                <button onClick={onDownload} className={`flex-1 ${isDark ? 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-900/20' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/20'} text-white py-2.5 rounded-xl text-sm font-medium transition-colors shadow-md flex items-center justify-center gap-1.5`}>
                    <i className="ri-download-line"></i> Download
                </button>
                <button onClick={onPreview} className={`px-3.5 py-2.5 ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'} border rounded-xl text-sm font-medium transition-colors`}>
                    Preview
                </button>

                {user && user.role === 'admin' && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm('Are you sure you want to delete this paper?')) onDelete();
                        }}
                        className="px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-sm font-medium transition-colors"
                        title="Delete Paper"
                    >
                        <i className="ri-delete-bin-line text-lg"></i>
                    </button>
                )}
            </div>
        </div>
    );
}
