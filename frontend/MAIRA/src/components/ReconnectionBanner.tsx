import { WifiOff, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ReconnectionBannerProps {
    isReconnecting: boolean;
    onRetry?: () => void;
}

export const ReconnectionBanner = ({ isReconnecting, onRetry }: ReconnectionBannerProps) => {
    return (
        <AnimatePresence>
            {isReconnecting && (
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="absolute top-[72px] left-0 right-0 z-30"
                >
                    <div className="mx-auto max-w-4xl px-4">
                        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 backdrop-blur-md animate-reconnect">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <WifiOff size={16} className="text-amber-400" />
                                    <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-amber-300">Reconnecting to session...</span>
                                    <span className="text-[10px] text-amber-500/70 ml-2">Attempting to restore your stream</span>
                                </div>
                            </div>
                            {onRetry && (
                                <button
                                    onClick={onRetry}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold hover:bg-amber-500/30 transition-all active:scale-95"
                                >
                                    <RefreshCw size={12} />
                                    Retry
                                </button>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
