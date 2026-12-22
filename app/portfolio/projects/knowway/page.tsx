"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FileUp,
  HelpCircle,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Type,
  XCircle,
  AlertCircle,
} from "lucide-react";

type Stage = "input" | "reader" | "prompt" | "summary" | "quiz" | "results";

interface Chunk {
  index: number;
  startPara: number;
  endPara: number;
  paragraphs: string[];
  wordCount: number;
}

interface QuizQuestion {
  id: string;
  type: "mcq" | "fill" | "tf";
  prompt: string;
  options: string[];
  correctAnswer: string;
  sourceSentence: string;
}

const SAMPLE_BOOKS = [
  {
    label: "Cell Biology",
    title: "Chapter 4: Cellular Energetics & Organelles",
    text: `Mitochondria are double-membrane organelles found in most eukaryotic organisms. Often described as the powerhouses of the cell, they convert chemical energy stored in glucose and fatty acids into adenosine triphosphate (ATP) through oxidative phosphorylation. The inner mitochondrial membrane is folded into structures called cristae, which greatly increase the surface area available for the electron transport chain and ATP synthase complexes.

In plant cells and algae, photosynthesis takes place inside chloroplasts. Chlorophyll pigments located in the thylakoid membranes absorb light energy, primarily in the blue and red wavelengths, to split water molecules and release oxygen gas. The resulting energy carriers, ATP and NADPH, drive the Calvin cycle in the stroma to fix atmospheric carbon dioxide into three-carbon sugars.

Ribosomes are non-membrane-bound molecular machines composed of ribosomal RNA (rRNA) and proteins. They translate messenger RNA (mRNA) codons into specific amino acid sequences during protein synthesis. Free ribosomes float in the cytosol to make intracellular proteins, whereas ribosomes bound to the rough endoplasmic reticulum synthesize proteins destined for secretion or membrane insertion.

The Golgi apparatus functions as the cell's packaging and distribution center. It modifies proteins and lipids arriving from the endoplasmic reticulum, adds carbohydrate tags for sorting, and dispatches them in vesicles to their final destinations inside or outside the cell.

Lysosomes are specialized vesicles containing digestive enzymes that break down worn-out organelles, cellular debris, and engulfed pathogens. By recycling macromolecular building blocks, lysosomes maintain cellular health and prevent the accumulation of toxic waste.`,
  },
  {
    label: "ISRO History",
    title: "ISRO Milestones & Orbital Missions",
    text: `The Indian National Committee for Space Research (INCOSPAR) was established in 1962 under the leadership of Dr. Vikram Sarabhai. On November 21, 1963, India launched its first sounding rocket, a Nike-Apache rocket, from the Thumba Equatorial Rocket Launching Station near Thiruvananthapuram.

In 1969, INCOSPAR evolved into the Indian Space Research Organisation (ISRO). India's first indigenous satellite, Aryabhata, was launched on April 19, 1975, aboard a Soviet Kosmos-3M launch vehicle. Later, the Polar Satellite Launch Vehicle (PSLV) became ISRO's workhorse rocket, earning a reputation for high reliability in launching remote-sensing and navigation satellites.

In October 2008, Chandrayaan-1 confirmed the presence of water molecules on the lunar surface. This discovery reshaped scientific understanding of the Moon and inspired renewed global interest in lunar exploration.

In November 2013, the Mars Orbiter Mission (Mangalyaan) launched and successfully entered Martian orbit in September 2014, making India the first Asian nation to reach Mars orbit and the first country to succeed on its maiden attempt.

In August 2023, Chandrayaan-3 achieved a historic soft landing near the Moon's lunar south pole. The Pragyan rover subsequently traversed the lunar surface to analyze soil composition and confirm the presence of sulfur and other elements.`,
  },
  {
    label: "Habit Science",
    title: "How Habits Form in the Brain",
    text: `Every habit operates through a simple neurological loop consisting of three parts: a cue, a routine, and a reward. The cue triggers your brain to initiate a behavior. The routine is the physical, mental, or emotional action you perform. The reward tells your brain whether this particular loop is worth remembering for the future.

As you repeat a behavior in the same context, neural pathways in the basal ganglia become stronger and more efficient. Over time, the brain stops having to decide consciously at each step, conserving mental energy for more complex problems.

Making a habit attractive increases the likelihood that you will stick with it. Pairing a new action you need to do with something you already enjoy creates immediate positive reinforcement and reduces initial friction.

Environment design often outperforms raw willpower. Keeping a book on your pillow makes evening reading effortless, while placing distractions out of sight prevents unwanted loops from starting in the first place.

Consistency matters more than intensity during the early weeks. Reading just a small chunk every day builds momentum and identity, turning temporary effort into a lasting automatic routine.`,
  },
];

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
  "have", "has", "had", "into", "their", "they", "them", "will", "would",
  "could", "should", "about", "which", "when", "where", "while", "being",
  "been", "more", "most", "some", "such", "than", "then", "also", "only",
  "very", "just", "over", "each", "both", "through", "during", "before",
  "after", "between", "under", "above", "its", "it's", "not", "but", "can",
  "all", "any", "our", "your", "you", "one", "two", "three", "first",
  "make", "made", "used", "using", "often", "inside", "outside",
]);

function splitIntoParagraphs(raw: string): string[] {
  return raw
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
}

function extractKeywords(text: string, limit = 8): string[] {
  const freq = new Map<string, number>();
  const matches = text.match(/\b[A-Za-z][A-Za-z0-9-]{3,}\b/g) || [];
  for (const raw of matches) {
    const lower = raw.toLowerCase();
    if (STOP_WORDS.has(lower)) continue;
    freq.set(lower, (freq.get(lower) || 0) + 1);
  }
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

function buildChunks(
  paragraphs: string[],
  mode: "auto" | "days",
  targetDays: number
): Chunk[] {
  if (paragraphs.length === 0) return [];
  const totalWords = paragraphs.reduce((sum, p) => sum + countWords(p), 0);

  let targetWordsPerChunk: number;
  if (mode === "days") {
    const safeDays = Math.max(1, Math.min(365, Math.floor(targetDays) || 1));
    targetWordsPerChunk = Math.max(40, Math.ceil(totalWords / safeDays));
  } else {
    // Comfortable daily reading chunk (~180-250 words for short docs, up to ~400 for long)
    targetWordsPerChunk = totalWords <= 300 ? Math.max(80, Math.ceil(totalWords / 2)) : 260;
  }

  const chunks: Chunk[] = [];
  let start = 0;

  while (start < paragraphs.length) {
    let end = start;
    let words = 0;
    while (end < paragraphs.length) {
      const pWords = countWords(paragraphs[end]);
      if (words > 0 && words + pWords > targetWordsPerChunk) break;
      words += pWords;
      end += 1;
    }
    if (end === start) end = start + 1;
    const slice = paragraphs.slice(start, end);
    chunks.push({
      index: chunks.length,
      startPara: start,
      endPara: end - 1,
      paragraphs: slice,
      wordCount: slice.reduce((s, p) => s + countWords(p), 0),
    });
    start = end;
  }

  return chunks;
}

function buildSummary(chunkText: string): { points: string[]; keywords: string[] } {
  const sentences = splitSentences(chunkText);
  const keywords = extractKeywords(chunkText, 10);
  const kwSet = new Set(keywords);

  const scored = sentences.map((sentence, idx) => {
    const words = (sentence.toLowerCase().match(/[a-z0-9-]+/g) || []);
    let score = 0;
    for (const w of words) {
      if (kwSet.has(w)) score += 2;
    }
    if (idx === 0) score += 2;
    if (/\d/.test(sentence)) score += 1;
    return { sentence, score, idx };
  });

  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(4, Math.max(2, Math.ceil(sentences.length / 2))))
    .sort((a, b) => a.idx - b.idx)
    .map((s) => s.sentence);

  return {
    points: top.length > 0 ? top : [chunkText.slice(0, 220)],
    keywords: keywords.slice(0, 8),
  };
}

function generateQuiz(chunkText: string, fullText: string): QuizQuestion[] {
  const sentences = splitSentences(chunkText);
  const chunkKeywords = extractKeywords(chunkText, 16);
  const poolKeywords = Array.from(
    new Set([...chunkKeywords, ...extractKeywords(fullText, 24)])
  );

  const questions: QuizQuestion[] = [];
  const usedSentences = new Set<string>();

  for (const sentence of sentences) {
    if (questions.length >= 5) break;
    if (usedSentences.has(sentence)) continue;

    // Pick a meaningful keyword present in this sentence
    const candidate = chunkKeywords.find((kw) => {
      const regex = new RegExp(`\\b${kw}\\b`, "i");
      return regex.test(sentence);
    });

    if (!candidate) continue;
    const match = sentence.match(new RegExp(`\\b(${candidate})\\b`, "i"));
    if (!match) continue;
    const actualWord = match[1];

    const distractors = poolKeywords
      .filter((w) => w.toLowerCase() !== candidate.toLowerCase())
      .slice(0, 12)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1));

    if (distractors.length < 2) continue;

    const blanked = sentence.replace(
      new RegExp(`\\b${actualWord}\\b`),
      "________"
    );

    const options = Array.from(
      new Set([actualWord, ...distractors])
    ).sort(() => Math.random() - 0.5);

    questions.push({
      id: `q-${questions.length + 1}`,
      type: questions.length % 2 === 0 ? "mcq" : "fill",
      prompt: blanked,
      options,
      correctAnswer: actualWord,
      sourceSentence: sentence,
    });
    usedSentences.add(sentence);
  }

  // Fallback true/false style question if very short text
  if (questions.length === 0 && sentences.length > 0) {
    questions.push({
      id: "q-fallback-1",
      type: "tf",
      prompt: `True or False: This chunk explicitly states — "${sentences[0]}"`,
      options: ["True", "False"],
      correctAnswer: "True",
      sourceSentence: sentences[0],
    });
  }

  return questions;
}

export default function KnowWayPage() {
  const [stage, setStage] = useState<Stage>("input");

  // Input state
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [uploadBusy, setUploadBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chunkMode, setChunkMode] = useState<"auto" | "days">("auto");
  const [targetDays, setTargetDays] = useState(5);

  // Chunking state
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [chunkStart, setChunkStart] = useState(0);
  const [chunkEnd, setChunkEnd] = useState(0); // inclusive
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);

  // Reader state
  const [fontSize, setFontSize] = useState(20);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2); // 1 = slow, 2 = med, 3 = fast
  const [scrollProgress, setScrollProgress] = useState(0);
  const readerRef = useRef<HTMLDivElement | null>(null);

  // Quiz & summary state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [summaryReturnTo, setSummaryReturnTo] = useState<"prompt" | "results">("prompt");
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const chunks = useMemo(
    () => buildChunks(paragraphs, chunkMode, targetDays),
    [paragraphs, chunkMode, targetDays]
  );

  const totalWords = useMemo(
    () => paragraphs.reduce((sum, p) => sum + countWords(p), 0),
    [paragraphs]
  );

  const currentChunkParagraphs = useMemo(
    () => paragraphs.slice(chunkStart, chunkEnd + 1),
    [paragraphs, chunkStart, chunkEnd]
  );

  const currentChunkText = useMemo(
    () => currentChunkParagraphs.join("\n\n"),
    [currentChunkParagraphs]
  );

  const currentChunkWords = useMemo(
    () => countWords(currentChunkText),
    [currentChunkText]
  );

  const selectionPercent = totalWords > 0
    ? Math.round((currentChunkWords / totalWords) * 100)
    : 0;

  const summary = useMemo(
    () => buildSummary(currentChunkText),
    [currentChunkText]
  );

  const selectChunkByIndex = useCallback(
    (idx: number, list: Chunk[]) => {
      if (list.length === 0) return;
      const safe = Math.max(0, Math.min(list.length - 1, idx));
      setActiveChunkIndex(safe);
      setChunkStart(list[safe].startPara);
      setChunkEnd(list[safe].endPara);
      setScrollProgress(0);
      setAutoScroll(false);
    },
    []
  );

  // Start reading from input
  const handleStartReading = () => {
    setErrorMsg(null);
    const parsed = splitIntoParagraphs(rawText);
    if (parsed.length === 0) {
      setErrorMsg("Please paste some text, pick a sample book, or upload a file first.");
      return;
    }
    const built = buildChunks(parsed, chunkMode, targetDays);
    setParagraphs(parsed);
    selectChunkByIndex(0, built);
    setStage("reader");
  };

  // Load sample
  const handleLoadSample = (sample: (typeof SAMPLE_BOOKS)[number]) => {
    setTitle(sample.title);
    setRawText(sample.text);
    setErrorMsg(null);
  };

  // Upload file (.txt, .md directly; .pdf/.docx via Yaksha backend if available)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadBusy(true);

    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".txt") || lower.endsWith(".md")) {
        const text = await file.text();
        setTitle(file.name.replace(/\.(txt|md)$/i, ""));
        setRawText(text);
      } else if (lower.endsWith(".pdf") || lower.endsWith(".docx")) {
        const formData = new FormData();
        formData.append("file", file);
        const apiBase =
          process.env.NEXT_PUBLIC_YAKSHA_API_URL || "/api/yaksha";
        const res = await fetch(`${apiBase}/upload`, {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          throw new Error(
            "PDF/DOCX parsing requires the Yaksha API backend. Please paste the text or upload a .txt / .md file."
          );
        }
        const data = await res.json();
        if (data.full_text) {
          setTitle(data.title || file.name);
          setRawText(data.full_text);
        } else {
          throw new Error(
            "Could not extract text from this file. Please paste the text directly."
          );
        }
      } else {
        setErrorMsg("Supported formats: .txt, .md, .pdf, .docx");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to read file. Try pasting text instead."
      );
    } finally {
      setUploadBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Add / Remove extra paragraph from current chunk
  const handleAddExtra = () => {
    if (chunkEnd < paragraphs.length - 1) {
      setChunkEnd((prev) => prev + 1);
    }
  };

  const handleRemoveExtra = () => {
    if (chunkEnd > chunkStart) {
      setChunkEnd((prev) => prev - 1);
    }
  };

  // Auto-scroll effect
  useEffect(() => {
    if (stage !== "reader" || !autoScroll) return;
    const pixelsPerTick = scrollSpeed === 1 ? 0.6 : scrollSpeed === 2 ? 1.3 : 2.5;
    const interval = window.setInterval(() => {
      window.scrollBy({ top: pixelsPerTick, behavior: "auto" });
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && window.scrollY >= maxScroll - 8) {
        setAutoScroll(false);
      }
    }, 30);
    return () => window.clearInterval(interval);
  }, [stage, autoScroll, scrollSpeed]);

  // Track scroll progress in reader mode
  useEffect(() => {
    if (stage !== "reader") return;
    const onScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(100);
        return;
      }
      const pct = Math.min(100, Math.round((window.scrollY / maxScroll) * 100));
      setScrollProgress(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [stage]);

  // Actions
  const handleFinishForToday = () => {
    setAutoScroll(false);
    setStage("prompt");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartQuiz = () => {
    const generated = generateQuiz(currentChunkText, rawText);
    setQuizQuestions(generated);
    setAnswers({});
    setStage("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSummary = (from: "prompt" | "results") => {
    setSummaryReturnTo(from);
    setStage("summary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitQuiz = () => {
    setStage("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextChunk = () => {
    if (activeChunkIndex < chunks.length - 1) {
      selectChunkByIndex(activeChunkIndex + 1, chunks);
      setStage("reader");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const quizScore = useMemo(() => {
    return quizQuestions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctAnswer ? 1 : 0);
    }, 0);
  }, [quizQuestions, answers]);

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased">
      {/* iOS Translucent Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/portfolio#projects"
              className="inline-flex h-9 items-center gap-1 rounded-full bg-black/[0.05] px-3 text-[13px] font-medium text-[#1C1C1E] active:scale-[0.97] transition-all hover:bg-black/[0.08] shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Portfolio</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/knowway-logo.png"
                alt="KnowWay"
                className="h-8 w-8 object-contain shrink-0"
              />
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-semibold leading-tight tracking-tight text-[#1C1C1E]">
                  KnowWay
                </h1>
                <p className="truncate text-[11px] text-[#636366]">
                  Chunked Reader · Active Recall
                </p>
              </div>
            </div>
          </div>

          {stage !== "input" && (
            <button
              onClick={() => {
                setAutoScroll(false);
                setStage("input");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/[0.05] px-3 text-[12px] font-medium text-[#1C1C1E] active:scale-[0.97] transition-all hover:bg-black/[0.08] shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Change Book</span>
            </button>
          )}
        </div>

        {/* Reading progress bar */}
        {stage === "reader" && (
          <div className="h-[3px] w-full bg-black/[0.05]">
            <div
              className="h-full bg-gradient-to-r from-[#FF2D55] to-[#FF6482] transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        )}
      </header>

      <main className="mx-auto max-w-4xl px-3.5 py-5 sm:px-6 sm:py-8 pb-24 sm:pb-10">
        {/* ================= STAGE 1: INPUT (Yaksha AI Style) ================= */}
        {stage === "input" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <img
                src="/knowway-logo.png"
                alt="KnowWay logo"
                className="mx-auto h-20 w-20 object-contain"
              />
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Read Smarter, One Chunk at a Time
              </h2>
              <p className="mx-auto max-w-xl text-sm text-slate-600">
                Upload a document or paste text. KnowWay automatically divides it into
                comfortable daily reading chunks, then quizzes you to lock in memory.
              </p>
            </div>

            {/* Sample Books */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-slate-500">Try a sample:</span>
              {SAMPLE_BOOKS.map((sample) => (
                <button
                  key={sample.label}
                  onClick={() => handleLoadSample(sample)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-pink-300 hover:bg-pink-50 transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Input Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              {/* File Upload */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Upload Book / Document
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-5 text-center hover:border-pink-300 hover:bg-pink-50/30 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.pdf,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {uploadBusy ? (
                    <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin text-pink-500" />
                      Reading file...
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <FileUp className="mx-auto h-6 w-6 text-pink-500" />
                      <p className="text-sm font-medium text-slate-700">
                        Click to upload a file
                      </p>
                      <p className="text-xs text-slate-500">
                        Supports .txt, .md (instant) · .pdf, .docx (via Yaksha backend)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Title (Optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Atomic Habits — Chapter 1"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                />
              </div>

              {/* Paste Text */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Or Paste Text
                  </label>
                  <span className="text-xs text-slate-400">
                    {countWords(rawText)} words
                  </span>
                </div>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  rows={8}
                  placeholder="Paste a chapter, article, or study notes here..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                />
              </div>

              {/* Chunking Strategy */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    How should KnowWay divide it?
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                    <button
                      onClick={() => setChunkMode("auto")}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        chunkMode === "auto"
                          ? "bg-pink-500 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Auto Chunks
                    </button>
                    <button
                      onClick={() => setChunkMode("days")}
                      className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        chunkMode === "days"
                          ? "bg-pink-500 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      Finish in N Days
                    </button>
                  </div>
                </div>

                {chunkMode === "days" ? (
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
                    <span>Finish reading in</span>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={targetDays}
                      onChange={(e) => setTargetDays(Math.max(1, Number(e.target.value) || 1))}
                      className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-center font-semibold outline-none focus:border-pink-400"
                    />
                    <span>days</span>
                    {rawText.trim() && (
                      <span className="text-xs text-slate-500">
                        (~{Math.ceil(countWords(rawText) / Math.max(1, targetDays))} words / day)
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Automatically splits into comfortable reading chunks. You can add or remove
                    paragraphs inside the reader anytime.
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                onClick={handleStartReading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-pink-600 hover:to-rose-600 transition-all"
              >
                <BookOpen className="h-4 w-4" />
                Start Reading
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 2: READER ================= */}
        {stage === "reader" && (
          <div className="space-y-6">
            {/* Selection Banner */}
            <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-pink-600">
                    {title || "Your Reading"} · Chunk {activeChunkIndex + 1} of {chunks.length}
                  </p>
                  <p className="text-sm text-slate-700">
                    Selected paragraphs <strong>{chunkStart + 1}–{chunkEnd + 1}</strong> of{" "}
                    <strong>{paragraphs.length}</strong> ({currentChunkWords} words ·{" "}
                    <strong>{selectionPercent}%</strong> of book)
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => selectChunkByIndex(activeChunkIndex - 1, chunks)}
                    disabled={activeChunkIndex === 0}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    title="Previous chunk"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => selectChunkByIndex(activeChunkIndex + 1, chunks)}
                    disabled={activeChunkIndex >= chunks.length - 1}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    title="Next chunk"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Adjust chunk + Reader controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Chunk size:</span>
                  <button
                    onClick={handleRemoveExtra}
                    disabled={chunkEnd <= chunkStart}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Minus className="h-3 w-3" />
                    Remove Extra
                  </button>
                  <button
                    onClick={handleAddExtra}
                    disabled={chunkEnd >= paragraphs.length - 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                    Add Extra
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Font size */}
                  <div className="flex items-center gap-1.5">
                    <Type className="h-3.5 w-3.5 text-slate-500" />
                    <button
                      onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                      className="rounded border border-slate-200 px-1.5 py-0.5 text-xs hover:bg-slate-50"
                    >
                      A-
                    </button>
                    <span className="text-xs text-slate-500 w-7 text-center">
                      {fontSize}
                    </span>
                    <button
                      onClick={() => setFontSize((s) => Math.min(28, s + 2))}
                      className="rounded border border-slate-200 px-1.5 py-0.5 text-xs hover:bg-slate-50"
                    >
                      A+
                    </button>
                  </div>

                  {/* Auto-scroll */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setAutoScroll((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        autoScroll
                          ? "bg-pink-500 text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {autoScroll ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          Pause Scroll
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          Auto Scroll
                        </>
                      )}
                    </button>
                    <select
                      value={scrollSpeed}
                      onChange={(e) => setScrollSpeed(Number(e.target.value))}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                    >
                      <option value={1}>Slow</option>
                      <option value={2}>Medium</option>
                      <option value={3}>Fast</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Reader Content */}
            <article
              ref={readerRef}
              className="rounded-2xl border border-slate-200/80 bg-[#fffdf9] px-6 py-8 sm:px-12 sm:py-12 shadow-sm space-y-6"
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: 1.85,
              }}
            >
              {currentChunkParagraphs.map((para, i) => (
                <p key={i} className="text-slate-800 tracking-[0.005em]">
                  {para}
                </p>
              ))}
            </article>

            {/* End of Chunk / Finish for Today */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-3">
              <p className="text-sm font-medium text-slate-600">
                Done reading this section?
              </p>
              <button
                onClick={handleFinishForToday}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:from-pink-600 hover:to-rose-600 transition-all"
              >
                <CheckCircle2 className="h-4 w-4" />
                Finish for Today
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 3: READY PROMPT ================= */}
        {stage === "prompt" && (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-6">
            <img
              src="/knowway-logo.png"
              alt="KnowWay"
              className="mx-auto h-16 w-16 object-contain"
            />
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">
                Ready for a Quick Quiz?
              </h2>
              <p className="text-sm text-slate-600">
                You just read <strong>{currentChunkWords} words</strong> (paragraphs{" "}
                {chunkStart + 1}–{chunkEnd + 1}). Would you like to test your memory with a
                questionnaire, or read a summary first?
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleStartQuiz}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-pink-600 hover:to-rose-600"
              >
                <HelpCircle className="h-4 w-4" />
                Start Questionnaire
              </button>
              <button
                onClick={() => handleOpenSummary("prompt")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Sparkles className="h-4 w-4 text-pink-500" />
                Summarize First
              </button>
            </div>

            <button
              onClick={() => setStage("reader")}
              className="text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              ← Back to Reader
            </button>
          </div>
        )}

        {/* ================= STAGE 4: SUMMARY ================= */}
        {stage === "summary" && (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-pink-600">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-xl font-bold text-slate-900">Chunk Summary</h2>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Key Takeaways
              </p>
              <ul className="space-y-2.5">
                {summary.points.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-100 text-[11px] font-bold text-pink-700">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {summary.keywords.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Core Terms
                </p>
                <div className="flex flex-wrap gap-2">
                  {summary.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              {summaryReturnTo === "prompt" ? (
                <>
                  <button
                    onClick={() => setStage("reader")}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                  >
                    ← Back to Reader
                  </button>
                  <button
                    onClick={handleStartQuiz}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-pink-600 hover:to-rose-600"
                  >
                    Start Questionnaire
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setStage("results")}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                  >
                    ← Back to Quiz Results
                  </button>
                  {activeChunkIndex < chunks.length - 1 && (
                    <button
                      onClick={handleNextChunk}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-pink-600 hover:to-rose-600"
                    >
                      Next Chunk
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ================= STAGE 5: QUIZ ================= */}
        {stage === "quiz" && (
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Memory Check ({quizQuestions.length} Questions)
              </h2>
              <button
                onClick={() => handleOpenSummary("prompt")}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-pink-600 hover:text-pink-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                View Summary
              </button>
            </div>

            {quizQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Question {idx + 1}
                </p>
                <p className="text-base leading-relaxed text-slate-800">{q.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                        }
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                          selected
                            ? "border-pink-500 bg-pink-50 text-pink-700"
                            : "border-slate-200 bg-slate-50/50 text-slate-700 hover:border-pink-300"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmitQuiz}
              className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-pink-600 hover:to-rose-600"
            >
              Submit Answers
            </button>
          </div>
        )}

        {/* ================= STAGE 6: RESULTS ================= */}
        {stage === "results" && (
          <div className="mx-auto max-w-2xl space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-pink-600">
                Quiz Complete
              </p>
              <h2 className="text-3xl font-bold text-slate-900">
                {quizScore} / {quizQuestions.length}
              </h2>
              <p className="text-sm text-slate-600">
                {quizScore === quizQuestions.length
                  ? "Perfect recall! You mastered this chunk."
                  : quizScore >= Math.ceil(quizQuestions.length / 2)
                  ? "Great job! Review any missed items below."
                  : "Good effort! Check the summary and try again."}
              </p>
            </div>

            <div className="space-y-3">
              {quizQuestions.map((q, idx) => {
                const userAns = answers[q.id];
                const isRight = userAns === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      isRight
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-rose-200 bg-rose-50/40"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                      )}
                      <div className="space-y-1 text-sm">
                        <p className="font-medium text-slate-800">
                          {idx + 1}. {q.prompt}
                        </p>
                        <p className="text-xs text-slate-600">
                          Your answer:{" "}
                          <strong className={isRight ? "text-emerald-700" : "text-rose-700"}>
                            {userAns || "Not answered"}
                          </strong>
                          {!isRight && (
                            <>
                              {" "}
                              · Correct:{" "}
                              <strong className="text-emerald-700">
                                {q.correctAnswer}
                              </strong>
                            </>
                          )}
                        </p>
                        <p className="text-xs text-slate-500 italic">
                          Source: “{q.sourceSentence}”
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => handleOpenSummary("results")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Sparkles className="h-4 w-4 text-pink-500" />
                View Summary
              </button>
              <button
                onClick={handleStartQuiz}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Retake Quiz
              </button>
              {activeChunkIndex < chunks.length - 1 && (
                <button
                  onClick={handleNextChunk}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-pink-600 hover:to-rose-600"
                >
                  Continue to Next Chunk
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer Credits (iOS Grouped Card) */}
        <footer className="mt-8 rounded-[22px] border border-black/[0.05] bg-white px-5 py-4 text-[12px] text-[#636366] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <span>
              KnowWay — Made by{" "}
              <Link
                href="/portfolio"
                className="font-medium text-[#FF2D55] hover:underline"
              >
                Prasad Jatkar
              </Link>
            </span>
            <span>© {currentYear} Prasad Jatkar</span>
          </div>
        </footer>
      </main>

      {/* Mobile iOS-style Floating Reader Dock */}
      {stage === "reader" && (
        <div className="fixed bottom-4 left-3.5 right-3.5 z-40 sm:hidden">
          <div className="flex items-center justify-between gap-2 rounded-full border border-black/[0.08] bg-white/90 px-2.5 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl">
            <button
              onClick={() => setFontSize((s) => Math.max(16, s - 2))}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.05] text-[13px] font-semibold text-[#1C1C1E] active:scale-95"
              aria-label="Decrease font size"
            >
              A-
            </button>
            <button
              onClick={() => setFontSize((s) => Math.min(28, s + 2))}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.05] text-[13px] font-semibold text-[#1C1C1E] active:scale-95"
              aria-label="Increase font size"
            >
              A+
            </button>
            <button
              onClick={() => setAutoScroll((v) => !v)}
              className={`flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold active:scale-95 transition-all ${
                autoScroll
                  ? "bg-[#FF2D55] text-white"
                  : "bg-black/[0.05] text-[#1C1C1E]"
              }`}
            >
              {autoScroll ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Scroll
                </>
              )}
            </button>
            <button
              onClick={handleFinishForToday}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF2D55] to-[#FF6482] px-4 text-[13px] font-semibold text-white shadow-sm active:scale-95"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Finish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
