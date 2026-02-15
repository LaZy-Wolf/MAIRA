import { useState, useEffect } from 'react';
import { X, Archive, MessageSquare, RotateCcw, Trash2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
// import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

interface ArchivedThread {
    thread_id: string;
    title: string;
    created_at: string;
    updated_at: string;
    deleted_at: string;
    message_count: number;
}

interface ArchivePanelProps {
    isOpen: boolean;
    onClose: () => void;
    onRestore?: (threadId: string) => void;
}

export const ArchivePanel = ({ isOpen, onClose, onRestore }: ArchivePanelProps) => {
    const { user } = useAuth();
    const [archivedThreads, setArchivedThreads] = useState<ArchivedThread[]>([]);
    const [loading, setLoading] = useState(false);
    const [restoringId, setRestoringId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && user) {
            fetchArchived();
        }
    }, [isOpen, user]);

    const fetchArchived = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Try to fetch deleted threads - the backend soft-deletes them
            const res = await axios.get(`${API_BASE}/threads`, {
                params: { user_id: user.id, status: 'deleted' }
            });
            setArchivedThreads(res.data.threads || []);
        } catch {
            // If the endpoint doesn't support status filter, show empty
            setArchivedThreads([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (threadId: string) => {
        setRestoringId(threadId);
        try {
            await axios.put(`${API_BASE}/threads/${threadId}`, {
                status: 'active'
            });
            setArchivedThreads(prev => prev.filter(t => t.thread_id !== threadId));
            onRestore?.(threadId);
            toast.success('Thread restored');
        } catch {
            toast.error('Failed to restore thread');
        } finally {
            setRestoringId(null);
        }
    };

    const handlePermanentDelete = async (threadId: string) => {
        try {
            await axios.delete(`${API_BASE}/threads/${threadId}`, {
                params: { permanent: true }
            });
            setArchivedThreads(prev => prev.filter(t => t.thread_id !== threadId));
            toast.success('Thread permanently deleted');
        } catch {
            toast.error('Failed to delete thread');
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, x: -300 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -300 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed left-0 top-0 bottom-0 w-full max-w-md bg-[var(--bg-tertiary)] border-r border-[var(--border-subtle)] z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20">
                                    <Archive size={18} className="text-amber-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-[var(--text-primary)]">Archive</h2>
                                    <p className="text-xs text-[var(--text-tertiary)]">{archivedThreads.length} deleted conversations</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-16 gap-3">
                                    <Loader2 size={24} className="animate-spin text-neutral-500" />
                                    <span className="text-xs text-neutral-500 font-semibold">Loading archive...</span>
                                </div>
                            ) : archivedThreads.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-800/50 mb-4">
                                        <Archive size={28} className="text-neutral-600" />
                                    </div>
                                    <h3 className="text-sm font-bold text-neutral-400 mb-1">No archived conversations</h3>
                                    <p className="text-xs text-neutral-600 max-w-xs">
                                        Deleted conversations will appear here. You can restore them or permanently delete them.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {archivedThreads.map((thread) => (
                                        <motion.div
                                            key={thread.thread_id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -100 }}
                                            className="group flex items-center gap-3 p-3 rounded-xl bg-[var(--card-bg)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition-all"
                                        >
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-800">
                                                <MessageSquare size={16} className="text-neutral-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-medium text-neutral-300 truncate">
                                                    {thread.title || 'Untitled Chat'}
                                                </div>
                                                <div className="text-[10px] text-neutral-600 mt-0.5">
                                                    Deleted {formatDate(thread.deleted_at || thread.updated_at)}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleRestore(thread.thread_id)}
                                                    disabled={restoringId === thread.thread_id}
                                                    className="p-1.5 rounded-lg hover:bg-green-500/20 text-neutral-500 hover:text-green-400 transition-all"
                                                    title="Restore"
                                                >
                                                    {restoringId === thread.thread_id ? (
                                                        <Loader2 size={14} className="animate-spin" />
                                                    ) : (
                                                        <RotateCcw size={14} />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handlePermanentDelete(thread.thread_id)}
                                                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-all"
                                                    title="Delete permanently"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
