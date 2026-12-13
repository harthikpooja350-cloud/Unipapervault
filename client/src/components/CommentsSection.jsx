import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

export default function CommentsSection({ paperId, user, onLoginRequired }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [paperId]);

    const fetchComments = async () => {
        try {
            const res = await axios.get(`${API_BASE}/comments/${paperId}`);
            setComments(res.data);
        } catch (err) {
            console.error("Failed to load comments", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            onLoginRequired();
            return;
        }
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const payload = {
                paperId,
                user: { name: user.name, email: user.email }, // Store snapshotted user info
                text: newComment
            };
            const res = await axios.post(`${API_BASE}/comments`, payload);
            setComments([res.data, ...comments]);
            setNewComment('');
        } catch (err) {
            console.error("Failed to post comment", err);
            alert("Failed to post comment");
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (isoString) => {
        if (!isoString) return '';
        return new Date(isoString).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="mt-8 border-t border-slate-200 pt-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <i className="ri-discuss-line text-primary-600"></i>
                Discussion & Queries
            </h3>

            {/* Input Area */}
            <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                {user ? (
                    <form onSubmit={handleSubmit}>
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold shrink-0">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <textarea
                                    className="w-full bg-white border border-slate-200 rounded-lg p-3 text-slate-700 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all resize-none"
                                    rows="2"
                                    placeholder="Ask a question or discuss this paper..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                ></textarea>
                                <div className="flex justify-end mt-2">
                                    <button
                                        type="submit"
                                        disabled={submitting || !newComment.trim()}
                                        className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {submitting ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="flex flex-col items-center justify-center py-4 text-center">
                        <p className="text-slate-600 mb-3">Join the discussion by signing in.</p>
                        <button
                            onClick={onLoginRequired}
                            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            Login to Comment
                        </button>
                    </div>
                )}
            </div>

            {/* List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-4 text-slate-400">Loading comments...</div>
                ) : comments.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 italic">
                        No comments yet. Be the first to start a discussion!
                    </div>
                ) : (
                    comments.map((comment) => (
                        <div key={comment._id} className="flex gap-3 group">
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs shrink-0 mt-1">
                                {comment.user?.name?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-baseline gap-2">
                                    <span className="font-semibold text-slate-800 text-sm">{comment.user?.name || 'Unknown'}</span>
                                    <span className="text-xs text-slate-400">{formatDate(comment.createdAt)}</span>
                                </div>
                                <p className="text-slate-600 text-sm mt-1 leading-relaxed bg-white/50 p-2 rounded-lg inline-block border border-transparent group-hover:border-slate-100 transition-colors">
                                    {comment.text}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
