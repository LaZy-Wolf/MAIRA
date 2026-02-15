import { useState, useEffect, useRef } from 'react';
import { Search, MessageSquare, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

interface SearchResult {
    thread_id: string;
    thread_title: string;
    message_content: string;
    role: string;
    created_at: string;
}

interface SearchPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectThread: (threadId: string) => void;
}

export const SearchPanel = ({ isOpen, onClose, onSelectThread }: SearchPanelProps) => {
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            setQuery('');
            setResults([]);
            setHasSearched(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setHasSearched(false);
            return;
        }

        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(async () => {
            await performSearch(query);
        }, 300);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [query]);

    const performSearch = async (searchQuery: string) => {
        if (!user || !searchQuery.trim()) return;
        setLoading(true);
        setHasSearched(true);

        try {
            // Search through threads by title match
            const res = await axios.get(`${API_BASE}/threads`, {
                params: { user_id: user.id }
            });
            const threads = res.data.threads || [];

            // Client-side search through thread titles
            const filtered = threads
                .filter((t: { title: string }) =>
                    t.title?.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((t: { thread_id: string; title: string; updated_at: string }) => ({
                    thread_id: t.thread_id,
                    thread_title: t.title,
                    message_content: '',
                    role: '',
                    created_at: t.updated_at,
                }));

            setResults(filtered);
        } catch {
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (threadId: string) => {
        onSelectThread(threadId);
        onClose();
    };

    const highlightMatch = (text: string, query: string) => {
        if (!query.trim()) return text;
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const parts = text.split(regex);
        return parts.map((part, i) =>
            regex.test(part) ? <mark key={i} className="search-highlight text-white bg-violet-500/30">{part}</mark> : part
        );
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-md z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.98 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                        className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-2xl shadow-2xl shadow-[var(--shadow-color)] z-50 overflow-hidden"
                    >
                        {/* Search Input */}
                        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-subtle)]">
                            <Search size={18} className="text-[var(--text-tertiary)] shrink-0" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search conversations..."
                                className="flex-1 bg-transparent text-[var(--text-primary)] text-sm placeholder-[var(--text-tertiary)] focus:outline-none font-medium"
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') onClose();
                                }}
                            />
                            <div className="flex items-center gap-2">
                                {loading && <Loader2 size={14} className="animate-spin text-violet-400" />}
                                <kbd className="kbd">ESC</kbd>
                            </div>
                        </div>

                        {/* Results */}
                        <div className="max-h-[400px] overflow-y-auto">
                            {!hasSearched && !query && (
                                <div className="px-5 py-8 text-center">
                                    <p className="text-xs text-neutral-500">Type to search through your conversations</p>
                                    <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-neutral-600">
                                        <kbd className="kbd">Ctrl</kbd>
                                        <span>+</span>
                                        <kbd className="kbd">K</kbd>
                                        <span className="ml-2">to open search anytime</span>
                                    </div>
                                </div>
                            )}

                            {hasSearched && results.length === 0 && !loading && (
                                <div className="px-5 py-8 text-center">
                                    <p className="text-sm text-neutral-400 font-medium">No results found</p>
                                    <p className="text-xs text-neutral-600 mt-1">Try different keywords</p>
                                </div>
                            )}

                            {results.map((result, idx) => (
                                <motion.button
                                    key={`${result.thread_id}-${idx}`}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                    onClick={() => handleSelect(result.thread_id)}
                                    className="flex items-center gap-3 w-full px-5 py-3 hover:bg-[var(--bg-hover)] transition-all text-left group"
                                >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                                        <MessageSquare size={14} className="text-violet-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                                            {highlightMatch(result.thread_title || 'Untitled', query)}
                                        </div>
                                        <div className="text-[10px] text-neutral-500 mt-0.5">
                                            {formatDate(result.created_at)}
                                        </div>
                                    </div>
                                    <ArrowRight size={14} className="text-neutral-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
