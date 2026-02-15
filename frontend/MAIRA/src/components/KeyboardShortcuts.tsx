import { useEffect } from 'react';

interface KeyboardShortcutsProps {
    onNewChat: () => void;
    onSearch: () => void;
    onStopGeneration?: () => void;
    isGenerating?: boolean;
}

export const useKeyboardShortcuts = ({
    onNewChat,
    onSearch,
    onStopGeneration,
    isGenerating,
}: KeyboardShortcutsProps) => {
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            // Ctrl+N / Cmd+N = New Chat
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                onNewChat();
            }

            // Ctrl+K / Cmd+K = Search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                onSearch();
            }

            // Escape = Stop generation
            if (e.key === 'Escape' && isGenerating && onStopGeneration) {
                e.preventDefault();
                onStopGeneration();
            }
        };

        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onNewChat, onSearch, onStopGeneration, isGenerating]);
};
