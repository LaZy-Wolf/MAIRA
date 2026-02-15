import { MessageSquare, Plus, Settings, History, Menu, Shield, Trash2, LogOut, User, Search, X, Sun, Moon } from "lucide-react";
import { createPortal } from "react-dom";
import { cn } from "../lib/utils";
import { useState, memo, useCallback } from "react";
import { useThreads } from "../hooks/useThreads";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsPanel } from "./SettingsPanel";
import { ArchivePanel } from "./ArchivePanel";
import { SearchPanel } from "./SearchPanel";
import { useKeyboardShortcuts } from "./KeyboardShortcuts";

export const Sidebar = memo(() => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const { user, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const {
        threads,
        currentThreadId,
        isLoadingThreads,
        selectThread,
        deleteThread,
        startNewChat,
        isLoading,
        stopStream,
    } = useThreads();

    const handleNewChat = useCallback(() => {
        startNewChat();
        setMobileOpen(false);
    }, [startNewChat]);

    const handleSelectThread = useCallback(async (threadId: string) => {
        await selectThread(threadId);
        setMobileOpen(false);
    }, [selectThread]);

    const handleDeleteThread = async (e: React.MouseEvent, threadId: string) => {
        e.stopPropagation();
        await deleteThread(threadId);
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    const handleSearchSelect = useCallback(async (threadId: string) => {
        await selectThread(threadId);
    }, [selectThread]);

    // Keyboard shortcuts
    useKeyboardShortcuts({
        onNewChat: handleNewChat,
        onSearch: () => setSearchOpen(true),
        onStopGeneration: stopStream,
        isGenerating: isLoading,
    });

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

    const cleanTitle = (title: string) => {
        if (!title) return '';
        return title.replace(/\[UPLOADED_FILES:.*?\]/g, '').trim();
    };

    const sidebarContent = (
        <>
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--accent-blue)]/5 to-transparent pointer-events-none" />

            <div className="flex items-center justify-between px-5 py-6">
                {!collapsed && (
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2.5 font-bold text-xl tracking-tight animate-fade-in hover:opacity-80 transition-opacity"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg maira-logo-icon">
                            <Shield className="h-5 w-5 text-white relative z-10" />
                        </div>
                        <span className="maira-wordmark text-xl">MAIRA</span>
                        <span className="text-[10px] bg-[var(--bg-active)] text-[var(--text-tertiary)] px-1.5 py-0.5 rounded uppercase tracking-widest font-black">Pro</span>
                    </button>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={cn(
                        "rounded-xl p-2 text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-all hidden md:flex",
                        collapsed && "mx-auto"
                    )}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    <Menu size={20} />
                </button>
                {/* Mobile close button */}
                <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl p-2 text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-all md:hidden"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Search Bar */}
            {!collapsed && (
                <div className="px-4 mb-3">
                    <button
                        onClick={() => setSearchOpen(true)}
                        className="flex w-full items-center gap-3 rounded-xl bg-[var(--bg-hover)] border border-[var(--border-subtle)] p-2.5 text-xs text-[var(--text-tertiary)] hover:bg-[var(--bg-active)] hover:text-[var(--text-secondary)] transition-all group"
                    >
                        <Search size={14} />
                        <span className="flex-1 text-left">Search conversations...</span>
                        <div className="flex items-center gap-1">
                            <kbd className="kbd">Ctrl</kbd>
                            <kbd className="kbd">K</kbd>
                        </div>
                    </button>
                </div>
            )}

            <div className="px-4 mb-4">
                <button
                    onClick={handleNewChat}
                    className={cn(
                        "group relative flex w-full items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-3.5 text-sm font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/20",
                        collapsed && "justify-center px-0"
                    )}
                    title="New conversation (Ctrl+N)"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Plus size={18} className="relative z-10" />
                    {!collapsed && <span className="relative z-10 animate-fade-in">New Conversation</span>}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 scrollbar-hide py-2">
                {!collapsed && (
                    <div className="mb-4 px-3 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-[0.1em]">Recent Activity</span>
                    </div>
                )}

                <div className="space-y-1">
                    {isLoadingThreads ? (
                        <div className="flex flex-col gap-2 px-3 py-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
                                    <div className="h-5 w-5 skeleton rounded" />
                                    {!collapsed && (
                                        <div className="flex-1 space-y-1.5">
                                            <div className="h-3.5 w-3/4 skeleton" />
                                            <div className="h-2.5 w-1/3 skeleton" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : threads.length === 0 ? (
                        <div className="px-3 py-8 text-center animate-fade-in">
                            <div className="mx-auto mb-3 h-10 w-10 text-neutral-700">
                                <MessageSquare size={40} strokeWidth={1} />
                            </div>
                            <p className="text-xs text-neutral-500">
                                {!collapsed && "No conversations yet. Start one to begin your research."}
                            </p>
                        </div>
                    ) : (
                        threads.map((thread, idx) => (
                            <motion.button
                                key={thread.thread_id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.02 }}
                                onClick={() => handleSelectThread(thread.thread_id)}
                                className={cn(
                                    "group relative flex w-full items-center gap-3 rounded-xl p-3 text-sm transition-all duration-200",
                                    collapsed && "justify-center",
                                    currentThreadId === thread.thread_id
                                        ? "bg-[var(--bg-active)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--border-primary)]"
                                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                                )}
                            >
                                {currentThreadId === thread.thread_id && (
                                    <motion.div
                                        layoutId="activeThread"
                                        className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-blue-500"
                                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                    />
                                )}

                                <MessageSquare size={18} className={cn(
                                    "flex-shrink-0 transition-colors",
                                    currentThreadId === thread.thread_id ? "text-blue-400" : "group-hover:text-blue-400"
                                )} />

                                {!collapsed && (
                                    <>
                                        <div className="flex-1 min-w-0 text-left animate-fade-in">
                                            <div className="truncate font-medium">{cleanTitle(thread.title) || 'Untitled Chat'}</div>
                                            <div className="text-[10px] text-neutral-500 mt-0.5 font-medium">
                                                {formatDate(thread.updated_at)}
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteThread(e, thread.thread_id)}
                                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-all active:scale-90"
                                            title="Delete conversation"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </>
                                )}
                            </motion.button>
                        ))
                    )}
                </div>
            </div>

            <div className="p-3 mt-auto space-y-1 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                {/* User Info */}
                {user && (
                    <div className={cn(
                        "flex items-center gap-3 rounded-xl p-3 mb-2",
                        collapsed && "justify-center"
                    )}>
                        {user.user_metadata?.avatar_url ? (
                            <img
                                src={user.user_metadata.avatar_url}
                                alt="Avatar"
                                className="h-8 w-8 rounded-lg object-cover"
                            />
                        ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/20 text-violet-400">
                                <User size={16} />
                            </div>
                        )}
                        {!collapsed && (
                            <div className="flex-1 min-w-0 animate-fade-in">
                                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                    {user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0]}
                                </div>
                                <div className="text-[10px] text-[var(--text-tertiary)] truncate">
                                    {user.email}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <button
                    onClick={() => setArchiveOpen(true)}
                    className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-all",
                        collapsed && "justify-center"
                    )}
                    title="Archive"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-hover)] text-[var(--text-tertiary)]">
                        <History size={16} />
                    </div>
                    {!collapsed && <span className="animate-fade-in">Archive</span>}
                </button>
                <button
                    onClick={() => setSettingsOpen(true)}
                    className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-all",
                        collapsed && "justify-center"
                    )}
                    title="Settings"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-hover)] text-[var(--text-tertiary)]">
                        <Settings size={16} />
                    </div>
                    {!collapsed && <span className="animate-fade-in">Settings</span>}
                </button>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-all",
                        collapsed && "justify-center"
                    )}
                    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-hover)] text-[var(--text-tertiary)]">
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </div>
                    {!collapsed && <span className="animate-fade-in">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
                </button>

                {/* Sign Out */}
                <button
                    onClick={handleSignOut}
                    className={cn(
                        "flex w-full items-center gap-3 rounded-xl p-3 text-xs font-semibold text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400 transition-all",
                        collapsed && "justify-center"
                    )}
                    title="Sign out"
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-hover)] text-[var(--text-tertiary)]">
                        <LogOut size={16} />
                    </div>
                    {!collapsed && <span className="animate-fade-in">Sign Out</span>}
                </button>
            </div>

        </>
    );

    return (
        <>
            {/* Mobile hamburger button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed top-5 left-4 z-30 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-all md:hidden"
                title="Open menu"
            >
                <Menu size={20} />
            </button>

            {/* Desktop sidebar */}
            <div
                className={cn(
                    "group/sidebar hidden md:flex h-screen flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-all duration-500 ease-in-out z-20 relative",
                    collapsed ? "w-[72px]" : "w-[280px]"
                )}
            >
                {sidebarContent}
            </div>

            {/* Mobile sidebar overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 drawer-overlay z-40 md:hidden"
                            onClick={() => setMobileOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="fixed left-0 top-0 bottom-0 w-[280px] flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] z-50 md:hidden"
                        >
                            {sidebarContent}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Panels rendered via portal to avoid sidebar overflow/z-index issues */}
            {createPortal(
                <>
                    <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
                    <ArchivePanel isOpen={archiveOpen} onClose={() => setArchiveOpen(false)} />
                    <SearchPanel isOpen={searchOpen} onClose={() => setSearchOpen(false)} onSelectThread={handleSearchSelect} />
                </>,
                document.body
            )}
        </>
    );
});
