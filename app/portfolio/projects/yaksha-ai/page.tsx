'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  FileUp,
  HelpCircle,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

type QAStatus = 'answered' | 'not_found' | 'invalid_question';

interface DocumentSummary {
  doc_id: string;
  title: string;
  source_type: 'file' | 'text';
  filename: string | null;
  char_count: number;
  word_count: number;
  chunk_count: number;
  page_count: number | null;
  preview: string;
  full_text?: string | null;
  created_at: string;
}

interface SourcePassage {
  passage_number: number;
  chunk_id: number;
  page_hint: number | null;
  score: number;
  matched_terms: string[];
  excerpt: string;
}

interface ChatEntry {
  id: string;
  question: string;
  status: QAStatus;
  found: boolean;
  answer: string;
  reason: string;
  sources: SourcePassage[];
  timestamp: string;
}

const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_YAKSHA_API_URL || '/api/yaksha';

const SAMPLE_TEXTBOOKS = [
  {
    label: 'Cell Biology Chapter',
    title: 'Chapter 4: Cellular Energetics & Organelles',
    text: `Chapter 4: Cellular Energetics and Organelles

4.1 Mitochondria and ATP Synthesis
Mitochondria are double-membrane organelles found in most eukaryotic organisms. Often described as the powerhouses of the cell, they convert chemical energy stored in glucose and fatty acids into adenosine triphosphate (ATP) through oxidative phosphorylation. The inner mitochondrial membrane is folded into structures called cristae, which greatly increase the surface area available for the electron transport chain and ATP synthase complexes.

4.2 Chloroplasts and Photosynthesis
In plant cells and algae, photosynthesis takes place inside chloroplasts. Chlorophyll pigments located in the thylakoid membranes absorb light energy, primarily in the blue and red wavelengths, to split water molecules and release oxygen gas. The resulting energy carriers, ATP and NADPH, drive the Calvin cycle in the stroma to fix atmospheric carbon dioxide into three-carbon sugars.

4.3 Ribosomes and Protein Assembly
Ribosomes are non-membrane-bound molecular machines composed of ribosomal RNA (rRNA) and proteins. They translate messenger RNA (mRNA) codons into specific amino acid sequences during protein synthesis. Free ribosomes float in the cytosol to make intracellular proteins, whereas ribosomes bound to the rough endoplasmic reticulum synthesize proteins destined for secretion or membrane insertion.`,
    suggestedQuestions: [
      'Why are cristae important inside mitochondria?',
      'Which wavelengths of light does chlorophyll primarily absorb?',
      'Who invented the telescope in 1608? (Not in text)',
    ],
  },
  {
    label: 'Indian Space History',
    title: 'ISRO Milestones & Orbital Missions',
    text: `Brief History of Indian Space Exploration

1. Early Foundations
The Indian National Committee for Space Research (INCOSPAR) was established in 1962 under the leadership of Dr. Vikram Sarabhai. On November 21, 1963, India launched its first sounding rocket, a Nike-Apache rocket, from the Thumba Equatorial Rocket Launching Station near Thiruvananthapuram.

2. Aryabhata and Launch Vehicles
In 1969, INCOSPAR evolved into the Indian Space Research Organisation (ISRO). India's first indigenous satellite, Aryabhata, was launched on April 19, 1975, aboard a Soviet Kosmos-3M launch vehicle. Later, the Polar Satellite Launch Vehicle (PSLV) became ISRO's workhorse rocket, earning a reputation for high reliability in launching remote-sensing and navigation satellites.

3. Planetary Exploration
In October 2008, Chandrayaan-1 confirmed the presence of water molecules on the lunar surface. In November 2013, the Mars Orbiter Mission (Mangalyaan) launched and successfully entered Martian orbit in September 2014, making India the first Asian nation to reach Mars orbit and the first country to succeed on its maiden attempt. In August 2023, Chandrayaan-3 achieved a historic soft landing near the Moon's lunar south pole.`,
    suggestedQuestions: [
      'When and where was India’s first sounding rocket launched?',
      'What did Chandrayaan-1 confirm in October 2008?',
      'What is the capital city of France? (Not in text)',
    ],
  },
];

function StatusBadge({ status }: { status: QAStatus }) {
  if (status === 'answered') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Answered from Text
      </span>
    );
  }
  if (status === 'not_found') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
        <ShieldAlert className="w-3.5 h-3.5" />
        Not Found in Text
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
      <AlertCircle className="w-3.5 h-3.5" />
      Invalid Question
    </span>
  );
}

export default function YakshaAIPage() {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [indexError, setIndexError] = useState<string | null>(null);

  const [activeDoc, setActiveDoc] = useState<DocumentSummary | null>(null);
  const [activeDocText, setActiveDocText] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);

  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatEntry[]>([]);
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const entryCounterRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (
        !process.env.NEXT_PUBLIC_YAKSHA_API_URL &&
        (window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1')
      ) {
        setApiBase('http://localhost:8000');
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const fetchBackendStatus = useCallback(async (baseUrl: string) => {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(`${cleanBase}/api/health`, { signal: controller.signal });
      clearTimeout(timer);
      return res.ok;
    } catch {
      clearTimeout(timer);
      return false;
    }
  }, []);

  const checkBackendHealth = useCallback(async () => {
    const online = await fetchBackendStatus(apiBase);
    setBackendOnline(online);
  }, [apiBase, fetchBackendStatus]);

  useEffect(() => {
    let active = true;
    fetchBackendStatus(apiBase).then((online) => {
      if (active) setBackendOnline(online);
    });
    return () => {
      active = false;
    };
  }, [apiBase, fetchBackendStatus]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, asking]);

  const handleFileUpload = async (file: File) => {
    setIndexError(null);
    setAskError(null);
    setIndexing(true);

    const cleanBase = apiBase.replace(/\/+$/, '');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${cleanBase}/api/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to extract and index file.');
      }
      setActiveDoc(data);
      setActiveDocText(data.full_text || '');
      setChatHistory([]);
      setSuggestedPrompts([]);
      setBackendOnline(true);
    } catch (err) {
      const msg =
        err instanceof TypeError
          ? 'Could not reach the Python backend. Ensure the server is running.'
          : err instanceof Error
            ? err.message
            : 'Upload failed.';
      setIndexError(msg);
    } finally {
      setIndexing(false);
    }
  };

  const handlePasteSubmit = async (
    titleOverride?: string,
    textOverride?: string,
    sampleQuestions?: string[]
  ) => {
    const titleToUse = (titleOverride ?? pasteTitle).trim() || 'Pasted Notes';
    const textToUse = (textOverride ?? pasteText).trim();

    if (!textToUse) {
      setIndexError('Please paste some text before indexing.');
      return;
    }

    setIndexError(null);
    setAskError(null);
    setIndexing(true);

    const cleanBase = apiBase.replace(/\/+$/, '');
    try {
      const res = await fetch(`${cleanBase}/api/documents/text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titleToUse, text: textToUse }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to index pasted text.');
      }
      setActiveDoc(data);
      setActiveDocText(data.full_text || textToUse);
      setChatHistory([]);
      setSuggestedPrompts(sampleQuestions || []);
      setBackendOnline(true);
    } catch (err) {
      const msg =
        err instanceof TypeError
          ? 'Could not reach the Python backend. Ensure the server is running.'
          : err instanceof Error
            ? err.message
            : 'Indexing failed.';
      setIndexError(msg);
    } finally {
      setIndexing(false);
    }
  };

  const handleLoadSample = async (sample: (typeof SAMPLE_TEXTBOOKS)[number]) => {
    setInputMode('text');
    setPasteTitle(sample.title);
    setPasteText(sample.text);
    await handlePasteSubmit(sample.title, sample.text, sample.suggestedQuestions);
  };

  const handleClearDoc = async () => {
    if (activeDoc) {
      const cleanBase = apiBase.replace(/\/+$/, '');
      try {
        await fetch(`${cleanBase}/api/documents/${activeDoc.doc_id}`, {
          method: 'DELETE',
        });
      } catch {
        // ignore cleanup error if offline
      }
    }
    setActiveDoc(null);
    setActiveDocText('');
    setChatHistory([]);
    setSuggestedPrompts([]);
    setAskError(null);
    setIndexError(null);
  };

  const handleAsk = async (questionOverride?: string) => {
    const query = (questionOverride ?? question).trim();
    if (!activeDoc) {
      setAskError('Upload a file or index some text first.');
      return;
    }
    if (!query) {
      setAskError('Please enter a question to ask.');
      return;
    }

    setAskError(null);
    setAsking(true);
    if (!questionOverride) {
      setQuestion('');
    }

    const cleanBase = apiBase.replace(/\/+$/, '');
    try {
      const res = await fetch(`${cleanBase}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doc_id: activeDoc.doc_id,
          question: query,
          document_text: (activeDocText || pasteText).trim() || undefined,
          document_title: activeDoc.title,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Question answering failed.');
      }

      entryCounterRef.current += 1;
      const entry: ChatEntry = {
        id: `entry-${entryCounterRef.current}`,
        question: query,
        status: data.status,
        found: Boolean(data.found),
        answer: data.answer,
        reason: data.reason,
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setChatHistory((prev) => [...prev, entry]);
      setBackendOnline(true);
    } catch (err) {
      const msg =
        err instanceof TypeError
          ? 'Cannot connect to Python FastAPI backend.'
          : err instanceof Error
            ? err.message
            : 'Unexpected error while asking Yaksha AI.';
      setAskError(msg);
      if (questionOverride === undefined) {
        setQuestion(query);
      }
    } finally {
      setAsking(false);
    }
  };

  const toggleSourceExpansion = (entryId: string) => {
    setExpandedSources((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/60 to-amber-50/40 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-violet-200/60 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/portfolio#projects"
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-sm font-medium text-violet-800 shadow-xs transition hover:bg-violet-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Portfolio
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-amber-500 text-white shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-indigo-950 sm:text-xl">
                  Yaksha AI
                </h1>
                <p className="text-xs text-slate-500">
                  Python FastAPI + Free Open-Source LLM · Strictly Grounded Book Q&amp;A
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={checkBackendHealth}
            title="Re-check Python backend health"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              backendOnline === true
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : backendOnline === false
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendOnline === true
                  ? 'bg-emerald-500'
                  : backendOnline === false
                    ? 'bg-rose-500'
                    : 'bg-slate-400 animate-pulse'
              }`}
            />
            {backendOnline === true
              ? 'Python API Online'
              : backendOnline === false
                ? 'Python API Offline'
                : 'Checking API...'}
            <RefreshCw className="h-3 w-3 opacity-70" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {backendOnline === false && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-950 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-700" />
                  Python FastAPI backend is not reachable at <code>{apiBase}</code>
                </p>
                <p className="text-xs text-amber-900/90">
                  If running locally, start the Python server inside{' '}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                    yaksha-ai-backend
                  </code>
                  :
                </p>
                <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-900 px-3 py-2 text-xs text-amber-100">
                  cd yaksha-ai-backend &amp;&amp; pip install -r requirements.txt &amp;&amp; uvicorn main:app --reload --port 8000
                </pre>
              </div>
              <button
                type="button"
                onClick={checkBackendHealth}
                className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Knowledge Source */}
          <section className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-indigo-950">
                    1. Add Book, File, or Text
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload a textbook (.pdf, .docx, .txt, .md) or paste any passage
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-violet-100/70 p-1">
                  <button
                    type="button"
                    onClick={() => setInputMode('file')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      inputMode === 'file'
                        ? 'bg-white text-violet-900 shadow-xs'
                        : 'text-slate-600 hover:text-violet-900'
                    }`}
                  >
                    <Upload className="mr-1 inline h-3.5 w-3.5" />
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('text')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      inputMode === 'text'
                        ? 'bg-white text-violet-900 shadow-xs'
                        : 'text-slate-600 hover:text-violet-900'
                    }`}
                  >
                    <FileText className="mr-1 inline h-3.5 w-3.5" />
                    Paste Text
                  </button>
                </div>
              </div>

              {inputMode === 'file' ? (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.md,.csv,.json,.log"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file);
                        e.target.value = '';
                      }
                    }}
                  />
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-9 text-center transition ${
                      dragActive
                        ? 'border-violet-600 bg-violet-50'
                        : 'border-violet-200 bg-violet-50/30 hover:border-violet-400 hover:bg-violet-50/60'
                    }`}
                  >
                    {indexing ? (
                      <>
                        <Loader2 className="mb-2 h-8 w-8 animate-spin text-violet-600" />
                        <p className="text-sm font-semibold text-violet-900">
                          Extracting &amp; indexing passages...
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                          <FileUp className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-semibold text-indigo-950">
                          Drop your textbook or document here
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Click to browse · PDF, DOCX, TXT, MD, CSV (up to 20 MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={pasteTitle}
                    onChange={(e) => setPasteTitle(e.target.value)}
                    placeholder="Document title (e.g., Operating Systems Notes)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-hidden"
                  />
                  <textarea
                    rows={8}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Paste textbook chapters, lecture notes, articles, or any text here..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-hidden"
                  />
                  <button
                    type="button"
                    disabled={indexing}
                    onClick={() => handlePasteSubmit()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                  >
                    {indexing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Indexing Text...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        Index Text for Q&amp;A
                      </>
                    )}
                  </button>
                </div>
              )}

              {indexError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{indexError}</span>
                </div>
              )}

              {/* Quick Sample Textbooks */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs font-semibold text-slate-600">
                  Quick Try with Sample Textbooks:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_TEXTBOOKS.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      disabled={indexing}
                      onClick={() => handleLoadSample(sample)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs font-medium text-violet-900 transition hover:bg-violet-100 disabled:opacity-50"
                    >
                      <Sparkles className="h-3 w-3 text-violet-600" />
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Indexed Document Summary Card */}
            {activeDoc && (
              <div className="rounded-3xl border border-emerald-200/80 bg-white/90 p-5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" />
                      Indexed &amp; Ready
                    </span>
                    <h3 className="mt-2 truncate text-sm font-bold text-indigo-950">
                      {activeDoc.title}
                    </h3>
                    {activeDoc.filename && (
                      <p className="truncate text-xs text-slate-500">
                        File: {activeDoc.filename}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleClearDoc}
                    title="Clear active document"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 px-2 py-2">
                    <div className="text-sm font-bold text-indigo-950">
                      {activeDoc.word_count.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500">Words</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-2 py-2">
                    <div className="text-sm font-bold text-indigo-950">
                      {activeDoc.chunk_count}
                    </div>
                    <div className="text-[11px] text-slate-500">Passages</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-2 py-2">
                    <div className="text-sm font-bold text-indigo-950">
                      {activeDoc.page_count ?? 'Text'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {activeDoc.page_count ? 'Pages' : 'Format'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="mt-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <span>Document Preview</span>
                  {showPreview ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {showPreview && (
                  <pre className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                    {activeDoc.preview}
                  </pre>
                )}
              </div>
            )}
          </section>

          {/* Right Column: Ask Yaksha AI */}
          <section className="lg:col-span-7">
            <div className="flex h-[680px] flex-col rounded-3xl border border-white/80 bg-white/85 shadow-sm backdrop-blur-md">
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <MessageSquareText className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-indigo-950">
                      2. Ask Questions on Your Text
                    </h2>
                    <p className="text-xs text-slate-500">
                      Searches indexed passages · Replies &ldquo;Not Found&rdquo; if absent or invalid
                    </p>
                  </div>
                </div>
                {chatHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setChatHistory([])}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Clear Chat
                  </button>
                )}
              </div>

              {/* Chat Messages Area */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {!activeDoc ? (
                  <div className="flex h-full flex-col items-center justify-center text-center px-6">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100/80 text-violet-700">
                      <HelpCircle className="h-7 w-7" />
                    </div>
                    <h3 className="text-base font-bold text-indigo-950">
                      No Document Indexed Yet
                    </h3>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                      Upload a textbook (PDF/DOCX/TXT) or paste any text on the left. Yaksha AI will search inside your material and answer strictly from what it finds.
                    </p>
                  </div>
                ) : chatHistory.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center px-4">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-bold text-indigo-950">
                      Ready to answer questions from &ldquo;{activeDoc.title}&rdquo;
                    </h3>
                    <p className="mt-1 max-w-md text-xs text-slate-500">
                      Ask anything present in the text—or test an out-of-scope or invalid question to verify honest &ldquo;Not Found&rdquo; detection.
                    </p>

                    {suggestedPrompts.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {suggestedPrompts.map((prompt) => {
                          const cleanPrompt = prompt.replace(/\s*\(Not in text\)$/i, '');
                          return (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => handleAsk(cleanPrompt)}
                              className="rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2 text-xs font-medium text-violet-900 transition hover:bg-violet-100"
                            >
                              {prompt}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  chatHistory.map((entry) => {
                    const isExpanded = Boolean(expandedSources[entry.id]);
                    return (
                      <div key={entry.id} className="space-y-2.5">
                        {/* User Bubble */}
                        <div className="flex justify-end">
                          <div className="max-w-[85%] rounded-2xl rounded-tr-xs bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm text-white shadow-xs">
                            <p>{entry.question}</p>
                            <span className="mt-1 block text-right text-[10px] text-violet-100">
                              {entry.timestamp}
                            </span>
                          </div>
                        </div>

                        {/* Assistant Grounded Response */}
                        <div className="flex justify-start">
                          <div className="w-full max-w-[92%] rounded-2xl rounded-tl-xs border border-slate-200/80 bg-slate-50/90 p-4 shadow-xs">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <StatusBadge status={entry.status} />
                            </div>

                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                              {entry.answer}
                            </p>

                            {entry.reason && (
                              <p className="mt-2 text-xs text-slate-500">
                                <strong>Verification:</strong> {entry.reason}
                              </p>
                            )}

                            {entry.sources.length > 0 && (
                              <div className="mt-3 border-t border-slate-200/80 pt-2.5">
                                <button
                                  type="button"
                                  onClick={() => toggleSourceExpansion(entry.id)}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900"
                                >
                                  <Search className="h-3.5 w-3.5" />
                                  {isExpanded ? 'Hide' : 'View'} Matched Source Passages ({entry.sources.length})
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>

                                {isExpanded && (
                                  <div className="mt-2.5 space-y-2">
                                    {entry.sources.map((src) => (
                                      <div
                                        key={`${entry.id}-src-${src.chunk_id}`}
                                        className="rounded-xl border border-violet-100 bg-white p-3 text-xs"
                                      >
                                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-violet-900">
                                          <span>
                                            Passage {src.passage_number} · Chunk #{src.chunk_id}
                                            {src.page_hint ? ` · Page ${src.page_hint}` : ''}
                                          </span>
                                          <span className="rounded bg-violet-50 px-1.5 py-0.5 text-violet-700">
                                            Score: {src.score}
                                          </span>
                                        </div>
                                        <p className="whitespace-pre-wrap leading-relaxed text-slate-600">
                                          {src.excerpt}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {asking && (
                  <div className="flex items-center gap-2 rounded-2xl border border-violet-100 bg-violet-50/70 px-4 py-3 text-xs font-medium text-violet-800">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Searching document passages and generating grounded answer...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Error & Question Input Bar */}
              <div className="border-t border-slate-100 p-4">
                {askError && (
                  <div className="mb-3 flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{askError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAskError(null)}
                      className="font-semibold hover:underline"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAsk();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={!activeDoc || asking}
                    placeholder={
                      activeDoc
                        ? 'Ask a question about the uploaded book or text...'
                        : 'Upload a file or paste text on the left to start asking...'
                    }
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-hidden disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!activeDoc || asking || !question.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    Ask
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
