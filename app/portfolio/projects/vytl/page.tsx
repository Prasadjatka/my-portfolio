"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlarmClock,
  Apple,
  ArrowLeft,
  ArrowRight,
  Award,
  BatteryCharging,
  BedDouble,
  Bolt,
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  HeartPulse,
  Layers,
  Menu,
  MoonStar,
  Plus,
  Minus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  Utensils,
  X,
  Zap,
} from "lucide-react";

type TrackerTab = "motivation" | "schedule" | "diet" | "sleep";

interface DayPlan {
  day: string;
  short: string;
  focus: string;
  duration: string;
  intensity: string;
  calories: string;
  exercises: string[];
  color: string;
}

const WEEKLY_SCHEDULE: DayPlan[] = [
  {
    day: "Monday",
    short: "Mon",
    focus: "Upper Body Strength",
    duration: "45 min",
    intensity: "High",
    calories: "380 kcal",
    exercises: ["Push-Ups & Bench Press", "Pull-Ups / Rows", "Shoulder Mobility"],
    color: "from-emerald-500 to-cyan-500",
  },
  {
    day: "Tuesday",
    short: "Tue",
    focus: "Zone-2 Cardio & Core",
    duration: "35 min",
    intensity: "Moderate",
    calories: "310 kcal",
    exercises: ["Brisk Jog / Cycling", "Plank Variations", "Breathwork Cool-down"],
    color: "from-cyan-500 to-blue-500",
  },
  {
    day: "Wednesday",
    short: "Wed",
    focus: "Active Mobility & Yoga",
    duration: "30 min",
    intensity: "Recovery",
    calories: "160 kcal",
    exercises: ["Hip & Spine Flow", "Hamstring Decompression", "Guided Stretching"],
    color: "from-teal-500 to-emerald-400",
  },
  {
    day: "Thursday",
    short: "Thu",
    focus: "Lower Body Power",
    duration: "50 min",
    intensity: "High",
    calories: "420 kcal",
    exercises: ["Squats & Lunges", "Romanian Deadlifts", "Calf & Ankle Stability"],
    color: "from-amber-500 to-orange-500",
  },
  {
    day: "Friday",
    short: "Fri",
    focus: "HIIT Metabolic Sprint",
    duration: "28 min",
    intensity: "Peak",
    calories: "360 kcal",
    exercises: ["Tabata Intervals", "Kettlebell Swings", "Jump Rope Finisher"],
    color: "from-rose-500 to-amber-500",
  },
  {
    day: "Saturday",
    short: "Sat",
    focus: "Outdoor Endurance Walk",
    duration: "60 min",
    intensity: "Moderate",
    calories: "290 kcal",
    exercises: ["Sunlight Morning Walk", "Light Core Activation", "Post-Walk Hydration"],
    color: "from-emerald-400 to-teal-500",
  },
  {
    day: "Sunday",
    short: "Sun",
    focus: "Deep Sleep & Full Reset",
    duration: "Rest Day",
    intensity: "Restore",
    calories: "Recovery",
    exercises: ["Digital Sunset at 10 PM", "Meal Prep for Week", "Gratitude & Streak Review"],
    color: "from-indigo-500 to-purple-500",
  },
];

const MOTIVATIONS = [
  {
    quote: "Small daily wins compound into unstoppable vitality.",
    tag: "Consistency Mindset",
    action: "Complete a 15-minute movement block today to protect your 14-day streak.",
  },
  {
    quote: "Recovery is not a pause from progress — it is where strength is built.",
    tag: "Sleep & Recovery",
    action: "Dim screens 45 minutes before bed to boost deep restorative sleep.",
  },
  {
    quote: "Fuel your body with intention, not guilt.",
    tag: "Balanced Nutrition",
    action: "Pair complex carbs with lean protein in your post-workout meal.",
  },
];

const FEATURES = [
  {
    title: "Daily Motivation Engine",
    tag: "Mindset & Streaks",
    description:
      "Context-aware nudges, streak milestones, micro-challenges, and uplifting mindset cards that keep momentum alive on low-energy days.",
    icon: Flame,
    accent: "text-amber-400 bg-amber-500/15 border-amber-400/25",
  },
  {
    title: "Adaptive Workout Schedules",
    tag: "Smart Planning",
    description:
      "Flexible weekly training blocks that automatically adjust intensity based on your sleep score, soreness, and daily calendar.",
    icon: CalendarDays,
    accent: "text-emerald-400 bg-emerald-500/15 border-emerald-400/25",
  },
  {
    title: "Diet, Macros & Hydration",
    tag: "Precision Fuel",
    description:
      "Visual protein, carb, and healthy-fat balance alongside meal timing suggestions and one-tap daily water intake tracking.",
    icon: Utensils,
    accent: "text-cyan-400 bg-cyan-500/15 border-cyan-400/25",
  },
  {
    title: "Sleep & Circadian Insights",
    tag: "Deep Recovery",
    description:
      "Track bedtime consistency, sleep duration, deep/REM balance, and morning readiness so workouts match your real recovery.",
    icon: MoonStar,
    accent: "text-indigo-400 bg-indigo-500/15 border-indigo-400/25",
  },
  {
    title: "Habit & Energy Check-Ins",
    tag: "Holistic View",
    description:
      "Log mood, focus, steps, and screen-free wind-down habits in seconds to uncover what truly drives your peak performance.",
    icon: Activity,
    accent: "text-teal-400 bg-teal-500/15 border-teal-400/25",
  },
  {
    title: "Milestone Trophies & Trends",
    tag: "Visual Progress",
    description:
      "Clean weekly heatmaps and achievement badges celebrate consistency across fitness, nutrition, and sleep together.",
    icon: Trophy,
    accent: "text-rose-400 bg-rose-500/15 border-rose-400/25",
  },
];

const BENEFITS = [
  {
    title: "One Unified Health Hub",
    detail:
      "Stops app-hopping between separate workout timers, calorie logs, sleep alarms, and habit trackers — everything talks to each other.",
    badge: "All-in-One OS",
    icon: Layers,
  },
  {
    title: "Burnout-Free Consistency",
    detail:
      "Instead of punishing missed days, Vytl scales workouts down to mobility or recovery walks when sleep drops, keeping streaks sustainable.",
    badge: "Smart Adaptation",
    icon: HeartPulse,
  },
  {
    title: "Actionable Sleep-to-Diet Synergy",
    detail:
      "Connects late-night eating, hydration, and sleep quality directly to next-day energy so users build lasting lifestyle awareness.",
    badge: "Root-Cause Clarity",
    icon: BatteryCharging,
  },
  {
    title: "Fast, Frictionless Mobile & PC UX",
    detail:
      "Designed for 10-second mobile check-ins at the gym or kitchen, plus rich analytical dashboards on desktop screens.",
    badge: "Cross-Device UX",
    icon: Zap,
  },
];

const ROADMAP = [
  {
    phase: "Phase 1 · Current",
    title: "Vitality Design System & Core Trackers",
    status: "In Progress",
    items: [
      "Interactive readiness ring, motivation cards & weekly workout planner",
      "Macro balance & one-tap hydration logging UX",
      "Responsive dark-mode UI tuned for mobile & desktop",
    ],
  },
  {
    phase: "Phase 2 · Next",
    title: "Sleep Sync & Smart Schedule Engine",
    status: "Planned",
    items: [
      "Sleep-score-driven workout intensity recommendations",
      "Custom meal templates & regional diet presets",
      "Gentle circadian bedtime & hydration reminders",
    ],
  },
  {
    phase: "Phase 3 · Launch",
    title: "Progress Analytics & Habit Challenges",
    status: "Upcoming",
    items: [
      "Monthly vitality reports & streak freeze protection",
      "Friend accountability circles & weekly wellness challenges",
      "PWA offline mode for gym & travel tracking",
    ],
  },
];

export default function VytlProjectPage() {
  const [activeTab, setActiveTab] = useState<TrackerTab>("motivation");
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [motivationIndex, setMotivationIndex] = useState<number>(0);
  const [waterGlasses, setWaterGlasses] = useState<number>(6);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>({
    "Morning Sunlight (10 min)": true,
    "Protein-Rich Breakfast": true,
    "45m Workout Session": false,
    "No Screens After 10:30 PM": false,
  });

  const activeDay = WEEKLY_SCHEDULE[selectedDayIndex];
  const currentMotivation = MOTIVATIONS[motivationIndex];
  const waterGoal = 8;
  const waterPct = Math.min(100, Math.round((waterGlasses / waterGoal) * 100));

  const toggleHabit = (label: string) => {
    setCheckedHabits((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const completedHabitsCount = Object.values(checkedHabits).filter(Boolean).length;

  return (
    <div
      className="min-h-screen text-slate-100 selection:bg-emerald-400 selection:text-slate-950"
      style={{
        background:
          "radial-gradient(circle at 15% 8%, rgba(16,185,129,0.16), transparent 36%), radial-gradient(circle at 85% 15%, rgba(6,182,212,0.15), transparent 38%), radial-gradient(circle at 50% 85%, rgba(99,102,241,0.12), transparent 45%), #070B14",
      }}
    >
      {/* Top Glass Navbar */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 pt-3">
        <nav className="max-w-6xl mx-auto rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-2xl px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/portfolio#projects"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Portfolio</span>
              </Link>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
                  <Zap className="w-5 h-5 fill-current" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-base sm:text-lg tracking-tight text-white">
                      Vytl
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Upcoming
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 hidden sm:block truncate">
                    Fitness · Motivation · Schedules · Diet · Sleep
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
              <a href="#overview" className="hover:text-emerald-400 transition-colors">
                Overview
              </a>
              <a href="#preview" className="hover:text-emerald-400 transition-colors">
                Live Preview
              </a>
              <a href="#features" className="hover:text-emerald-400 transition-colors">
                Features
              </a>
              <a href="#benefits" className="hover:text-emerald-400 transition-colors">
                Benefits
              </a>
              <a href="#roadmap" className="hover:text-emerald-400 transition-colors">
                Roadmap
              </a>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/15 bg-white/5 text-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-sm font-medium">
              {[
                { label: "Overview", href: "#overview" },
                { label: "Live Preview", href: "#preview" },
                { label: "Features", href: "#features" },
                { label: "Benefits", href: "#benefits" },
                { label: "Roadmap", href: "#roadmap" },
                { label: "Home", href: "/" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200"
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
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-xs font-bold uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5" />
                  Upcoming Project · Interactive Concept
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-400/25 text-xs font-semibold">
                  <HeartPulse className="w-3.5 h-3.5" />
                  Holistic Fitness &amp; Vitality OS
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.07] text-white">
                Vytl — Master Your{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Fitness, Diet, Sleep &amp; Drive
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-2xl">
                <strong>Vytl</strong> is an upcoming all-in-one fitness and lifestyle
                tracker built around real human energy. It connects daily motivation,
                structured workout schedules, balanced nutrition, restorative sleep,
                and habit streaks into one smart, calming dashboard.
              </p>

              {/* Pillar Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: Flame, label: "Motivation", sub: "Streaks & Nudges", color: "text-amber-400" },
                  { icon: Dumbbell, label: "Schedules", sub: "Adaptive Workouts", color: "text-emerald-400" },
                  { icon: Apple, label: "Diet & Water", sub: "Macros & Fuel", color: "text-cyan-400" },
                  { icon: MoonStar, label: "Sleep Sync", sub: "Recovery Score", color: "text-indigo-400" },
                ].map((pill) => {
                  const Icon = pill.icon;
                  return (
                    <div
                      key={pill.label}
                      className="rounded-2xl bg-slate-900/75 border border-white/10 p-3.5 hover:border-emerald-400/35 transition-all"
                    >
                      <Icon className={`w-5 h-5 ${pill.color} mb-2`} />
                      <p className="text-xs sm:text-sm font-bold text-white">
                        {pill.label}
                      </p>
                      <p className="text-[11px] text-slate-400">{pill.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#preview"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-emerald-500/25 hover:scale-[1.02] transition-transform"
                >
                  <Sparkles className="w-4 h-4" />
                  Explore Live Tracker Demo
                </a>
                <a
                  href="#roadmap"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold transition-colors"
                >
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Upcoming Roadmap
                </a>
              </div>
            </div>

            {/* Right Vitality Readiness Ring Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-slate-900/85 backdrop-blur-xl border border-white/12 p-6 sm:p-7 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-5">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
                    <Bolt className="w-4 h-4" /> Daily Vitality Score
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-300">
                    Concept Widget
                  </span>
                </div>

                {/* SVG Progress Ring */}
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                  <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                    <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="10"
                        fill="none"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="url(#vytlGrad)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="314"
                        strokeDashoffset="44"
                        fill="none"
                      />
                      <defs>
                        <linearGradient id="vytlGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#10B981" />
                          <stop offset="100%" stopColor="#22D3EE" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-white">86%</span>
                      <span className="text-[11px] font-semibold text-emerald-300">
                        Peak Ready
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 w-full">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <MoonStar className="w-3.5 h-3.5 text-indigo-400" /> Sleep Quality
                        </span>
                        <span className="font-bold text-white">7h 45m</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-emerald-400" /> Macro Balance
                        </span>
                        <span className="font-bold text-white">82%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-amber-400" /> Streak Momentum
                        </span>
                        <span className="font-bold text-amber-300">14 Days</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-amber-400 to-orange-400" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-center justify-between text-xs">
                  <span className="text-slate-300 flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-300" />
                    Today&apos;s Recommendation:
                  </span>
                  <span className="font-bold text-emerald-300">45m Strength Focus</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Multi-Module Dashboard Preview */}
        <section id="preview" className="py-10">
          <div className="rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/12 p-5 sm:p-8 lg:p-10 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Interactive Experience
                </p>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  Inside Vytl: Motivations, Schedules, Diet &amp; Sleep
                </h2>
                <p className="text-sm sm:text-base text-slate-400 mt-1">
                  Switch tabs below to try each upcoming Vytl wellness module on both
                  desktop and mobile layouts.
                </p>
              </div>

              {/* Module Tabs */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "motivation", label: "Motivation", icon: Flame },
                    { id: "schedule", label: "Schedules", icon: CalendarDays },
                    { id: "diet", label: "Diet & Water", icon: Apple },
                    { id: "sleep", label: "Sleep & Habits", icon: MoonStar },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-lg"
                          : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab 1: Motivation */}
            {activeTab === "motivation" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-cyan-950/60 border border-emerald-400/25 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-bold">
                        <Flame className="w-3.5 h-3.5" /> {currentMotivation.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMotivationIndex((i) => (i + 1) % MOTIVATIONS.length)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Next Boost
                      </button>
                    </div>
                    <blockquote className="text-xl sm:text-2xl font-black text-white leading-snug mb-4">
                      &ldquo;{currentMotivation.quote}&rdquo;
                    </blockquote>
                    <p className="text-sm text-emerald-200/90 bg-black/25 rounded-xl p-4 border border-white/10">
                      <strong className="text-emerald-300">Micro-Action: </strong>
                      {currentMotivation.action}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/10 text-center">
                    <div>
                      <p className="text-xl font-black text-amber-400">14d</p>
                      <p className="text-[11px] text-slate-400">Active Streak</p>
                    </div>
                    <div>
                      <p className="text-xl font-black text-emerald-400">92%</p>
                      <p className="text-[11px] text-slate-400">Weekly Consistency</p>
                    </div>
                    <div>
                      <p className="text-xl font-black text-cyan-400">6</p>
                      <p className="text-[11px] text-slate-400">Badges Earned</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-emerald-400" />
                      Daily Mindset Checkpoints
                    </h3>
                    <span className="text-xs font-bold text-emerald-300">
                      {completedHabitsCount}/4 Done
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {Object.entries(checkedHabits).map(([habit, done]) => (
                      <button
                        key={habit}
                        type="button"
                        onClick={() => toggleHabit(habit)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          done
                            ? "bg-emerald-500/15 border-emerald-400/35 text-white"
                            : "bg-slate-900/70 border-white/10 text-slate-300 hover:bg-white/5"
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-medium">{habit}</span>
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 ${
                            done ? "text-emerald-400" : "text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Schedules */}
            {activeTab === "schedule" && (
              <div className="space-y-5">
                <div className="grid grid-cols-7 gap-2">
                  {WEEKLY_SCHEDULE.map((item, idx) => {
                    const selected = idx === selectedDayIndex;
                    return (
                      <button
                        key={item.day}
                        type="button"
                        onClick={() => setSelectedDayIndex(idx)}
                        className={`rounded-2xl py-3 px-1 sm:px-3 text-center border transition-all cursor-pointer ${
                          selected
                            ? "bg-gradient-to-br from-emerald-500 to-cyan-500 text-slate-950 border-transparent font-extrabold shadow-lg"
                            : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 font-semibold"
                        }`}
                      >
                        <span className="text-xs sm:text-sm block">{item.short}</span>
                        <span
                          className={`text-[10px] hidden sm:block mt-0.5 ${
                            selected ? "text-slate-900/80" : "text-slate-400"
                          }`}
                        >
                          {item.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 space-y-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-slate-950 bg-gradient-to-r ${activeDay.color}`}
                    >
                      <Dumbbell className="w-3.5 h-3.5" /> {activeDay.day} Plan
                    </span>
                    <h3 className="text-2xl font-black text-white">
                      {activeDay.focus}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-cyan-400" /> {activeDay.duration}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-emerald-400" />{" "}
                        {activeDay.intensity}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-400" /> {activeDay.calories}
                      </span>
                    </div>
                  </div>
                  <div className="md:col-span-6 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Scheduled Blocks
                    </p>
                    {activeDay.exercises.map((ex) => (
                      <div
                        key={ex}
                        className="flex items-center gap-2.5 rounded-xl bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{ex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Diet & Water */}
            {activeTab === "diet" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-white/5 border border-white/10 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <Utensils className="w-4 h-4 text-cyan-400" /> Daily Macro
                      Blueprint
                    </h3>
                    <span className="text-xs font-bold text-emerald-300">
                      2,150 kcal Target
                    </span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "Protein (Muscle Repair)", val: "135g / 150g", pct: "90%", bar: "from-emerald-400 to-teal-400" },
                      { label: "Complex Carbs (Energy)", val: "210g / 250g", pct: "84%", bar: "from-cyan-400 to-blue-400" },
                      { label: "Healthy Fats (Hormones)", val: "58g / 65g", pct: "89%", bar: "from-amber-400 to-orange-400" },
                    ].map((macro) => (
                      <div key={macro.label}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                          <span className="text-slate-300 font-medium">{macro.label}</span>
                          <span className="text-white font-bold">{macro.val}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${macro.bar}`}
                            style={{ width: macro.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {[
                      { meal: "Breakfast", items: "Oats, Chia, Berries & Eggs" },
                      { meal: "Lunch", items: "Dal, Brown Rice, Paneer & Salad" },
                      { meal: "Dinner", items: "Grilled Bowl & Light Soup" },
                    ].map((m) => (
                      <div
                        key={m.meal}
                        className="rounded-xl bg-slate-900/80 border border-white/10 p-3.5"
                      >
                        <p className="text-xs font-bold text-emerald-400 mb-1">
                          {m.meal}
                        </p>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {m.items}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Hydration Tracker */}
                <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-cyan-950/60 to-slate-900 border border-cyan-400/25 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-cyan-400" /> Hydration
                        Tracker
                      </h3>
                      <span className="text-xs font-bold text-cyan-300">
                        {waterPct}% Goal
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-5">
                      Tap + or - to test Vytl&apos;s one-tap hydration logger.
                    </p>

                    <div className="flex items-center justify-center gap-6 my-4">
                      <button
                        type="button"
                        onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}
                        aria-label="Decrease water glasses"
                        className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <div className="text-center">
                        <span className="text-4xl font-black text-cyan-300">
                          {waterGlasses}
                        </span>
                        <span className="text-lg font-bold text-slate-400">
                          /{waterGoal}
                        </span>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Glasses (250ml each)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWaterGlasses((g) => Math.min(12, g + 1))}
                        aria-label="Increase water glasses"
                        className="w-11 h-11 rounded-2xl bg-cyan-500 hover:bg-cyan-400 flex items-center justify-center text-slate-950 cursor-pointer shadow-lg shadow-cyan-500/25"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="h-3 rounded-full bg-white/10 overflow-hidden mt-4">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                      style={{ width: `${waterPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Sleep & Recovery */}
            {activeTab === "sleep" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-400/25 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <BedDouble className="w-4 h-4 text-indigo-400" /> Sleep
                      Architecture
                    </h3>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold">
                      Score: 89 / 100
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-black/25 border border-white/10 p-3.5">
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <MoonStar className="w-3.5 h-3.5 text-indigo-400" /> Bedtime
                      </p>
                      <p className="text-lg font-extrabold text-white mt-1">
                        10:45 PM
                      </p>
                    </div>
                    <div className="rounded-xl bg-black/25 border border-white/10 p-3.5">
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <AlarmClock className="w-3.5 h-3.5 text-amber-300" /> Wake Up
                      </p>
                      <p className="text-lg font-extrabold text-white mt-1">
                        6:30 AM
                      </p>
                    </div>
                  </div>

                  {/* Sleep Stages Visual Bar */}
                  <div>
                    <p className="text-xs font-semibold text-slate-300 mb-2">
                      7h 45m Restorative Breakdown
                    </p>
                    <div className="h-4 rounded-full overflow-hidden flex">
                      <div className="w-[24%] bg-indigo-500" title="Deep Sleep" />
                      <div className="w-[22%] bg-cyan-400" title="REM Sleep" />
                      <div className="w-[48%] bg-slate-500" title="Light Sleep" />
                      <div className="w-[6%] bg-amber-400" title="Awake" />
                    </div>
                    <div className="flex flex-wrap gap-4 mt-2.5 text-[11px] text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Deep 24%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> REM 22%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Light 48%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                      <BatteryCharging className="w-4 h-4 text-emerald-400" />{" "}
                      Smart Recovery Insights
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Vytl correlates your evening screen time, late caffeine, and
                      training load with morning sleep quality so you know exactly
                      when to push hard and when to prioritize recovery.
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      "Consistent 10:45 PM circadian wind-down window",
                      "Deep sleep up +18% on days with 30m afternoon walk",
                      "Recommends light mobility if sleep dips below 6 hours",
                    ].map((tip) => (
                      <div
                        key={tip}
                        className="flex items-center gap-2.5 rounded-xl bg-slate-900/75 border border-white/10 p-3 text-xs sm:text-sm text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Core Features Grid */}
        <section id="features" className="py-12">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Upcoming Capabilities
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Features Designed for Real-Life Momentum
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl bg-slate-900/75 border border-white/10 p-6 hover:border-emerald-400/35 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center group-hover:scale-110 transition-transform ${feat.accent}`}
                    >
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-slate-300">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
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
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-2">
              Why Vytl Stands Out
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Benefits That Stick Beyond Week One
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-2">
              Most fitness apps fail because they treat workouts, food, sleep, and
              motivation as separate chores. Vytl brings them into harmony.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-3xl bg-slate-900/80 border border-white/10 p-6 sm:p-7 flex items-start gap-4 hover:border-cyan-400/35 transition-colors"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-lg font-bold text-white">{b.title}</h3>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                        {b.badge}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {b.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Roadmap + Portfolio Back CTA */}
        <section id="roadmap" className="py-10 space-y-8">
          <div className="rounded-3xl bg-slate-900/80 border border-white/10 p-6 sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Upcoming Build Plan
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Vytl Release Roadmap
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ROADMAP.map((stage, idx) => (
                <div
                  key={stage.phase}
                  className="rounded-2xl bg-white/5 border border-white/10 p-5"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {stage.phase}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        idx === 0
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-3">
                    {stage.title}
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                    {stage.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-6 sm:p-10 text-slate-950 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/15 text-slate-950 text-xs font-extrabold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5" /> Upcoming Project Preview
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                Vytl is actively taking shape.
              </h2>
              <p className="text-sm sm:text-base text-slate-950/85 mt-1 max-w-xl font-medium">
                Built with responsive mobile-first ergonomics and clean desktop clarity.
                Explore more shipped and upcoming work in the portfolio.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/portfolio/projects/btg"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-950/15 hover:bg-slate-950/25 text-slate-950 font-bold transition-colors"
              >
                Also See BTG
              </Link>
              <Link
                href="/portfolio#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-950 text-white font-bold shadow-xl hover:scale-[1.02] transition-transform"
              >
                Back to Portfolio <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs sm:text-sm text-slate-400">
        Vytl · Upcoming Holistic Fitness &amp; Vitality Project by{" "}
        <Link href="/portfolio" className="font-semibold text-emerald-400 hover:underline">
          Prasad Jatkar
        </Link>
      </footer>
    </div>
  );
}
