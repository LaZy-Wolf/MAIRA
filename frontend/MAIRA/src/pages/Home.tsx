import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Sparkles, Globe, FileText, Brain, Zap, CheckCircle, LogOut, PenLine, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { motion } from 'framer-motion';

export const Home = () => {
    const { user, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-[var(--bg-primary)] relative overflow-x-hidden">
            {/* Aurora Background */}
            <div className="aurora-bg" />
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            <div className="orb orb-3" />

            {/* Animated Particle Background */}
            <AnimatedBackground variant="home" />

            {/* Navigation */}
            <motion.nav
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-20 flex items-center justify-between px-4 md:px-8 py-6 max-w-7xl mx-auto"
            >
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl maira-logo-icon group-hover:scale-105 transition-all">
                        <Shield className="h-5 w-5 text-white relative z-10" />
                    </div>
                    <span className="maira-wordmark text-xl">MAIRA</span>
                </Link>

                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-hover)] border border-[var(--border-subtle)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-active)] transition-all"
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                    {user ? (
                        <>
                            <Link
                                to="/chat"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-600 text-white font-bold text-sm hover:bg-violet-500 transition-all shadow-lg shadow-violet-600/20 hover:shadow-violet-500/30 hover:scale-105 active:scale-95"
                            >
                                Go to Chat
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <button
                                onClick={() => signOut()}
                                aria-label="Sign out"
                                title="Sign out"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-violet-500/20 text-violet-300 font-bold text-sm hover:bg-violet-500/10 transition-all"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="px-5 py-2.5 rounded-full text-neutral-300 font-medium text-sm hover:text-white transition-all"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/signup"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-600 text-white font-bold text-sm hover:bg-violet-500 transition-all shadow-lg shadow-violet-600/20 hover:scale-105 active:scale-95"
                            >
                                Get Started
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </>
                    )}
                </div>
            </motion.nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-32">
                <div className="text-center max-w-4xl mx-auto">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold uppercase tracking-wider mb-8"
                    >
                        <Sparkles className="h-3.5 w-3.5 animate-bounce-subtle" />
                        AI-Powered Research Agent
                    </motion.div>

                    {/* Heading */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.6 }}
                        className="text-4xl sm:text-5xl md:text-7xl font-black text-[var(--text-primary)] tracking-tight leading-[1.1] mb-6"
                    >
                        Research smarter with{' '}
                        <span className="maira-wordmark">
                            MAIRA
                        </span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="text-base md:text-lg lg:text-xl text-[var(--text-secondary)] leading-relaxed max-w-2xl mx-auto mb-10"
                    >
                        Your advanced AI research assistant that browses the web, analyzes papers,
                        and generates comprehensive reports with verified sources.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <Link
                            to={user ? "/chat" : "/signup"}
                            className="group flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-lg hover:shadow-2xl hover:shadow-violet-500/30 transition-all hover:scale-105 active:scale-95"
                        >
                            <Shield className="h-5 w-5" />
                            Chat with MAIRA
                            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Link>

                        {!user && (
                            <Link
                                to="/login"
                                className="px-8 py-4 rounded-2xl border border-[var(--border-primary)] text-[var(--text-primary)] font-medium text-lg hover:bg-[var(--bg-hover)] transition-all"
                            >
                                I have an account
                            </Link>
                        )}
                    </motion.div>

                    {/* Paper Writer CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.5 }}
                    >
                        <Link
                            to={user ? "/paper-writer" : "/signup"}
                            className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-600/10 to-teal-600/10 text-emerald-400 font-bold text-lg hover:from-emerald-600/20 hover:to-teal-600/20 hover:border-emerald-400/50 transition-all hover:shadow-2xl hover:shadow-emerald-500/20 hover:scale-105 active:scale-95 mt-4"
                        >
                            <PenLine className="h-5 w-5" />
                            Write Your Research Paper with AI
                            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </motion.div>
                </div>

                {/* Features Grid */}
                <div className="mt-24 md:mt-32 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                        {
                            icon: Globe,
                            title: 'Deep Research',
                            description: 'Conducts extensive autonomous research across the web to gather comprehensive data on any topic.',
                            bgClass: 'bg-blue-500/10',
                            textClass: 'text-blue-400',
                        },
                        {
                            icon: FileText,
                            title: 'Literature Surveys',
                            description: 'Generates detailed literature surveys by analyzing and synthesizing academic papers and journals.',
                            bgClass: 'bg-emerald-500/10',
                            textClass: 'text-emerald-400',
                        },
                        {
                            icon: Brain,
                            title: 'Deep Reasoning',
                            description: 'Advanced reasoning capabilities to connect complex ideas and generate novel insights.',
                            bgClass: 'bg-violet-500/10',
                            textClass: 'text-violet-400',
                        },
                        {
                            icon: CheckCircle,
                            title: 'Source Verification',
                            description: 'Every claim is rigorously verified and linked back to credible, primary sources.',
                            bgClass: 'bg-amber-500/10',
                            textClass: 'text-amber-400',
                        },
                        {
                            icon: Zap,
                            title: 'Comprehensive Reports',
                            description: 'Produces professional-grade reports in PDF and DOCX formats suitable for academic use.',
                            bgClass: 'bg-rose-500/10',
                            textClass: 'text-rose-400',
                        },
                        {
                            icon: Sparkles,
                            title: 'Multi-Model AI',
                            description: 'Powered by Claude, Gemini, and other leading AI models for superior accuracy.',
                            bgClass: 'bg-indigo-500/10',
                            textClass: 'text-indigo-400',
                        },
                    ].map((feature, idx) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ delay: idx * 0.1, duration: 0.5 }}
                            className="group p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card-bg)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-primary)] transition-all glass-card"
                        >
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bgClass} mb-4 group-hover:scale-110 transition-transform`}>
                                <feature.icon className={`h-6 w-6 ${feature.textClass}`} />
                            </div>
                            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{feature.title}</h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>

                {/* How it Works */}
                <div className="mt-24 md:mt-32 text-center">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-4xl font-black text-[var(--text-primary)] mb-4"
                    >
                        How it works
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-[var(--text-secondary)] mb-16 max-w-xl mx-auto"
                    >
                        Get from question to comprehensive research report in three simple steps.
                    </motion.p>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                        {[
                            { step: '01', title: 'Ask a Question', desc: 'Type your research question or topic' },
                            { step: '02', title: 'AI Researches', desc: 'MAIRA searches, analyzes, and synthesizes' },
                            { step: '03', title: 'Get Results', desc: 'Receive a verified, comprehensive report' },
                        ].map((item, idx) => (
                            <motion.div
                                key={item.step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.15 }}
                                className="flex items-center gap-6"
                            >
                                <div className="text-center">
                                    <div className="text-5xl font-black text-violet-500/20 mb-2">{item.step}</div>
                                    <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">{item.title}</h3>
                                    <p className="text-sm text-neutral-500">{item.desc}</p>
                                </div>
                                {idx < 2 && (
                                    <ArrowRight className="hidden md:block h-6 w-6 text-neutral-700" />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-[var(--border-subtle)] py-8">
                <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg maira-logo-icon">
                            <Shield className="h-4 w-4 text-white relative z-10" />
                        </div>
                        <span className="maira-wordmark text-sm">MAIRA</span>
                    </div>
                    <p className="text-xs text-neutral-600">
                        &copy; 2026 MAIRA Research Agent. Built with advanced AI technology.
                    </p>
                </div>
            </footer>
        </div>
    );
};
