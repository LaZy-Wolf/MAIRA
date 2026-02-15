import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallbackTitle?: string;
    onReset?: () => void;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        this.props.onReset?.();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center p-8 min-h-[200px] animate-fade-in">
                    <div className="flex flex-col items-center gap-4 max-w-md text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
                            <AlertTriangle className="h-8 w-8 text-red-400" />
                        </div>
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">
                            {this.props.fallbackTitle || 'Something went wrong'}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {this.state.error?.message || 'An unexpected error occurred. Try refreshing this section.'}
                        </p>
                        <button
                            onClick={this.handleReset}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--bg-hover)] border border-[var(--border-primary)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-active)] transition-all active:scale-95"
                        >
                            <RefreshCw size={14} />
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
