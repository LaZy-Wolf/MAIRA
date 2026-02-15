import { useState } from 'react';
import { X, Settings, Palette, Bot, Key, Moon, Sun, ChevronRight, Save, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

interface SettingsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

type SettingsTab = 'general' | 'appearance' | 'personas' | 'api-keys';

export const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
    const { user } = useAuth();
    const { theme: currentTheme, setTheme: applyTheme } = useTheme();
    const [activeTab, setActiveTab] = useState<SettingsTab>('general');
    const [defaultModel, setDefaultModel] = useState('gemini-3-pro');
    const [showReasoning, setShowReasoning] = useState(true);
    const [autoDeepResearch, setAutoDeepResearch] = useState(false);
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [apiKeyName, setApiKeyName] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const [savedKeys, setSavedKeys] = useState<{ name: string; masked: string }[]>([]);

    const tabs: { id: SettingsTab; label: string; icon: typeof Settings }[] = [
        { id: 'general', label: 'General', icon: Settings },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'personas', label: 'Default Persona', icon: Bot },
        { id: 'api-keys', label: 'API Keys', icon: Key },
    ];

    const models = [
        { id: 'gemini-3-pro', name: 'Gemini 3 Pro', desc: 'Best for deep research' },
        { id: 'gemini-3-flash', name: 'Gemini 3 Flash', desc: 'Fast responses' },
        { id: 'claude-opus-4-5', name: 'Claude Opus 4.5', desc: 'Advanced reasoning' },
        { id: 'claude-opus-4-6', name: 'Claude Opus 4.6', desc: 'Latest Claude model' },
        { id: 'gpt-oss-120b', name: 'GPT OSS 120B', desc: 'Open-source alternative' },
    ];

    const personas = [
        { id: 'default', name: 'Default', desc: 'Balanced general assistant' },
        { id: 'student', name: 'Student', desc: 'Simplified explanations with glossaries' },
        { id: 'professor', name: 'Professor', desc: 'Academic depth with teaching focus' },
        { id: 'researcher', name: 'Researcher', desc: 'Maximum detail and methodology' },
    ];

    const [defaultPersona, setDefaultPersona] = useState('default');

    const handleSaveApiKey = () => {
        if (!apiKeyName.trim() || !apiKeyInput.trim()) {
            toast.error('Please provide both a name and API key');
            return;
        }
        const masked = apiKeyInput.substring(0, 8) + '...' + apiKeyInput.substring(apiKeyInput.length - 4);
        setSavedKeys(prev => [...prev, { name: apiKeyName, masked }]);
        setApiKeyInput('');
        setApiKeyName('');
        toast.success(`API key "${apiKeyName}" saved`);
    };

    const handleRemoveKey = (name: string) => {
        setSavedKeys(prev => prev.filter(k => k.name !== name));
        toast.success('API key removed');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ opacity: 0, x: 300 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 300 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[var(--bg-tertiary)] border-l border-[var(--border-subtle)] z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 border border-violet-500/20">
                                    <Settings size={18} className="text-violet-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-[var(--text-primary)]">Settings</h2>
                                    <p className="text-xs text-[var(--text-tertiary)]">{user?.email || 'Preferences'}</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-1 px-4 py-3 border-b border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap",
                                            activeTab === tab.id
                                                ? "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                                                : "text-neutral-500 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <Icon size={14} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            <AnimatePresence mode="wait">
                                {activeTab === 'general' && (
                                    <motion.div
                                        key="general"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-6"
                                    >
                                        <div>
                                            <h3 className="text-sm font-bold text-white mb-4">Default Model</h3>
                                            <div className="space-y-2">
                                                {models.map((model) => (
                                                    <button
                                                        key={model.id}
                                                        onClick={() => { setDefaultModel(model.id); toast.success(`Default model set to ${model.name}`); }}
                                                        className={cn(
                                                            "flex items-center justify-between w-full p-3 rounded-xl border transition-all",
                                                            defaultModel === model.id
                                                                ? "bg-violet-500/10 border-violet-500/30 text-white"
                                                                : "bg-white/[0.02] border-white/5 text-neutral-400 hover:bg-white/5 hover:text-white"
                                                        )}
                                                    >
                                                        <div className="text-left">
                                                            <div className="text-sm font-semibold">{model.name}</div>
                                                            <div className="text-xs text-neutral-500 mt-0.5">{model.desc}</div>
                                                        </div>
                                                        {defaultModel === model.id && (
                                                            <div className="h-2 w-2 rounded-full bg-violet-400" />
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <h3 className="text-sm font-bold text-white">Preferences</h3>
                                            <ToggleSetting
                                                label="Show reasoning"
                                                description="Display AI thinking process in responses"
                                                enabled={showReasoning}
                                                onChange={setShowReasoning}
                                            />
                                            <ToggleSetting
                                                label="Auto Deep Research"
                                                description="Automatically enable deep research for complex queries"
                                                enabled={autoDeepResearch}
                                                onChange={setAutoDeepResearch}
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'appearance' && (
                                    <motion.div
                                        key="appearance"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-6"
                                    >
                                        <div>
                                            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-2">Theme</h3>
                                            <p className="text-xs text-[var(--text-tertiary)] mb-4">Choose your preferred appearance</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                {[
                                                    { id: 'light' as const, label: 'Light', icon: Sun, preview: { bg: '#f8f9fc', sidebar: '#ffffff', chat: '#f0f2f5', text: '#111827', accent: '#2563eb' } },
                                                    { id: 'dark' as const, label: 'Dark', icon: Moon, preview: { bg: '#000000', sidebar: '#050505', chat: '#080808', text: '#ffffff', accent: '#3b82f6' } },
                                                ].map((t) => {
                                                    const Icon = t.icon;
                                                    const isActive = currentTheme === t.id;
                                                    return (
                                                        <button
                                                            key={t.id}
                                                            onClick={() => { applyTheme(t.id); toast.success(`Switched to ${t.label} mode`); }}
                                                            className={cn(
                                                                "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all",
                                                                isActive
                                                                    ? "border-[var(--accent-purple)] bg-[var(--accent-purple)]/10 scale-[1.02]"
                                                                    : "border-[var(--border-subtle)] hover:border-[var(--border-primary)] hover:bg-[var(--bg-hover)]"
                                                            )}
                                                        >
                                                            {/* Mini preview */}
                                                            <div
                                                                className="w-full h-20 rounded-xl overflow-hidden border border-[var(--border-subtle)] flex"
                                                                style={{ background: t.preview.bg }}
                                                            >
                                                                <div style={{ background: t.preview.sidebar, width: '30%', borderRight: `1px solid ${t.id === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'}` }} className="flex flex-col gap-1 p-1.5">
                                                                    <div style={{ background: t.preview.accent }} className="h-1.5 w-full rounded-full opacity-80" />
                                                                    <div style={{ background: t.preview.text }} className="h-1 w-3/4 rounded-full opacity-20" />
                                                                    <div style={{ background: t.preview.text }} className="h-1 w-1/2 rounded-full opacity-10" />
                                                                </div>
                                                                <div style={{ background: t.preview.chat }} className="flex-1 p-1.5 flex flex-col gap-1 justify-end">
                                                                    <div style={{ background: t.preview.text }} className="h-1 w-2/3 rounded-full opacity-15 self-start" />
                                                                    <div style={{ background: t.preview.accent }} className="h-1 w-1/2 rounded-full opacity-30 self-end" />
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Icon size={14} className={isActive ? "text-[var(--accent-purple)]" : "text-[var(--text-tertiary)]"} />
                                                                <span className={cn("text-xs font-bold", isActive ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]")}>
                                                                    {t.label}
                                                                </span>
                                                            </div>
                                                            {isActive && (
                                                                <div className="h-1.5 w-1.5 rounded-full bg-[var(--accent-purple)]" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'personas' && (
                                    <motion.div
                                        key="personas"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-4"
                                    >
                                        <h3 className="text-sm font-bold text-white">Default Research Persona</h3>
                                        <p className="text-xs text-neutral-500">Choose the default persona for new deep research sessions.</p>
                                        <div className="space-y-2">
                                            {personas.map((p) => (
                                                <button
                                                    key={p.id}
                                                    onClick={() => { setDefaultPersona(p.id); toast.success(`Default persona set to ${p.name}`); }}
                                                    className={cn(
                                                        "flex items-center justify-between w-full p-3 rounded-xl border transition-all",
                                                        defaultPersona === p.id
                                                            ? "bg-violet-500/10 border-violet-500/30 text-white"
                                                            : "bg-white/[0.02] border-white/5 text-neutral-400 hover:bg-white/5 hover:text-white"
                                                    )}
                                                >
                                                    <div className="text-left">
                                                        <div className="text-sm font-semibold">{p.name}</div>
                                                        <div className="text-xs text-neutral-500 mt-0.5">{p.desc}</div>
                                                    </div>
                                                    {defaultPersona === p.id && (
                                                        <ChevronRight size={16} className="text-violet-400" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'api-keys' && (
                                    <motion.div
                                        key="api-keys"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-6"
                                    >
                                        <div>
                                            <h3 className="text-sm font-bold text-white mb-2">API Key Management</h3>
                                            <p className="text-xs text-neutral-500 mb-4">Add your own API keys for direct model access.</p>

                                            <div className="space-y-3">
                                                <input
                                                    type="text"
                                                    value={apiKeyName}
                                                    onChange={(e) => setApiKeyName(e.target.value)}
                                                    placeholder="Key name (e.g., OpenAI, Anthropic)"
                                                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500/50 transition-all"
                                                />
                                                <div className="relative">
                                                    <input
                                                        type={showApiKey ? 'text' : 'password'}
                                                        value={apiKeyInput}
                                                        onChange={(e) => setApiKeyInput(e.target.value)}
                                                        placeholder="sk-..."
                                                        className="w-full px-4 py-2.5 pr-12 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500/50 transition-all font-mono"
                                                    />
                                                    <button
                                                        onClick={() => setShowApiKey(!showApiKey)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
                                                    >
                                                        {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={handleSaveApiKey}
                                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-500 transition-all active:scale-95"
                                                >
                                                    <Save size={14} />
                                                    Save Key
                                                </button>
                                            </div>
                                        </div>

                                        {savedKeys.length > 0 && (
                                            <div>
                                                <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">Saved Keys</h4>
                                                <div className="space-y-2">
                                                    {savedKeys.map((key) => (
                                                        <div key={key.name} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                                            <div>
                                                                <div className="text-sm font-semibold text-white">{key.name}</div>
                                                                <div className="text-xs text-neutral-500 font-mono">{key.masked}</div>
                                                            </div>
                                                            <button
                                                                onClick={() => handleRemoveKey(key.name)}
                                                                className="text-xs text-red-400 hover:text-red-300 font-semibold transition-colors"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// Toggle component
const ToggleSetting = ({ label, description, enabled, onChange }: { label: string; description: string; enabled: boolean; onChange: (v: boolean) => void }) => (
    <button
        onClick={() => onChange(!enabled)}
        className="flex items-center justify-between w-full p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-all"
    >
        <div className="text-left">
            <div className="text-sm font-semibold text-white">{label}</div>
            <div className="text-xs text-neutral-500 mt-0.5">{description}</div>
        </div>
        <div className={cn(
            "relative w-10 h-5 rounded-full transition-all duration-300",
            enabled ? "bg-violet-600" : "bg-neutral-700"
        )}>
            <div className={cn(
                "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300",
                enabled ? "left-5.5 translate-x-0.5" : "left-0.5"
            )} />
        </div>
    </button>
);
