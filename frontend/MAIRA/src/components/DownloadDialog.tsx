import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DownloadDialogProps {
    isOpen: boolean;
    defaultFilename: string;
    onConfirm: (filename: string) => void;
    onCancel: () => void;
}

export const DownloadDialog = ({ isOpen, defaultFilename, onConfirm, onCancel }: DownloadDialogProps) => {

    const getExtension = () => {
        const parts = defaultFilename.split('.');
        return parts.length > 1 ? '.' + parts[parts.length - 1] : '';
    };

    const getNameWithoutExt = () => {
        const ext = getExtension();
        return ext ? defaultFilename.slice(0, -ext.length) : defaultFilename;
    };

    const [nameOnly, setNameOnly] = useState(getNameWithoutExt());
    const ext = getExtension();

    const handleConfirm = () => {
        const finalName = nameOnly.trim() || getNameWithoutExt();
        onConfirm(finalName + ext);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={onCancel}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 400 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-2xl shadow-2xl z-50 p-6"
                    >
                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20">
                                <FileDown size={18} className="text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[var(--text-primary)]">Download Report</h3>
                                <p className="text-xs text-[var(--text-tertiary)]">Customize the filename</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 mb-5">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={nameOnly}
                                    onChange={(e) => setNameOnly(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl bg-[var(--input-bg)] border border-[var(--input-border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-all pr-16"
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleConfirm();
                                        if (e.key === 'Escape') onCancel();
                                    }}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 font-mono">{ext}</span>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={onCancel}
                                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-hover)] border border-[var(--border-primary)] text-sm text-[var(--text-secondary)] font-semibold hover:bg-[var(--bg-active)] transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-500 transition-all active:scale-95"
                            >
                                <FileDown size={14} />
                                Download
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
