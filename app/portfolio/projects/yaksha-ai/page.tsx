'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  FileText,
  FileUp,
  Loader2,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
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
    label: 'Cell Biology',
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
    label: 'ISRO History',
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

function StatusPill({ status }: { status: QAStatus }) {
  if (status === 'answered') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        <CheckCircle2 className="h-3 w-3" />
        Found in text
      </span>
    );
  }
  if (status === 'not_found') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
        <ShieldAlert className="h-3 w-3" />
        Not found
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
      <AlertCircle className="h-3 w-3" />
      Invalid question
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
  const [currentYear, setCurrentYear] = useState(2026);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const entryCounterRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCurrentYear(new Date().getFullYear());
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
          ? 'Could not reach the Python backend.'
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
          ? 'Could not reach the Python backend.'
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
      setAskError('Add a file or paste text first.');
      return;
    }
    if (!query) {
      setAskError('Please enter a question.');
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
          ? 'Cannot connect to Python backend.'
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
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased selection:bg-[#007AFF]/20">
      {/* iOS Frosted Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <Link
            href="/portfolio#projects"
            className="inline-flex shrink-0 items-center gap-0.5 text-[14px] font-medium text-[#007AFF] transition hover:opacity-75 sm:text-[15px]"
          >
            <ChevronLeft className="h-5 w-5 -ml-1" />
            Portfolio
          </Link>

          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-[#007AFF] to-[#5856D6] text-white shadow-xs">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="truncate text-[15px] font-semibold tracking-tight text-[#1C1C1E] sm:text-[17px]">
              Yaksha AI
            </span>
          </div>

          <button
            type="button"
            onClick={checkBackendHealth}
            title="Check Python API status"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#3A3A3C] transition hover:bg-black/[0.08] sm:px-3 sm:text-[12px]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendOnline === true
                  ? 'bg-[#34C759]'
                  : backendOnline === false
                    ? 'bg-[#FF3B30]'
                    : 'bg-[#8E8E93] animate-pulse'
              }`}
            />
            {backendOnline === true
              ? 'Online'
              : backendOnline === false
                ? 'Offline'
                : 'Checking'}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
        {backendOnline === false && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF9500]/25 bg-[#FF9500]/10 px-4 py-3 text-[13px] text-[#8E4B00]">
            <span>
              Python API offline at <code className="font-mono">{apiBase}</code>. Start{' '}
              <code className="font-mono">uvicorn main:app --port 8000</code> if running locally.
            </span>
            <button
              type="button"
              onClick={checkBackendHealth}
              className="rounded-full bg-[#FF9500] px-3 py-1 text-[12px] font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Left Panel: Document Source */}
          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] sm:p-5">
              {/* iOS Segmented Control */}
              <div className="mb-4 grid grid-cols-2 rounded-xl bg-[#E5E5EA]/80 p-1">
                <button
                  type="button"
                  onClick={() => setInputMode('file')}
                  className={`rounded-[9px] py-1.5 text-[13px] font-semibold transition ${
                    inputMode === 'file'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.1)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('text')}
                  className={`rounded-[9px] py-1.5 text-[13px] font-semibold transition ${
                    inputMode === 'text'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.1)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  Paste Text
                </button>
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
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-7 text-center transition sm:py-10 ${
                      dragActive
                        ? 'border-[#007AFF] bg-[#007AFF]/[0.06]'
                        : 'border-[#C7C7CC] bg-[#F9F9FB] hover:border-[#007AFF]/60 hover:bg-[#007AFF]/[0.03]'
                    }`}
                  >
                    {indexing ? (
                      <>
                        <Loader2 className="mb-2 h-7 w-7 animate-spin text-[#007AFF]" />
                        <p className="text-[14px] font-medium text-[#1C1C1E]">
                          Indexing document...
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#007AFF]/10 text-[#007AFF]">
                          <FileUp className="h-5 w-5" />
                        </div>
                        <p className="text-[14px] font-semibold text-[#1C1C1E]">
                          Choose a textbook or file
                        </p>
                        <p className="mt-1 text-[12px] text-[#8E8E93]">
                          PDF, DOCX, TXT, MD, CSV · up to 20 MB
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
                    placeholder="Title (optional)"
                    className="w-full rounded-xl bg-[#F2F2F7] px-3.5 py-2.5 text-[16px] text-[#1C1C1E] placeholder-[#8E8E93] focus:bg-[#E5E5EA]/60 focus:outline-hidden sm:text-[14px]"
                  />
                  <textarea
                    rows={5}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Paste your textbook chapter, notes, or article..."
                    className="w-full rounded-2xl bg-[#F2F2F7] p-3.5 text-[16px] leading-relaxed text-[#1C1C1E] placeholder-[#8E8E93] focus:bg-[#E5E5EA]/60 focus:outline-hidden sm:text-[14px]"
                  />
                  <button
                    type="button"
                    disabled={indexing}
                    onClick={() => handlePasteSubmit()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#0066D6] disabled:opacity-50"
                  >
                    {indexing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Indexing...
                      </>
                    ) : (
                      'Index Text'
                    )}
                  </button>
                </div>
              )}

              {indexError && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#FF3B30]/10 px-3 py-2 text-[12px] text-[#FF3B30]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{indexError}</span>
                </div>
              )}

              {/* Minimal Sample Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/[0.05] pt-3.5">
                <span className="text-[12px] font-medium text-[#8E8E93]">Try sample:</span>
                {SAMPLE_TEXTBOOKS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    disabled={indexing}
                    onClick={() => handleLoadSample(sample)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F7] px-3 py-1 text-[12px] font-medium text-[#007AFF] transition hover:bg-[#E5E5EA] disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3" />
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact iOS Document Row */}
            {activeDoc && (
              <div className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#34C759]/12 text-[#28A745]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[14px] font-semibold text-[#1C1C1E]">
                        {activeDoc.title}
                      </h3>
                      <p className="text-[12px] text-[#8E8E93]">
                        {activeDoc.word_count.toLocaleString()} words · {activeDoc.chunk_count} passages
                        {activeDoc.page_count ? ` · ${activeDoc.page_count} pages` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearDoc}
                    title="Remove document"
                    className="rounded-full p-2 text-[#8E8E93] transition hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="mt-3 flex w-full items-center justify-between rounded-xl bg-[#F2F2F7] px-3 py-2 text-[12px] font-medium text-[#3A3A3C] transition hover:bg-[#E5E5EA]"
                >
                  <span>Preview text</span>
                  {showPreview ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                {showPreview && (
                  <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#F9F9FB] p-3 text-[12px] leading-relaxed text-[#3A3A3C]">
                    {activeDoc.preview}
                  </pre>
                )}
              </div>
            )}
          </section>

          {/* Right Panel: iOS Messages-Style Q&A */}
          <section className="lg:col-span-7">
            <div className="flex h-[70dvh] min-h-[440px] max-h-[640px] flex-col rounded-[22px] border border-black/[0.05] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] lg:h-[620px] lg:max-h-none">
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.05] px-4 py-3 sm:px-5 sm:py-3.5">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#1C1C1E]">
                    Ask Yaksha AI
                  </h2>
                  <p className="text-[12px] text-[#8E8E93]">
                    Answers strictly from your text · Replies &ldquo;Not found&rdquo; if absent
                  </p>
                </div>
                {chatHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setChatHistory([])}
                    className="text-[13px] font-medium text-[#007AFF] hover:opacity-75"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-5">
                {!activeDoc ? (
                  <div className="flex h-full flex-col items-center justify-center px-4 text-center sm:px-6">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F2F7] text-[#8E8E93]">
                      <Search className="h-5 w-5" />
                    </div>
                    <p className="text-[15px] font-semibold text-[#1C1C1E]">
                      Add a book or text to begin
                    </p>
                    <p className="mt-1 max-w-xs text-[13px] text-[#8E8E93]">
                      Upload a file or paste any text{' '}
                      <span className="lg:hidden">above</span>
                      <span className="hidden lg:inline">on the left</span>, then ask questions here.
                    </p>
                  </div>
                ) : chatHistory.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                    <p className="text-[15px] font-semibold text-[#1C1C1E]">
                      Ready for questions
                    </p>
                    <p className="mt-1 max-w-sm text-[13px] text-[#8E8E93]">
                      Ask anything from &ldquo;{activeDoc.title}&rdquo;.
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
                              className="rounded-full bg-[#F2F2F7] px-3.5 py-1.5 text-[12px] font-medium text-[#007AFF] transition hover:bg-[#E5E5EA]"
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
                        {/* Outgoing iOS Blue Bubble */}
                        <div className="flex justify-end">
                          <div className="max-w-[85%] break-words rounded-[18px] rounded-br-[4px] bg-[#007AFF] px-4 py-2.5 text-[14px] text-white sm:max-w-[80%]">
                            <p>{entry.question}</p>
                          </div>
                        </div>

                        {/* Incoming iOS Bubble */}
                        <div className="flex justify-start">
                          <div className="max-w-[92%] break-words rounded-[18px] rounded-bl-[4px] bg-[#F2F2F7] px-3.5 py-3 text-[#1C1C1E] sm:max-w-[88%] sm:px-4">
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <StatusPill status={entry.status} />
                              <span className="text-[11px] text-[#8E8E93]">
                                {entry.timestamp}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
                              {entry.answer}
                            </p>

                            {entry.sources.length > 0 && (
                              <div className="mt-2.5 border-t border-black/[0.06] pt-2">
                                <button
                                  type="button"
                                  onClick={() => toggleSourceExpansion(entry.id)}
                                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#007AFF]"
                                >
                                  {isExpanded ? 'Hide' : 'View'} {entry.sources.length} source{' '}
                                  {entry.sources.length === 1 ? 'passage' : 'passages'}
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>

                                {isExpanded && (
                                  <div className="mt-2 space-y-2">
                                    {entry.sources.map((src) => (
                                      <div
                                        key={`${entry.id}-src-${src.chunk_id}`}
                                        className="rounded-xl bg-white p-2.5 text-[12px] text-[#3A3A3C]"
                                      >
                                        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#8E8E93]">
                                          <span>
                                            Passage {src.passage_number}
                                            {src.page_hint ? ` · Page ${src.page_hint}` : ''}
                                          </span>
                                          <span>Score {src.score}</span>
                                        </div>
                                        <p className="whitespace-pre-wrap leading-relaxed">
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
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#F2F2F7] px-3.5 py-2 text-[12px] font-medium text-[#636366]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#007AFF]" />
                    Searching text...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Bar */}
              <div className="border-t border-black/[0.05] p-3 sm:p-3.5">
                {askError && (
                  <div className="mb-2.5 flex items-center justify-between rounded-xl bg-[#FF3B30]/10 px-3 py-2 text-[12px] text-[#FF3B30]">
                    <span>{askError}</span>
                    <button
                      type="button"
                      onClick={() => setAskError(null)}
                      className="font-semibold"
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
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={!activeDoc || asking}
                    placeholder={
                      activeDoc ? 'Ask a question...' : 'Add a document first...'
                    }
                    className="min-w-0 flex-1 rounded-full bg-[#F2F2F7] px-4 py-2.5 text-[16px] text-[#1C1C1E] placeholder-[#8E8E93] focus:bg-[#E5E5EA]/60 focus:outline-hidden disabled:opacity-50 sm:text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={!activeDoc || asking || !question.trim()}
                    aria-label="Send question"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-white transition hover:bg-[#0066D6] disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>

        {/* Clean iOS Grouped Footer */}
        <footer className="mt-6 rounded-[22px] border border-black/[0.05] bg-white px-4 py-4 text-[12px] text-[#636366] shadow-[0_2px_12px_rgba(0,0,0,0.02)] sm:mt-8 sm:px-5 sm:py-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="font-semibold text-[#1C1C1E]">How It Works</p>
              <p className="mt-1 leading-relaxed">
                Splits your text into passages, finds the best matches with BM25, and answers strictly from those passages—or replies <em>Not found</em>.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#FF9500]">Responsible Use</p>
              <p className="mt-1 leading-relaxed">
                Do not upload explicit, harmful, illegal, or sensitive personal content. Use Yaksha AI wisely for study and research.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#1C1C1E]">Terms of Use</p>
              <p className="mt-1 leading-relaxed">
                You are responsible for uploaded content. Answers are for informational use only; please do not abuse or spam the service.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-3 text-[12px] text-[#8E8E93]">
            <span>
              Yaksha AI — Made by{' '}
              <Link href="/portfolio" className="font-medium text-[#007AFF] hover:underline">
                Prasad Jatkar
              </Link>
            </span>
            <span>© {currentYear} Prasad Jatkar</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
