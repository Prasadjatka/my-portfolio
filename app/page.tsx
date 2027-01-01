"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Clock, Code2, Compass, Download, Mail, Phone, Shield, Sparkles } from "lucide-react";

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const TEASER_PROJECTS = [
  {
    emoji: "✉️",
    title: "SocialMVP",
    stack: "Next.js · Node.js · PostgreSQL",
    summary: "Full-stack social platform with secure chats and free voice & video calls.",
    href: "/portfolio/projects/social-mvp",
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    emoji: "❤️",
    title: "SoulMatch",
    stack: "Python · Next.js · REST API",
    summary: "Complete online full-stack matchmaking site featuring user-centric UI/UX and an efficient backend.",
    href: "/portfolio/projects/matrimony",
    gradient: "from-purple-600 to-indigo-500",
  },
  {
    emoji: "🏃",
    title: "Daily Rat Race",
    stack: "Java Spring Boot · HTML5 Canvas · TypeScript",
    summary: "Endless runner game celebrating the everyday hustle—dodge bosses and collect chai.",
    href: "/portfolio/projects/game/daily-rat-race",
    gradient: "from-pink-500 to-rose-500",
  },
];

const UPCOMING_PROJECTS = [
  {
    emoji: "🌳",
    title: "BTG",
    subtitle: "Ancestors & Family History",
    status: "Upcoming Project",
    stack: "Next.js · Interactive Lineage · Heritage Vault",
    summary:
      "Informative heritage archive to preserve ancestral stories, trace multi-generational family trees, and document family roots.",
    href: "/portfolio/projects/btg",
    gradient: "from-amber-800 via-amber-700 to-emerald-800",
    pillClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  {
    emoji: "🛡️",
    logo: "/cyber-police-logo.png",
    title: "Cyber Police",
    subtitle: "Cyber Security & Threat Defense",
    status: "Upcoming Project",
    stack: "Next.js · Python · Anti-Phishing · Threat Intel",
    summary:
      "Futuristic cybersecurity tool built to protect users from attackers, phishing links, malware, data leaks, and real-time cyber threats.",
    href: "/portfolio/projects/cyber-police",
    gradient: "from-slate-950 via-blue-950 to-sky-600",
    pillClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
];

export default function HomePage() {
  return (
    <main
      className="min-h-screen flex flex-col text-slate-900"
      style={{
        background:
          "linear-gradient(135deg, #F5F3FF 0%, #fdf4ff 50%, #ffffff 100%)",
      }}
    >
      {/* Top Floating Nav */}
      <nav
        className="fixed top-3 sm:top-4 left-4 right-4 sm:left-[10%] sm:right-[10%] z-50 flex items-center justify-between px-5 sm:px-[10%] py-2.5 rounded-full shadow-lg border border-purple-100"
        style={{
          background: "rgba(255,255,255,0.6)",
          backdropFilter: "blur(12px)",
        }}
      >
        <span className="inline-flex items-center gap-2.5 font-bold text-slate-800 text-base sm:text-2xl tracking-tight whitespace-nowrap">
          <img
            src="/pj-avatar.jpg"
            alt="PJ Logo"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-purple-200"
          />
          <span>
            Prasad <span style={{ color: "#7C3AED" }}>Jatkar</span>
          </span>
        </span>
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-base font-semibold text-purple-700 hover:text-pink-600 transition-colors whitespace-nowrap"
        >
          Portfolio <ArrowRight className="w-6 h-6" />
        </Link>
      </nav>

      {/* Hero Section (5-Second Hook) */}
      <section className="flex flex-col items-center justify-center px-4 sm:px-6 text-center pt-24 sm:pt-32 pb-12 sm:pb-16 max-w-4xl mx-auto w-full">
        {/* Profile Photo */}
        <div className="hero-reveal hero-delay-1 mb-6 relative">
          <div
            className="w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #EC4899)",
            }}
          >
            <img
              src="https://photocdn.jeevansathi.com/62333/13/1246673821-1768843372077.jpeg"
              alt="Prasad Jatkar"
              className="w-full h-full rounded-full object-cover bg-white"
            />
          </div>
          <span
            title="Available for opportunities"
            className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow"
          >
            ✓
          </span>
        </div>

        {/* Badge */}
        <div className="hero-reveal hero-delay-1 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100/80 text-purple-700 text-xs sm:text-sm font-semibold mb-5 border border-purple-200">
          <Sparkles className="w-3.5 h-3.5" />
          Full-Stack Software Developer &amp; Deloitte Intern
        </div>

        {/* Clear Headline: What you do & who it's for */}
        <h1 className="hero-reveal hero-delay-2 text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.12] mb-5 text-slate-900">
          I build fast,{" "}
          <span
            style={{
              background: "linear-gradient(to right, #7C3AED, #EC4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            full-stack web apps &amp; games.
          </span>
        </h1>

        <p className="hero-reveal hero-delay-3 text-base sm:text-lg text-slate-600 max-w-2xl mb-9 leading-relaxed">
          Hi, I&rsquo;m <strong>Prasad Jatkar</strong>—a Computer Science graduate
          from MIT turning complex ideas into clean, scalable products with
          Next.js, Java Spring Boot, and any language you want, with user-friendly
          interfaces (frontends) and guaranteed secured, efficient databases
          (backends) with wide compatibility across all devices.
        </p>

        {/* Primary CTA */}
        <div className="hero-reveal hero-delay-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto max-w-sm sm:max-w-none">
          <a
            href="#contact"
            className="inline-flex items-center justify-center px-8 py-3.5 sm:py-4 rounded-full font-semibold text-base sm:text-lg border-2 border-purple-600 text-purple-700 hover:bg-purple-50 hover:scale-105 hover:shadow-md active:scale-95 transition-all duration-200"
          >
            Get In Touch
          </a>
          <Link
            href="/portfolio"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 sm:py-4 rounded-full text-white font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
            style={{
              background: "linear-gradient(to right, #7C3AED, #EC4899)",
            }}
          >
            Explore My Portfolio <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Credibility Strip */}
      <section className="px-4 sm:px-6 py-6 sm:py-8">
        <Reveal className="max-w-4xl mx-auto bg-white/85 backdrop-blur-md rounded-3xl shadow-md border border-purple-100 p-5 sm:p-8">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">
            Trusted Experience &amp; Track Record
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 items-center text-center">
            <div className="flex flex-col items-center justify-center gap-2">
              <img
                src="https://clipground.com/images/deloitte-logo-png-13.png"
                alt="Deloitte"
                className="h-6 w-auto object-contain"
              />
              <p className="text-xs font-medium text-slate-500">
                Technology Consulting Intern
              </p>
            </div>
            <div className="border-y sm:border-y-0 sm:border-x border-purple-100 py-5 sm:py-0 px-4">
              <p
                className="text-3xl font-black"
                style={{
                  background: "linear-gradient(to right, #7C3AED, #EC4899)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                94% GPA
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                MIT University Top Ranker &amp; Best Project Awardee
              </p>
            </div>
            <div>
              <p
                className="text-3xl font-black"
                style={{
                  background: "linear-gradient(to right, #7C3AED, #EC4899)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                15+ Shipped
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Full-Stack Apps, Portals, Websites &amp; Games
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Teaser Work */}
      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-5xl mx-auto w-full">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-2">
                Selected Work
              </p>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                Featured Projects
              </h2>
            </div>
            <Link
              href="/portfolio#projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-pink-600 transition-colors"
            >
              See all 15+ projects <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEASER_PROJECTS.map((project, idx) => (
            <Reveal key={project.title} delay={idx * 100}>
              <Link
                href={project.href}
                className="group flex flex-col h-full bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-purple-100/80 transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Thumbnail */}
                <div
                  className={`h-40 bg-gradient-to-br ${project.gradient} flex flex-col items-center justify-center text-white p-6 relative overflow-hidden`}
                >
                  <span className="text-5xl mb-2 group-hover:scale-110 transition-transform duration-300">
                    {project.emoji}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    {project.title}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs font-semibold text-purple-600 mb-2">
                    {project.stack}
                  </p>
                  <p className="text-slate-600 text-sm leading-relaxed flex-1">
                    {project.summary}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-800 group-hover:text-purple-700 transition-colors">
                    <span>View Project</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Upcoming Projects */}
      <section className="px-4 sm:px-6 py-8 sm:py-12 max-w-5xl mx-auto w-full">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> In Development · Next Up
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Upcoming Projects
              </h2>
            </div>
            <Link
              href="/portfolio#projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-pink-600 transition-colors"
            >
              View in Full Portfolio <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {UPCOMING_PROJECTS.map((project, idx) => (
            <Reveal key={project.title} delay={idx * 120}>
              <Link
                href={project.href}
                className="group flex flex-col sm:flex-row h-full bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-purple-100/90 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`sm:w-44 h-36 sm:h-auto bg-gradient-to-br ${project.gradient} flex flex-col items-center justify-center text-white p-5 relative shrink-0`}
                >
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/45 backdrop-blur-sm border border-white/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                    Upcoming
                  </span>
                  {"logo" in project && project.logo ? (
                    <img
                      src={project.logo}
                      alt={`${project.title} logo`}
                      className="w-20 h-20 object-contain mb-1.5 group-hover:scale-110 transition-transform duration-300 drop-shadow-[0_6px_16px_rgba(56,189,248,0.45)]"
                    />
                  ) : (
                    <span className="text-4xl mb-1.5 group-hover:scale-110 transition-transform duration-300">
                      {project.emoji}
                    </span>
                  )}
                  <span className="text-sm font-bold tracking-wide">{project.title}</span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${project.pillClass}`}>
                        {project.title === "BTG" ? (
                          <Compass className="w-3 h-3" />
                        ) : (
                          <Shield className="w-3 h-3" />
                        )}
                        {project.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {project.subtitle}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-purple-600 mb-2">
                      {project.stack}
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-800 group-hover:text-purple-700 transition-colors">
                    <span>Explore Concept &amp; Roadmap</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Mini-Bio */}
      <section className="px-4 sm:px-6 py-8 sm:py-12 max-w-3xl mx-auto w-full">
        <Reveal className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-10 shadow-md border border-purple-100 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-3">
            A Little About Me
          </p>
          <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
            Right now, I&rsquo;m open to opportunities in the software
            development field after working with Deloitte Internationals and
            gaining experience building AI, web products, real-time
            communication apps, social platforms, interactive games, and
            cloud-ready backends. Outside of shipping code, you&rsquo;ll find me
            exploring new OSs and UIs, learning tech skills, reading IT &amp; AI
            books, sketching out quirky arcade game ideas, or exploring how
            everyday problems can be solved with simpler, friendlier software.
          </p>
        </Reveal>
      </section>

      {/* Closing CTA & Footer */}
      <section id="contact" className="px-4 sm:px-6 pt-8 sm:pt-10 pb-14 sm:pb-16 max-w-4xl mx-auto w-full">
        <Reveal>
          <div
            className="rounded-3xl p-6 sm:p-12 text-center text-white shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)",
            }}
          >
            <h2 className="text-2xl sm:text-4xl font-black mb-3">
              Have a project or role in mind?
            </h2>
            <p className="text-purple-100 max-w-xl mx-auto mb-7 sm:mb-8 text-sm sm:text-lg">
              I&rsquo;m open to full-time roles, freelance builds, and
              collaborations. Let&rsquo;s build something great together.
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href="mailto:jpra321@gmail.com"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-purple-700 font-bold shadow-md hover:scale-105 active:scale-95 transition-transform"
              >
                <Mail className="w-4 h-4" /> Email Me
              </a>
              <a
                href="https://www.github.com/prasadjat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white font-semibold backdrop-blur-sm transition-all"
              >
                <Code2 className="w-4 h-4" /> GitHub
              </a>
              <a
                href="tel:9588672939"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white font-semibold backdrop-blur-sm transition-all"
              >
                <Phone className="w-4 h-4" /> Call Me
              </a>
              <a
                href="/Prasad-Jatkar-Resume.pdf"
                download
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white font-semibold backdrop-blur-sm transition-all"
              >
                <Download className="w-4 h-4" /> Download Resume
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="py-6 text-center text-slate-400 text-sm border-t border-purple-100/60">
        © 2026 Prasad Jatkar &nbsp;·&nbsp;{" "}
        <Link href="/portfolio" className="hover:text-purple-600 transition-colors">
          Full Portfolio
        </Link>
      </footer>
    </main>
  );
}
