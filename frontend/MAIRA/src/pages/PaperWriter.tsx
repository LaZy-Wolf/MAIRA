import { useState, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Shield,
  ChevronLeft,
  Plus,
  Search,
  FileText,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  X,
  Image as ImageIcon,
  Send,
  Sparkles,
  RotateCcw,
  RefreshCw,
  Download,
  MoreHorizontal,
  Wand2,
  SlidersHorizontal,
  PanelRightOpen,
  PanelLeftOpen,
  ArrowLeft,
  File,
  Trash2,
} from 'lucide-react';
import { basicSetup } from 'codemirror';
import { EditorView, ViewUpdate, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { indentWithTab } from '@codemirror/commands';
import './PaperWriter.css';

// ─── LaTeX templates ───────────────────────────────────
const TEMPLATES: Record<string, { name: string; description: string; content: string }> = {
  article: {
    name: 'Research Article',
    description: 'Standard article template with sections',
    content: `\\documentclass[11pt]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{amsmath}
\\usepackage{graphicx}
\\usepackage{hyperref}
\\usepackage{multicol}
\\usepackage{natbib}

\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{1\\baselineskip}

\\title{Your Research Paper Title}
\\author{Your Name \\\\ \\small Department of Computer Science \\\\ \\small University Name \\\\ \\small email@university.edu}
\\date{\\today}

\\begin{document}

\\maketitle

\\begin{abstract}
Your abstract goes here. This should be a concise summary of your research paper, typically 150-250 words. Include the problem statement, methodology, key findings, and conclusions.
\\end{abstract}

\\section{Introduction}

Begin your introduction here. This section should provide background context, state the research problem, and outline the contributions of your paper.

\\section{Related Work}

Discuss previous research that is relevant to your work. Compare and contrast your approach with existing methods.

\\section{Methodology}

Describe your approach, algorithms, or experimental setup in detail.

\\subsection{Problem Formulation}

Define the problem formally using mathematical notation where appropriate.

\\subsection{Proposed Approach}

Detail your proposed solution or method.

\\section{Results}

Present your experimental results, including tables, figures, and statistical analysis.

\\section{Discussion}

Interpret your results. Discuss limitations and potential future work.

\\section{Conclusion}

Summarize the key findings and contributions of your paper.

\\bibliographystyle{plain}
\\bibliography{references}

\\end{document}`,
  },
  ieee: {
    name: 'IEEE Conference',
    description: 'Two-column IEEE conference format',
    content: `\\documentclass[conference]{IEEEtran}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{graphicx}
\\usepackage{textcomp}
\\usepackage{xcolor}
\\usepackage{cite}

\\begin{document}

\\title{Your IEEE Conference Paper Title}

\\author{\\IEEEauthorblockN{First Author}
\\IEEEauthorblockA{\\textit{Department} \\\\
\\textit{University}\\\\
City, Country \\\\
email@university.edu}
\\and
\\IEEEauthorblockN{Second Author}
\\IEEEauthorblockA{\\textit{Department} \\\\
\\textit{University}\\\\
City, Country \\\\
email@university.edu}
}

\\maketitle

\\begin{abstract}
This document provides a template for IEEE conference papers. The abstract should briefly describe the problem, your approach, and main results in about 200 words.
\\end{abstract}

\\begin{IEEEkeywords}
keyword1, keyword2, keyword3, keyword4
\\end{IEEEkeywords}

\\section{Introduction}

Your introduction text goes here. Describe the background and motivation for your research.

\\section{Related Work}

Review of existing literature and approaches.

\\section{Proposed Method}

Describe your proposed approach in detail.

\\section{Experiments}

\\subsection{Experimental Setup}

Describe the datasets, metrics, and experimental configuration used.

\\subsection{Results}

Present your results with tables and figures.

\\section{Conclusion}

Summarize your findings and discuss future work.

\\bibliographystyle{IEEEtran}
\\bibliography{references}

\\end{document}`,
  },
  thesis: {
    name: 'Thesis Chapter',
    description: 'Chapter structure for thesis/dissertation',
    content: `\\documentclass[12pt]{report}
\\usepackage[margin=1in]{geometry}
\\usepackage{amsmath}
\\usepackage{graphicx}
\\usepackage{setspace}
\\usepackage{hyperref}
\\usepackage{natbib}

\\doublespacing

\\begin{document}

\\chapter{Introduction}

\\section{Background}

Provide context and background information for your research area. This should cover the broad area of study and gradually narrow down to your specific topic.

\\section{Problem Statement}

Clearly define the research problem you are addressing. Explain why this problem is important and what gap in knowledge your research fills.

\\section{Research Objectives}

\\begin{enumerate}
  \\item First research objective
  \\item Second research objective
  \\item Third research objective
\\end{enumerate}

\\section{Thesis Organization}

This thesis is organized as follows: Chapter 2 presents a review of related literature. Chapter 3 describes the methodology. Chapter 4 presents the results and discussion. Chapter 5 concludes the thesis.

\\chapter{Literature Review}

\\section{Overview}

Review the relevant literature and previous work in your research area.

\\chapter{Methodology}

\\section{Research Design}

Describe the methodology used in your research.

\\chapter{Results and Discussion}

\\section{Experimental Results}

Present your results here.

\\chapter{Conclusion}

\\section{Summary}

Summarize the key findings of your research.

\\section{Future Work}

Discuss potential directions for future research.

\\bibliographystyle{apalike}
\\bibliography{references}

\\end{document}`,
  },
  blank: {
    name: 'Blank Document',
    description: 'Start from scratch',
    content: `\\documentclass[11pt]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{amsmath}
\\usepackage{graphicx}

\\begin{document}

% Start writing here

\\end{document}`,
  },
};

// ─── Parse LaTeX to outline items ──────────────────────
interface OutlineItem {
  label: string;
  level: number;
  line: number;
}

function parseOutline(latex: string): OutlineItem[] {
  const lines = latex.split('\n');
  const items: OutlineItem[] = [];
  const sectionRegex = /\\(chapter|section|subsection|subsubsection)\*?\{([^}]+)\}/;

  const levelMap: Record<string, number> = {
    chapter: 0,
    section: 1,
    subsection: 2,
    subsubsection: 3,
  };

  lines.forEach((line, idx) => {
    const match = line.match(sectionRegex);
    if (match) {
      items.push({
        label: match[2],
        level: levelMap[match[1]] ?? 1,
        line: idx + 1,
      });
    }
  });

  return items;
}

// ─── Simple LaTeX to HTML preview ──────────────────────
function renderPreview(latex: string): string {
  let html = latex;

  // Extract title, author, date
  const titleMatch = html.match(/\\title\{([^}]+)\}/);
  const authorMatch = html.match(/\\author\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/s);

  // Remove preamble (everything before \begin{document})
  const beginDoc = html.indexOf('\\begin{document}');
  const endDoc = html.indexOf('\\end{document}');
  if (beginDoc !== -1) {
    html = html.substring(beginDoc + '\\begin{document}'.length);
  }
  if (endDoc !== -1) {
    html = html.substring(0, html.indexOf('\\end{document}'));
  }

  // Handle \maketitle
  if (html.includes('\\maketitle')) {
    let titleBlock = '';
    if (titleMatch) {
      titleBlock += `<h1>${titleMatch[1]}</h1>`;
    }
    if (authorMatch) {
      // Clean up author
      let authorText = authorMatch[1]
        .replace(/\\\\/g, ', ')
        .replace(/\\small\s*/g, '')
        .replace(/\\textit\{([^}]+)\}/g, '$1')
        .replace(/\\IEEEauthorblockN\{([^}]+)\}/g, '$1')
        .replace(/\\IEEEauthorblockA\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/gs, '')
        .replace(/\\and/g, ' and ')
        .replace(/\s+/g, ' ')
        .trim();
      titleBlock += `<p class="pw-preview-authors">${authorText}</p>`;
    }
    html = html.replace('\\maketitle', titleBlock);
  }

  // Abstract
  html = html.replace(
    /\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/g,
    '<div class="pw-preview-abstract">$1</div>'
  );

  // IEEEkeywords
  html = html.replace(
    /\\begin\{IEEEkeywords\}([\s\S]*?)\\end\{IEEEkeywords\}/g,
    '<p style="font-style:italic;color:#666;font-size:10pt"><strong>Keywords:</strong> $1</p>'
  );

  // Sections
  html = html.replace(/\\chapter\*?\{([^}]+)\}/g, '<h1>$1</h1>');
  html = html.replace(/\\section\*?\{([^}]+)\}/g, '<h2>$1</h2>');
  html = html.replace(/\\subsection\*?\{([^}]+)\}/g, '<h3>$1</h3>');
  html = html.replace(/\\subsubsection\*?\{([^}]+)\}/g, '<h4 style="font-size:11pt;font-weight:600;margin-top:12px;">$1</h4>');

  // Text formatting
  html = html.replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>');
  html = html.replace(/\\textit\{([^}]+)\}/g, '<em>$1</em>');
  html = html.replace(/\\emph\{([^}]+)\}/g, '<em>$1</em>');
  html = html.replace(/\\underline\{([^}]+)\}/g, '<u>$1</u>');

  // Lists
  html = html.replace(/\\begin\{enumerate\}/g, '<ol>');
  html = html.replace(/\\end\{enumerate\}/g, '</ol>');
  html = html.replace(/\\begin\{itemize\}/g, '<ul>');
  html = html.replace(/\\end\{itemize\}/g, '</ul>');
  html = html.replace(/\\item\s*(.*)/g, '<li>$1</li>');

  // Remove remaining LaTeX commands
  html = html.replace(/\\bibliographystyle\{[^}]+\}/g, '');
  html = html.replace(/\\bibliography\{[^}]+\}/g, '');
  html = html.replace(/\\usepackage(\[[^\]]*\])?\{[^}]+\}/g, '');
  html = html.replace(/\\doublespacing/g, '');
  html = html.replace(/\\setlength\{[^}]+\}\{[^}]+\}/g, '');
  html = html.replace(/\\label\{[^}]+\}/g, '');
  html = html.replace(/\\cite\{([^}]+)\}/g, '[$1]');
  html = html.replace(/\\ref\{([^}]+)\}/g, '[$1]');

  // Convert double newlines to paragraphs
  const paragraphs = html.split(/\n\n+/);
  html = paragraphs
    .map((p) => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      // Don't wrap headings, lists, or already-wrapped elements
      if (
        trimmed.startsWith('<h') ||
        trimmed.startsWith('<div') ||
        trimmed.startsWith('<ol') ||
        trimmed.startsWith('<ul') ||
        trimmed.startsWith('<p ')
      ) {
        return trimmed;
      }
      return `<p>${trimmed}</p>`;
    })
    .join('\n');

  // Clean up remaining backslash commands
  html = html.replace(/%[^\n]*/g, ''); // comments
  html = html.replace(/\\\\/g, '<br>');

  return html;
}

// ─── File interface ────────────────────────────────────
interface PaperFile {
  id: string;
  name: string;
  content: string;
  type: 'tex' | 'bib' | 'image';
}

// ─── Chat message interface ────────────────────────────
interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

// ─── Component ─────────────────────────────────────────
export const PaperWriter = () => {
  // ── File state ──
  const [files, setFiles] = useState<PaperFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showTemplates, setShowTemplates] = useState(true);

  // ── Sidebar state ──
  const [sidebarTab, setSidebarTab] = useState<'files' | 'chats'>('files');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(true);

  // ── Preview state ──
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');

  // ── Chat state ──
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'ai',
      text: "Hello! I'm your AI research writing assistant. I can help you draft sections, fix LaTeX errors, suggest citations, and improve your paper. Just ask!",
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);

  // ── Editor refs ──
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const compileTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeFile = files.find((f) => f.id === activeFileId);
  const outline = activeFile ? parseOutline(activeFile.content) : [];

  // ── Init/Update CodeMirror ──
  useEffect(() => {
    if (!editorContainerRef.current || !activeFile) return;

    // Destroy previous editor
    if (editorViewRef.current) {
      editorViewRef.current.destroy();
      editorViewRef.current = null;
    }

    const state = EditorState.create({
      doc: activeFile.content,
      extensions: [
        basicSetup,
        oneDark,
        keymap.of([indentWithTab]),
        EditorView.updateListener.of((update: ViewUpdate) => {
          if (update.docChanged) {
            const newContent = update.state.doc.toString();
            setFiles((prev) =>
              prev.map((f) =>
                f.id === activeFile.id ? { ...f, content: newContent } : f
              )
            );
            // Debounce compile
            if (compileTimeoutRef.current) clearTimeout(compileTimeoutRef.current);
            setIsCompiling(true);
            compileTimeoutRef.current = setTimeout(() => {
              setPreviewHtml(renderPreview(newContent));
              setIsCompiling(false);
            }, 600);
          }
        }),
        EditorView.theme({
          '&': { backgroundColor: 'transparent' },
          '.cm-gutters': { backgroundColor: 'transparent' },
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: editorContainerRef.current,
    });

    editorViewRef.current = view;

    // Initial compile
    setPreviewHtml(renderPreview(activeFile.content));

    return () => {
      view.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFileId]);

  // ── Create file from template ──
  const createFromTemplate = useCallback(
    (templateKey: string) => {
      const template = TEMPLATES[templateKey];
      if (!template) return;

      const id = `file_${Date.now()}`;
      const newFile: PaperFile = {
        id,
        name: templateKey === 'blank' ? 'main.tex' : `${templateKey}_paper.tex`,
        content: template.content,
        type: 'tex',
      };

      setFiles((prev) => [...prev, newFile]);
      setActiveFileId(id);
      setShowTemplates(false);
    },
    []
  );

  // ── Create new file ──
  const createNewFile = useCallback(() => {
    if (!newFileName.trim()) return;
    const name = newFileName.endsWith('.tex') ? newFileName : `${newFileName}.tex`;
    const id = `file_${Date.now()}`;
    const newFile: PaperFile = {
      id,
      name,
      content: TEMPLATES.blank.content,
      type: 'tex',
    };
    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(id);
    setShowNewFileModal(false);
    setNewFileName('');
    setShowTemplates(false);
  }, [newFileName]);

  // ── Delete file ──
  const deleteFile = useCallback(
    (fileId: string) => {
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      if (activeFileId === fileId) {
        const remaining = files.filter((f) => f.id !== fileId);
        setActiveFileId(remaining.length > 0 ? remaining[0].id : null);
        if (remaining.length === 0) setShowTemplates(true);
      }
    },
    [activeFileId, files]
  );

  // ── Chat send ──
  const sendChatMessage = useCallback(async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      text: chatInput,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setAiThinking(true);
    setChatOpen(true); // Open chat panel when sending

    try {
      // Call the Paper Writer API
      const response = await axios.post('http://localhost:8000/paper-writer/chat', {
        message: userMsg.text,
        session_id: 'default-session', // In a real app, manage sessions per file or user
        paper_content: activeFile ? activeFile.content : undefined
      });

      const aiMsg: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'ai',
        text: response.data.response,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error("Failed to get AI response:", error);
      const errorMsg: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'ai',
        text: "Sorry, I encountered an error connecting to the AI server. Please try again.",
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setAiThinking(false);
    }
  }, [chatInput, activeFile]);

  // ─── Simulated AI responses ──


  // ── Render: Template selection screen ──
  if (showTemplates && files.length === 0) {
    return (
      <div className="pw-root">
        {/* Top bar */}
        <div className="pw-topbar">
          <div className="pw-topbar-left">
            <Link to="/" className="pw-topbar-logo">
              <Shield size={16} color="#fff" />
            </Link>
            <span className="pw-topbar-title">MAIRA Paper Writer</span>
          </div>
          <div className="pw-topbar-right">
            <Link to="/" className="pw-topbar-btn">
              <ArrowLeft size={14} />
              Back to Home
            </Link>
          </div>
        </div>

        {/* Template selection */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 32,
            gap: 32,
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 520 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 72,
                height: 72,
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(99,102,241,0.15))',
                marginBottom: 24,
              }}
            >
              <Sparkles size={32} color="#a78bfa" />
            </div>
            <h1
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: '#fff',
                marginBottom: 12,
                letterSpacing: '-0.02em',
              }}
            >
              Write Your Research Paper
            </h1>
            <p
              style={{
                fontSize: 16,
                color: '#737373',
                lineHeight: 1.6,
                marginBottom: 8,
              }}
            >
              Choose a template to get started. Our AI assistant will help you draft, refine, and perfect your paper.
            </p>
          </div>

          <div className="pw-templates-grid" style={{ maxWidth: 560, width: '100%' }}>
            {Object.entries(TEMPLATES).map(([key, tmpl]) => (
              <div
                key={key}
                className="pw-template-card"
                onClick={() => createFromTemplate(key)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <FileText size={16} color="#a78bfa" />
                  <h4>{tmpl.name}</h4>
                </div>
                <p>{tmpl.description}</p>
              </div>
            ))}
          </div>

          <button
            className="pw-topbar-btn"
            onClick={() => setShowNewFileModal(true)}
            style={{ marginTop: 8 }}
          >
            <Plus size={14} />
            Create blank file
          </button>
        </div>

        {/* New file modal */}
        {showNewFileModal && (
          <div className="pw-modal-overlay" onClick={() => setShowNewFileModal(false)}>
            <div className="pw-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Create New File</h3>
              <input
                className="pw-modal-input"
                placeholder="e.g. main.tex"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && createNewFile()}
                autoFocus
              />
              <div className="pw-modal-actions">
                <button className="pw-modal-btn" onClick={() => setShowNewFileModal(false)}>
                  Cancel
                </button>
                <button className="pw-modal-btn primary" onClick={createNewFile}>
                  Create
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Render: Main editor workspace ──
  return (
    <div className="pw-root">
      {/* ── Top Bar ── */}
      <div className="pw-topbar">
        <div className="pw-topbar-left">
          <Link to="/" className="pw-topbar-logo">
            <Shield size={16} color="#fff" />
          </Link>
          <span className="pw-topbar-title">MAIRA Paper Writer</span>
          {!sidebarCollapsed ? (
            <button
              className="pw-sidebar-icon-btn"
              onClick={() => setSidebarCollapsed(true)}
              title="Collapse sidebar"
            >
              <PanelLeftOpen size={16} />
            </button>
          ) : (
            <button
              className="pw-sidebar-icon-btn"
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
            >
              <PanelRightOpen size={16} />
            </button>
          )}
        </div>

        <div className="pw-topbar-right">
          <button
            className="pw-topbar-btn"
            onClick={() => setPreviewCollapsed(!previewCollapsed)}
          >
            {previewCollapsed ? <PanelRightOpen size={14} /> : <PanelLeftOpen size={14} />}
            {previewCollapsed ? 'Show Preview' : 'Hide Preview'}
          </button>
          <button className="pw-topbar-btn">
            <Download size={14} />
            Export
          </button>
          <Link to="/" className="pw-topbar-btn">
            <ArrowLeft size={14} />
            Home
          </Link>
        </div>
      </div>

      {/* ── Workspace ── */}
      <div className="pw-workspace">
        {/* ── Left Sidebar ── */}
        <div className={`pw-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          {/* Sidebar Header */}
          <div className="pw-sidebar-header">
            <span className="pw-sidebar-header-title">Paper</span>
            <button
              className="pw-sidebar-icon-btn"
              onClick={() => setShowNewFileModal(true)}
              title="New file"
            >
              <Plus size={16} />
            </button>
            <button className="pw-sidebar-icon-btn" title="Search">
              <Search size={16} />
            </button>
          </div>

          {/* Tabs */}
          <div className="pw-sidebar-tabs">
            <button
              className={`pw-sidebar-tab ${sidebarTab === 'files' ? 'active' : ''}`}
              onClick={() => setSidebarTab('files')}
            >
              Files
            </button>
            <button
              className={`pw-sidebar-tab ${sidebarTab === 'chats' ? 'active' : ''}`}
              onClick={() => setSidebarTab('chats')}
            >
              Chats
            </button>
          </div>

          {/* Tab content */}
          {sidebarTab === 'files' ? (
            <div className="pw-file-tree">
              {files.map((f) => (
                <div
                  key={f.id}
                  className={`pw-file-item ${f.id === activeFileId ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFileId(f.id);
                    setShowTemplates(false);
                  }}
                >
                  <File size={14} className="pw-file-icon" />
                  <span style={{ flex: 1 }}>{f.name}</span>
                  <button
                    className="pw-sidebar-icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteFile(f.id);
                    }}
                    title="Delete file"
                    style={{ width: 20, height: 20, opacity: 0.4 }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="pw-chat-list">
              {chatMessages
                .filter((m) => m.role === 'user')
                .slice(-5)
                .map((m) => (
                  <div key={m.id} className="pw-chat-item">
                    <MessageSquare size={14} color="#525252" style={{ marginTop: 2 }} />
                    <span className="pw-chat-item-text">{m.text}</span>
                  </div>
                ))}
              {chatMessages.filter((m) => m.role === 'user').length === 0 && (
                <div style={{ padding: 16, textAlign: 'center', color: '#404040', fontSize: 12 }}>
                  No chat history yet
                </div>
              )}
            </div>
          )}

          {/* Outline */}
          <div className="pw-outline-section">
            <div className="pw-outline-title" onClick={() => setOutlineOpen(!outlineOpen)}>
              {outlineOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Outline
            </div>
            {outlineOpen &&
              outline.map((item, idx) => (
                <div
                  key={idx}
                  className="pw-outline-item"
                  style={{ paddingLeft: 8 + item.level * 14 }}
                >
                  {item.label}
                </div>
              ))}
            {outlineOpen && outline.length === 0 && (
              <div style={{ fontSize: 11, color: '#404040', padding: '4px 8px' }}>
                No sections found
              </div>
            )}
          </div>
        </div>

        {/* ── Editor Panel ── */}
        <div className="pw-editor-panel">
          {/* Editor Tabs */}
          <div className="pw-editor-tabs">
            {files.map((f) => (
              <div
                key={f.id}
                className={`pw-editor-tab ${f.id === activeFileId ? 'active' : ''}`}
                onClick={() => setActiveFileId(f.id)}
              >
                <FileText size={12} />
                {f.name}
                <span className="pw-editor-tab-close" onClick={(e) => { e.stopPropagation(); deleteFile(f.id); }}>
                  <X size={10} />
                </span>
              </div>
            ))}
            <button className="pw-editor-tools-btn" onClick={() => setChatOpen(!chatOpen)}>
              <Wand2 size={12} />
              AI Tools
            </button>
          </div>

          {/* Editor Body */}
          {activeFile ? (
            <div className="pw-editor-body" ref={editorContainerRef} />
          ) : (
            <div className="pw-empty-state">
              <div className="pw-empty-icon">
                <FileText size={28} />
              </div>
              <h3>No file open</h3>
              <p>Select a file from the sidebar or create a new one.</p>
              <button
                className="pw-topbar-btn pw-topbar-btn-primary"
                onClick={() => {
                  if (files.length === 0) setShowTemplates(true);
                }}
              >
                <Plus size={14} />
                New File
              </button>
            </div>
          )}

          {/* AI Chat Panel (overlay) */}
          {chatOpen && (
            <div className="pw-chat-panel">
              <div className="pw-chat-panel-header">
                <h4>
                  <Sparkles size={14} style={{ display: 'inline', marginRight: 6 }} />
                  AI Assistant
                </h4>
                <button className="pw-sidebar-icon-btn" onClick={() => setChatOpen(false)}>
                  <X size={14} />
                </button>
              </div>
              <div className="pw-chat-messages">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`pw-chat-msg ${msg.role}`}>
                    {msg.text}
                  </div>
                ))}
                {aiThinking && (
                  <div className="pw-ai-thinking">
                    <div className="pw-ai-thinking-dot" />
                    <div className="pw-ai-thinking-dot" />
                    <div className="pw-ai-thinking-dot" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI Input Bar */}
          <div className="pw-ai-bar">
            <div className="pw-ai-input-wrapper">
              <input
                className="pw-ai-input"
                placeholder="Ask anything..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onFocus={() => setChatOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendChatMessage();
                  }
                }}
              />
              <button className="pw-ai-action-btn" title="Attach image">
                <ImageIcon size={16} />
              </button>
              <button className="pw-ai-action-btn" title="Settings">
                <SlidersHorizontal size={16} />
              </button>
            </div>
            <button className="pw-ai-send-btn" onClick={sendChatMessage} title="Send">
              <Send size={16} />
            </button>
          </div>
        </div>

        {/* ── Preview Panel ── */}
        {!previewCollapsed && (
          <div className="pw-preview-panel">
            {/* Preview header */}
            <div className="pw-preview-header">
              <div className="pw-preview-header-left">
                <div className={`pw-preview-status ${isCompiling ? 'compiling' : ''}`}>
                  {isCompiling ? (
                    <>
                      <div className="pw-compile-spinner" />
                      Compiling...
                    </>
                  ) : (
                    <>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
                      Compiled
                    </>
                  )}
                </div>
                <span className="pw-preview-page-info">01 of 01</span>
              </div>
              <div className="pw-preview-header-right">
                <select className="pw-preview-zoom-select">
                  <option>Zoom to fit</option>
                  <option>50%</option>
                  <option>75%</option>
                  <option>100%</option>
                  <option>125%</option>
                  <option>150%</option>
                </select>
                <button className="pw-preview-icon-btn" title="Download PDF">
                  <Download size={14} />
                </button>
                <button className="pw-preview-icon-btn" title="More">
                  <MoreHorizontal size={14} />
                </button>
              </div>
            </div>

            {/* Preview body */}
            <div className="pw-preview-body">
              {activeFile ? (
                <div
                  className="pw-preview-page"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                    color: '#404040',
                    fontSize: 14,
                  }}
                >
                  No document to preview
                </div>
              )}
            </div>

            {/* Preview actions */}
            <div className="pw-preview-actions">
              <button className="pw-preview-action-btn" title="Undo">
                <RotateCcw size={16} />
              </button>
              <button className="pw-preview-action-btn" title="Refresh">
                <RefreshCw size={16} />
              </button>
              <button className="pw-preview-action-btn" title="Previous page">
                <ChevronLeft size={16} />
              </button>
              <button className="pw-preview-action-btn" title="Next page">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Status Bar ── */}
      <div className="pw-statusbar">
        <div className="pw-statusbar-left">
          <div className="pw-statusbar-item">
            <div className="pw-statusbar-dot" />
            Connected
          </div>
        </div>
        <div className="pw-statusbar-right">
          {activeFile && (
            <span className="pw-statusbar-item">
              {activeFile.content.split('\n').length} lines
            </span>
          )}
          <span className="pw-statusbar-item">UTF-8</span>
          <span className="pw-statusbar-item">LaTeX</span>
        </div>
      </div>

      {/* ── New File Modal ── */}
      {showNewFileModal && (
        <div className="pw-modal-overlay" onClick={() => setShowNewFileModal(false)}>
          <div className="pw-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New File</h3>
            <input
              className="pw-modal-input"
              placeholder="e.g. main.tex"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createNewFile()}
              autoFocus
            />
            <div className="pw-modal-actions">
              <button className="pw-modal-btn" onClick={() => setShowNewFileModal(false)}>
                Cancel
              </button>
              <button className="pw-modal-btn primary" onClick={createNewFile}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
