"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  GitBranch,
  Globe2,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  Menu,
  Mic,
  Milestone,
  Quote,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
  Users,
  X,
} from "lucide-react";

interface AncestorNode {
  id: string;
  generation: string;
  relation: string;
  name: string;
  era: string;
  origin: string;
  occupation: string;
  migration: string;
  story: string;
  tradition: string;
  symbol: string;
  accent: string;
}

const SAMPLE_LINEAGE: AncestorNode[] = [
  {
    id: "gen-1",
    generation: "Generation I · Roots",
    relation: "Paternal Great-Grandfather",
    name: "Shri Raghunathrao Heritage Line",
    era: "1898 – 1974",
    origin: "Satara District, Maharashtra",
    occupation: "Village Scholar & Land Steward",
    migration: "Satara → Pune Valley (1936)",
    story:
      "Preserved handwritten family ledgers, folk proverbs, and seasonal harvest calendars that anchored three generations during rapid social change.",
    tradition: "Annual monsoon family gathering & handwritten chronicle entries",
    symbol: "📜",
    accent: "from-amber-800 to-amber-600",
  },
  {
    id: "gen-2",
    generation: "Generation II · Resilience",
    relation: "Maternal Grandmother",
    name: "Smt. Savitribai Lineage",
    era: "1928 – 2009",
    origin: "Kolhapur & Wai Region",
    occupation: "Educator & Oral Storyteller",
    migration: "Wai → Pune → Mumbai Corridor",
    story:
      "Known across the extended family for recording lullabies, medicinal spice recipes, and stories of resilience passed down through voice and memory.",
    tradition: "Festive copper-vessel heirloom recipes & blessing songs",
    symbol: "🪔",
    accent: "from-emerald-800 to-teal-600",
  },
  {
    id: "gen-3",
    generation: "Generation III · Builders",
    relation: "Parents & Mentors",
    name: "Modern Family Bridge",
    era: "1962 – Present",
    origin: "Pune Heritage Quarters",
    occupation: "Engineers, Educators & Community Builders",
    migration: "Regional Roots → Global Cities",
    story:
      "Digitized decaying photo albums, bridged rural ancestral villages with urban life, and kept family festivals alive across continents.",
    tradition: "Sunday family calls & cross-city reunion archives",
    symbol: "🏛️",
    accent: "from-stone-700 to-amber-700",
  },
  {
    id: "gen-4",
    generation: "Generation IV · Future",
    relation: "Younger & Upcoming Generations",
    name: "Living Archive Keepers",
    era: "1998 – Onwards",
    origin: "Global Diaspora & Homeland",
    occupation: "Technologists, Creators & Custodians",
    migration: "Connected Worldwide via BTG",
    story:
      "Combining modern interactive timelines, voice memos, and verified family trees so future descendants never lose touch with where they began.",
    tradition: "Digital memory capsules & living biography updates",
    symbol: "🌱",
    accent: "from-amber-600 to-emerald-700",
  },
];

type FeatureCategory = "All" | "Lineage" | "Archives" | "Privacy";

interface FeatureItem {
  title: string;
  category: Exclude<FeatureCategory, "All">;
  description: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FEATURES: FeatureItem[] = [
  {
    title: "Interactive Multi-Gen Family Tree",
    category: "Lineage",
    description:
      "Zoomable visual lineage graphs connecting maternal, paternal, and extended branches with relationship paths at a glance.",
    tag: "Visual Graph",
    icon: GitBranch,
  },
  {
    title: "Oral History & Voice Capsules",
    category: "Archives",
    description:
      "Record grandparents' stories, regional accents, and folklore directly beside their timeline milestones before memories fade.",
    tag: "Audio Heritage",
    icon: Mic,
  },
  {
    title: "Ancestral Migration & Origin Maps",
    category: "Lineage",
    description:
      "Trace ancestral hometowns, historical migrations, and cultural roots across decades on an interactive geographic timeline.",
    tag: "Geo History",
    icon: Globe2,
  },
  {
    title: "Heirloom, Photo & Document Vault",
    category: "Archives",
    description:
      "High-clarity archival storage for vintage photographs, handwritten letters, birth records, and scanned family keepsakes.",
    tag: "Smart Vault",
    icon: ImageIcon,
  },
  {
    title: "Chronological Heritage Timeline",
    category: "Lineage",
    description:
      "View family milestones alongside historical eras so descendants understand the world their ancestors lived and thrived in.",
    tag: "Era Context",
    icon: History,
  },
  {
    title: "Private Family-Only Circles",
    category: "Privacy",
    description:
      "Invite-only access controls ensure sensitive family trees, living member profiles, and private archives stay strictly within the family.",
    tag: "Zero Public Leaks",
    icon: Lock,
  },
];

const BENEFITS = [
  {
    title: "Preserves Fading Oral Memories",
    detail:
      "Captures priceless wisdom, struggles, and life stories from elders in structured biographies and audio notes before time erases them.",
    metric: "100+ Years Preserved",
    icon: ScrollText,
  },
  {
    title: "Connects Younger Generations to Roots",
    detail:
      "Transforms scattered family names into relatable human journeys, helping children understand their identity, heritage, and values.",
    metric: "Cross-Gen Bond",
    icon: HeartHandshake,
  },
  {
    title: "Single Verified Source of Truth",
    detail:
      "Eliminates fragmented WhatsApp forwards and lost albums by organizing dates, places, relationships, and artifacts in one clean hub.",
    metric: "Unified Archive",
    icon: Search,
  },
  {
    title: "Built for Dignity & Privacy",
    detail:
      "Unlike public social networks, BTG treats family lineage as sacred data with role-based permissions for elders, contributors, and viewers.",
    metric: "Encrypted Circles",
    icon: ShieldCheck,
  },
];

const ROADMAP = [
  {
    phase: "Phase 1 · Current",
    title: "Concept Architecture & Lineage Schema",
    status: "In Progress",
    points: [
      "Designing adaptive multi-generation tree rendering for desktop & mobile",
      "Structuring ancestor biography, migration, and cultural tradition cards",
      "Crafting warm archival UI/UX with accessible typography",
    ],
  },
  {
    phase: "Phase 2 · Next",
    title: "Interactive Story Vault & Media Capsules",
    status: "Planned",
    points: [
      "Photo restoration tagging & handwritten letter annotations",
      "Elder voice-story recording prompts & guided interview templates",
      "Chronological era-comparison timeline engine",
    ],
  },
  {
    phase: "Phase 3 · Launch",
    title: "Private Family Collaboration Circles",
    status: "Upcoming",
    points: [
      "Invite-only family workspaces with contributor approvals",
      "Exportable printable Family Heritage Book (PDF)",
      "Offline-ready archival viewing for family reunions",
    ],
  },
];

export default function BTGProjectPage() {
  const [selectedAncestorId, setSelectedAncestorId] = useState<string>(
    SAMPLE_LINEAGE[0].id
  );
  const [featureFilter, setFeatureFilter] = useState<FeatureCategory>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [interestChoice, setInterestChoice] = useState<string>("Family Tree Builder");
  const [notifySubmitted, setNotifySubmitted] = useState(false);

  const selectedAncestor =
    SAMPLE_LINEAGE.find((a) => a.id === selectedAncestorId) || SAMPLE_LINEAGE[0];

  const filteredFeatures =
    featureFilter === "All"
      ? FEATURES
      : FEATURES.filter((f) => f.category === featureFilter);

  return (
    <div
      className="min-h-screen text-[#231710] selection:bg-amber-200 selection:text-amber-950"
      style={{
        background:
          "radial-gradient(circle at 12% 10%, rgba(217,119,6,0.12), transparent 40%), radial-gradient(circle at 88% 18%, rgba(22,101,52,0.10), transparent 42%), linear-gradient(180deg, #FBF7F0 0%, #F5EDE0 52%, #FBF7F0 100%)",
      }}
    >
      {/* Top Glass Navigation */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 pt-3">
        <nav className="max-w-6xl mx-auto rounded-2xl bg-[#FFFDF9]/85 backdrop-blur-md border border-amber-900/15 shadow-lg shadow-amber-950/5 px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/portfolio#projects"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/5 hover:bg-amber-950/10 text-amber-950 text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Portfolio</span>
              </Link>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-800 to-emerald-800 text-amber-50 flex items-center justify-center shadow-md shrink-0">
                  <Trees className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-base sm:text-lg tracking-tight text-amber-950 truncate">
                      BTG
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                      Upcoming
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-900/70 hidden sm:block truncate">
                    Bridging The Generations · Ancestors &amp; Family History
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-5 text-sm font-medium text-amber-950/80">
              <a href="#overview" className="hover:text-amber-700 transition-colors">
                Overview
              </a>
              <a href="#lineage" className="hover:text-amber-700 transition-colors">
                Lineage Demo
              </a>
              <a href="#features" className="hover:text-amber-700 transition-colors">
                Features
              </a>
              <a href="#benefits" className="hover:text-amber-700 transition-colors">
                Benefits
              </a>
              <a href="#roadmap" className="hover:text-amber-700 transition-colors">
                Roadmap
              </a>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-amber-900/15 bg-amber-50 text-amber-950"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-3 pt-3 border-t border-amber-900/10 grid grid-cols-2 gap-2 text-sm font-medium">
              {[
                { label: "Overview", href: "#overview" },
                { label: "Lineage Demo", href: "#lineage" },
                { label: "Features", href: "#features" },
                { label: "Benefits", href: "#benefits" },
                { label: "Roadmap", href: "#roadmap" },
                { label: "Home", href: "/" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl bg-amber-950/5 hover:bg-amber-950/10 text-amber-950"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        {/* Hero Section */}
        <section id="overview" className="pt-8 sm:pt-14 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-900 text-amber-50 text-xs font-bold uppercase tracking-wider shadow-sm">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  Upcoming Project · Concept &amp; Blueprint
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-900/10 text-emerald-900 border border-emerald-800/20 text-xs font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  Informative Heritage Platform
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-[#1E130C]">
                BTG — Preserve Your{" "}
                <span className="bg-gradient-to-r from-amber-800 via-amber-600 to-emerald-800 bg-clip-text text-transparent">
                  Ancestors &amp; Family History
                </span>
              </h1>

              <p className="text-base sm:text-lg text-amber-950/75 leading-relaxed max-w-2xl">
                Every family carries centuries of untold stories, migrations, values,
                and resilience. <strong>BTG (Bridging The Generations)</strong> is an
                upcoming digital heritage sanctuary designed to document ancestors,
                connect multi-generational lineages, and keep family history alive for
                generations to come.
              </p>

              {/* Quick info pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {[
                  { icon: Trees, label: "Lineage Trees", sub: "Multi-Gen Map" },
                  { icon: BookOpen, label: "Biographies", sub: "Oral & Written" },
                  { icon: MapPin, label: "Homelands", sub: "Migration Trails" },
                  { icon: ShieldCheck, label: "Private Vault", sub: "Family Circles" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white/80 backdrop-blur-sm border border-amber-900/10 p-3.5 shadow-sm hover:-translate-y-0.5 transition-transform"
                    >
                      <Icon className="w-5 h-5 text-amber-700 mb-2" />
                      <p className="text-xs sm:text-sm font-bold text-amber-950">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-amber-900/65">{item.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#lineage"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-800 to-emerald-800 text-white font-semibold shadow-lg shadow-amber-900/20 hover:shadow-xl hover:scale-[1.02] transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  Try Interactive Lineage Preview
                </a>
                <a
                  href="#roadmap"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/85 border border-amber-900/20 text-amber-950 font-semibold hover:bg-amber-50 transition-colors"
                >
                  <Milestone className="w-4 h-4 text-amber-700" />
                  Upcoming Roadmap
                </a>
              </div>
            </div>

            {/* Right Heritage Emblem Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-gradient-to-br from-[#2B1910] via-[#3E2417] to-[#133828] text-amber-50 p-6 sm:p-8 shadow-2xl border border-amber-500/25 overflow-hidden">
                <div
                  className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-amber-500/15 blur-2xl pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none"
                  aria-hidden="true"
                />

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
                      <Compass className="w-4 h-4" /> Heritage Blueprint
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold">
                      Upcoming · v1.0
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/30 to-emerald-500/30 border border-amber-300/30 flex items-center justify-center text-3xl shadow-inner">
                      🌳
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        Living Family Chronicle
                      </h2>
                      <p className="text-xs text-amber-200/80 mt-0.5">
                        Connecting roots, stories &amp; descendants
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 bg-black/25 rounded-2xl p-4 border border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-200/80 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-amber-400" /> Target Scope
                      </span>
                      <span className="font-semibold text-white">
                        Multi-Generational Families
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-200/80 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-emerald-400" /> Core Content
                      </span>
                      <span className="font-semibold text-white">
                        Ancestors, History &amp; Traditions
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-200/80 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-amber-300" /> Build Stage
                      </span>
                      <span className="font-semibold text-amber-300">
                        Design &amp; Discovery
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-white/10 flex items-center justify-between text-xs text-amber-100/80">
                    <span>PC &amp; Mobile Heritage Reader</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Interactive Preview Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Lineage Preview */}
        <section id="lineage" className="py-10">
          <div className="rounded-3xl bg-white/80 backdrop-blur-md border border-amber-900/15 shadow-xl p-5 sm:p-8 lg:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700 mb-2">
                  <GitBranch className="w-3.5 h-3.5" /> Interactive Concept Demo
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-amber-950">
                  Explore a Sample Ancestral Lineage
                </h2>
                <p className="text-sm sm:text-base text-amber-950/70 mt-1">
                  Tap any generation node below to inspect how BTG organizes ancestor
                  biographies, migrations, and cultural memories.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/80 text-amber-900 text-xs font-semibold self-start md:self-auto">
                <Sparkles className="w-3.5 h-3.5" /> Sample Heritage Data
              </span>
            </div>

            {/* Generation Selector Nodes */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
              {SAMPLE_LINEAGE.map((node, index) => {
                const active = node.id === selectedAncestor.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedAncestorId(node.id)}
                    className={`text-left rounded-2xl p-4 border transition-all duration-200 cursor-pointer ${
                      active
                        ? "bg-gradient-to-br from-amber-900 to-emerald-900 text-white border-transparent shadow-lg scale-[1.01]"
                        : "bg-[#FBF7F0] hover:bg-amber-50 text-amber-950 border-amber-900/15"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{node.symbol}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          active
                            ? "bg-white/20 text-amber-100"
                            : "bg-amber-900/10 text-amber-800"
                        }`}
                      >
                        Gen 0{index + 1}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-semibold ${
                        active ? "text-amber-200" : "text-amber-700"
                      }`}
                    >
                      {node.era}
                    </p>
                    <p className="text-sm font-bold mt-0.5 line-clamp-1">
                      {node.relation}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Ancestor Dossier */}
            <div className="rounded-2xl bg-[#FBF7F0] border border-amber-900/15 p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedAncestor.accent} text-white flex items-center justify-center text-3xl shadow-md shrink-0`}
                  >
                    {selectedAncestor.symbol}
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                      {selectedAncestor.generation}
                    </p>
                    <h3 className="text-xl font-extrabold text-amber-950">
                      {selectedAncestor.name}
                    </h3>
                    <p className="text-xs font-medium text-amber-900/70">
                      {selectedAncestor.relation} · {selectedAncestor.era}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <div className="flex items-start gap-2.5 text-sm">
                    <MapPin className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-amber-950">Origin: </span>
                      <span className="text-amber-950/75">{selectedAncestor.origin}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm">
                    <Award className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-amber-950">Role &amp; Legacy: </span>
                      <span className="text-amber-950/75">
                        {selectedAncestor.occupation}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm">
                    <Compass className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-amber-950">Migration Trail: </span>
                      <span className="text-amber-950/75">
                        {selectedAncestor.migration}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl bg-white p-5 border border-amber-900/10 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2 flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5" /> Preserved Family Story
                  </p>
                  <p className="text-sm sm:text-base text-amber-950/85 leading-relaxed">
                    {selectedAncestor.story}
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-950/5 p-4 border border-emerald-900/15 flex items-start gap-3">
                  <HeartHandshake className="w-5 h-5 text-emerald-800 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                      Cultural Tradition Carried Forward
                    </p>
                    <p className="text-sm text-emerald-950/85 mt-0.5">
                      {selectedAncestor.tradition}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Planned Features */}
        <section id="features" className="py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Planned Capabilities
              </p>
              <h2 className="text-2xl sm:text-4xl font-black text-amber-950">
                Core Features Coming to BTG
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["All", "Lineage", "Archives", "Privacy"] as FeatureCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFeatureFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      featureFilter === cat
                        ? "bg-amber-900 text-white shadow"
                        : "bg-white/80 text-amber-900 border border-amber-900/15 hover:bg-amber-50"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl bg-white/85 backdrop-blur-sm border border-amber-900/12 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-emerald-100 text-amber-900 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-amber-950/5 text-amber-900 text-[11px] font-bold">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-amber-950 mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-amber-950/75 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-2">
              Why BTG Matters
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-amber-950">
              Meaningful Benefits for Every Family
            </h2>
            <p className="text-sm sm:text-base text-amber-950/70 mt-2">
              Built not just as a database of names, but as an emotional bridge between
              elders, parents, and future generations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white/90 border border-amber-900/12 p-6 sm:p-7 shadow-sm flex items-start gap-4 hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-800 to-emerald-800 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-lg font-bold text-amber-950">{item.title}</h3>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                        {item.metric}
                      </span>
                    </div>
                    <p className="text-sm text-amber-950/75 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming Roadmap & Early Interest */}
        <section id="roadmap" className="py-10 space-y-8">
          <div className="rounded-3xl bg-white/85 border border-amber-900/15 p-6 sm:p-9 shadow-md">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Upcoming Build Timeline
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-amber-950">
                BTG Development Roadmap
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ROADMAP.map((stage, idx) => (
                <div
                  key={stage.phase}
                  className="rounded-2xl bg-[#FBF7F0] border border-amber-900/12 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        {stage.phase}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          idx === 0
                            ? "bg-amber-200 text-amber-950"
                            : "bg-amber-900/10 text-amber-900"
                        }`}
                      >
                        {stage.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-amber-950 mb-3">
                      {stage.title}
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-amber-950/75">
                      {stage.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Preview Interest Box */}
          <div className="rounded-3xl bg-gradient-to-r from-[#2C1810] via-[#4A2817] to-[#143D2B] text-white p-6 sm:p-10 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-amber-200 mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Upcoming Release Feedback
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mb-2">
                Interested in BTG&apos;s Full Launch?
              </h2>
              <p className="text-sm sm:text-base text-amber-100/80">
                Select which heritage module you are most excited to explore first, or
                head back to browse more projects in Prasad&apos;s portfolio.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {[
                  "Family Tree Builder",
                  "Oral Audio Stories",
                  "Migration Maps",
                  "Heirloom Vault",
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setInterestChoice(opt);
                      setNotifySubmitted(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      interestChoice === opt
                        ? "bg-amber-400 text-amber-950"
                        : "bg-white/10 text-amber-100 hover:bg-white/20"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setNotifySubmitted(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold shadow-lg cursor-pointer transition-all"
              >
                {notifySubmitted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Noted: {interestChoice}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Vote for {interestChoice}
                  </>
                )}
              </button>
              <Link
                href="/portfolio#projects"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition-all"
              >
                Back to Portfolio <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-amber-900/10 py-6 text-center text-xs sm:text-sm text-amber-950/65">
        BTG (Bridging The Generations) · Upcoming Project Concept by{" "}
        <Link href="/portfolio" className="font-semibold text-amber-800 hover:underline">
          Prasad Jatkar
        </Link>
      </footer>
    </div>
  );
}
