'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Activity,
  Cpu,
  Eye,
  Fingerprint,
  Lock,
  Radar,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';

const UPCOMING_FEATURES = [
  {
    icon: Radar,
    title: 'Real-Time Threat Radar',
    tag: 'Active Defense',
    description:
      'Continuous scanning of suspicious URLs, network packets, and unexpected outbound connections with instant risk scoring.',
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-400/30 text-cyan-300',
  },
  {
    icon: ShieldAlert,
    title: 'Anti-Phishing & Scam Shield',
    tag: 'AI Detection',
    description:
      'Heuristic + ML link inspection that intercepts lookalike domains, credential harvesters, and malicious redirects before you click.',
    accent: 'from-sky-500/20 to-indigo-500/10 border-sky-400/30 text-sky-300',
  },
  {
    icon: Lock,
    title: 'Zero-Trust Vault & Breach Alerts',
    tag: 'Privacy First',
    description:
      'Encrypted credential health checks and instant notifications whenever your email or accounts appear in known data leaks.',
    accent: 'from-indigo-500/20 to-violet-500/10 border-indigo-400/30 text-indigo-300',
  },
  {
    icon: Eye,
    title: 'Honeypot & Intrusion Monitor',
    tag: 'Network Security',
    description:
      'Lightweight decoy endpoints that trap brute-force attempts, port scanners, and automated botnets while logging attacker fingerprints.',
    accent: 'from-emerald-500/20 to-cyan-500/10 border-emerald-400/30 text-emerald-300',
  },
  {
    icon: Fingerprint,
    title: 'Identity & Device Hardening',
    tag: 'Endpoint Guard',
    description:
      'Guided security posture score with one-click hardening checklists for browsers, OS firewalls, permissions, and 2FA hygiene.',
    accent: 'from-blue-500/20 to-cyan-500/10 border-blue-400/30 text-blue-300',
  },
  {
    icon: Terminal,
    title: 'Incident Response Playbooks',
    tag: 'Automation',
    description:
      'Step-by-step containment workflows when a threat is detected—isolate devices, revoke sessions, and export forensic reports.',
    accent: 'from-fuchsia-500/20 to-blue-500/10 border-fuchsia-400/30 text-fuchsia-300',
  },
];

const ROADMAP = [
  {
    phase: 'Phase 01',
    title: 'Core Scanner & Threat Intel Engine',
    status: 'In Architecture',
    items: ['URL & phishing link analyzer', 'Domain reputation scoring', 'Breach lookup API integration'],
  },
  {
    phase: 'Phase 02',
    title: 'Real-Time Dashboard & Alerts',
    status: 'Planned',
    items: ['Live security posture index', 'Browser extension companion', 'Webhook & mobile threat alerts'],
  },
  {
    phase: 'Phase 03',
    title: 'Autonomous Honeypot & Response',
    status: 'Research',
    items: ['Automated IP rate-limiting', 'Decoy trap telemetry', 'One-click incident lockdown'],
  },
];

export default function CyberPolicePage() {
  return (
    <main className="min-h-screen bg-[#030712] text-slate-100 relative overflow-hidden">
      {/* Futuristic ambient grid & glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[480px] rounded-full blur-[130px] opacity-30"
        style={{ background: 'radial-gradient(circle, #0ea5e9 0%, #2563eb 45%, transparent 75%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 w-[520px] h-[420px] rounded-full blur-[140px] opacity-20"
        style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
          <Link
            href="/portfolio#projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-cyan-200 bg-slate-900/70 border border-cyan-500/30 hover:bg-cyan-500/15 transition-colors backdrop-blur-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Link>
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-cyan-300 bg-cyan-500/10 border border-cyan-400/35">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Upcoming Project · In R&amp;D
          </span>
        </div>

        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-20">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-cyan-400 mb-4">
              <Shield className="w-4 h-4" />
              Next-Gen Cyber Defense Suite
            </p>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.06] mb-5 bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent">
              Cyber Police
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-8">
              An intelligent cybersecurity command center built to keep everyday users and
              developers safe from attackers, phishing campaigns, malware, and real-time
              network threats — combining active threat detection, honeypots, and instant
              incident response.
            </p>

            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-sm font-semibold">
                <ShieldCheck className="w-4 h-4 text-cyan-300" />
                Zero-Trust Architecture
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-200 text-sm font-semibold">
                <Activity className="w-4 h-4 text-blue-300" />
                Real-Time Threat Intel
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-sm font-semibold">
                <Cpu className="w-4 h-4 text-indigo-300" />
                AI Anomaly Detection
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative p-8 rounded-3xl bg-slate-900/60 border border-cyan-400/30 backdrop-blur-xl shadow-[0_0_60px_rgba(14,165,233,0.22)] flex flex-col items-center">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500/10 via-transparent to-indigo-500/10 pointer-events-none" />
              <img
                src="/cyber-police-logo.png"
                alt="Cyber Police logo"
                className="w-48 h-48 sm:w-56 sm:h-56 object-contain drop-shadow-[0_0_30px_rgba(56,189,248,0.55)]"
              />
              <div className="mt-4 w-full pt-4 border-t border-cyan-500/20 flex items-center justify-between text-xs font-mono text-cyan-300/90">
                <span>STATUS: ARMED</span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  v0.1 CONCEPT
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Planned Features Grid */}
        <section className="mb-20">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400 mb-2">
              Capabilities Preview
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Upcoming Security Modules
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {UPCOMING_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl p-6 bg-slate-900/65 border border-slate-800 hover:border-cyan-400/45 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center ${feature.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
                      {feature.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Development Roadmap */}
        <section className="mb-16">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400 mb-2">
              Build Timeline
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Development Roadmap
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROADMAP.map((stage) => (
              <div
                key={stage.phase}
                className="rounded-2xl p-6 bg-slate-900/60 border border-indigo-500/25 backdrop-blur-md"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-cyan-400 uppercase tracking-widest">
                    {stage.phase}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-400/25">
                    {stage.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{stage.title}</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  {stage.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <div className="rounded-3xl p-8 bg-gradient-to-r from-slate-900 via-blue-950/80 to-slate-900 border border-cyan-500/30 text-center">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
            Built to keep the web safer for everyone.
          </h3>
          <p className="text-sm text-slate-300 mb-6 max-w-xl mx-auto">
            Cyber Police is currently in active planning and R&amp;D. Stay tuned for the
            interactive threat scanner beta.
          </p>
          <Link
            href="/portfolio#projects"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-cyan-300 to-sky-400 hover:from-cyan-200 hover:to-sky-300 transition-all shadow-[0_0_25px_rgba(56,189,248,0.35)]"
          >
            Explore All Projects
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </Link>
        </div>
      </div>
    </main>
  );
}
