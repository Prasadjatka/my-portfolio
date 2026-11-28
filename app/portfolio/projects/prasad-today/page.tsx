'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';

type Genre = 'sports' | 'business' | 'india' | 'international' | 'movies_tv';

interface Article {
  id: string;
  genre: Genre;
  genreLabel: string;
  headline: string;
  subheadline: string;
  author: string;
  date: string;
  readTime: string;
  imageUrl?: string;
  leadParagraph: string;
  body: string[];
  pullQuote?: string;
  isLead?: boolean;
}

const ALL_ARTICLES: Article[] = [
  // --- LEAD STORY ---
  {
    id: 'lead-1',
    genre: 'india',
    genreLabel: 'India & Innovation',
    headline: 'High-Speed Corridors & AI Infrastructure: India Launches Massive Tech-Transit Overhaul',
    subheadline: 'Cabinet approves ₹1.2 trillion multi-modal connectivity plan integrating indigenous AI networks with high-speed bullet train grids.',
    author: 'Prasad Jatkar, Chief National Correspondent',
    date: 'Friday, November 27, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    leadParagraph: 'NEW DELHI — In what economic analysts are heralding as the most ambitious modernization push of the decade, the Union Cabinet today formally ratified a ₹1.2 trillion multi-modal infrastructure mission. The program directly interfaces India’s high-speed rail corridors with autonomous regional transit grids and indigenous edge computing centers.',
    body: [
      'The landmark project encompasses five new bullet train arteries connecting major metropolitan business hubs, supported by smart grid power substations that feed directly from Western solar and wind parks.',
      '“This is not merely about faster locomotives,” Minister of Infrastructure emphasized in a morning address. “It is the physical backbone for a high-velocity, synchronized domestic market capable of moving goods, people, and real-time computation seamlessly across states.”',
      'Manufacturing hubs in Pune, Bengaluru, and Ahmedabad have already begun tooling for next-generation automated signaling modules, cutting anticipated delivery timelines by twenty-four months.'
    ],
    pullQuote: '“It is the physical backbone for a high-velocity, synchronized domestic market capable of moving goods, people, and real-time computation.”',
    isLead: true,
  },

  // --- SPORTS ---
  {
    id: 'sports-1',
    genre: 'sports',
    genreLabel: 'Sports',
    headline: 'India Clinches Thrilling Final in Last-Over Classic as Pace Attack Delivers',
    subheadline: 'Defending 14 runs in the final over, the bowling unit produces three consecutive yorkers to seal the championship trophy.',
    author: 'Vikram Sengupta, Sports Desk',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
    leadParagraph: 'MUMBAI — Under the floodlights of a deafening, sold-out stadium, the national cricket team captured the international series championship in an electrifying final over that had spectators on their feet until the final delivery.',
    body: [
      'Needing 14 runs with four wickets in hand, the opposition appeared poised for victory before a masterclass display of reverse swing and pin-point accuracy silenced the chase.',
      'The speedster conceded only 4 runs across the final six balls while shattering the middle stump twice, earning player-of-the-match honors.',
      '“We practiced this exact pressure scenario every single evening in the nets,” the team captain stated at the post-match presentation. “When the moment arrived, belief overtook nerves.”'
    ],
    pullQuote: '“We practiced this exact pressure scenario every single evening. When the moment arrived, belief overtook nerves.”'
  },
  {
    id: 'sports-2',
    genre: 'sports',
    genreLabel: 'Sports',
    headline: 'Grand Slam Marathon: Five-Set Epic Sets Up Historic Tennis Final',
    subheadline: 'Four hours and thirty-eight minutes of baseline drama culminate in a tie-break finish for the ages.',
    author: 'Elena Rostova, Courtside',
    date: 'Friday, Nov 27, 2026',
    readTime: '2 min read',
    leadParagraph: 'PARIS — In one of the longest semi-finals in modern tournament history, the 21-year-old challenger rallied from two sets down to defeat the defending world number one in a fifth-set tiebreaker.',
    body: [
      'Both athletes pushed each other to exhaustion, exchanging blistering 30-shot rallies that drew standing ovations from the center court gallery.',
      'The final will now witness a clash of contrasting styles between generational talent and seasoned baseline mastery on Sunday afternoon.'
    ]
  },

  // --- BUSINESS ---
  {
    id: 'biz-1',
    genre: 'business',
    genreLabel: 'Business & Economy',
    headline: 'Markets Hit All-Time Highs as Semiconductor & Tech Inflows Cross $10B',
    subheadline: 'Sensex and Nifty climb for the seventh consecutive session fueled by foreign institutional investments in clean tech and silicon foundries.',
    author: 'Anita Deshmukh, Senior Financial Analyst',
    date: 'Friday, Nov 27, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    leadParagraph: 'MUMBAI — Dalal Street witnessed unprecedented trading volumes on Friday as both benchmark indices surged to fresh historic highs. Foreign institutional investors poured over $10 billion into domestic hardware manufacturers and automated logistics providers over the past quarter.',
    body: [
      'The rally was spearheaded by heavyweights in the semiconductor packaging and renewable energy sectors, following strong quarterly earnings reports that exceeded consensus estimates by twelve percent.',
      '“Corporate balance sheets are notably resilient, and the expansion into domestic chip fabrication has catalyzed confidence among institutional buyers,” noted the chief investment strategist at Prime Wealth.',
      'Currency markets responded favorably as well, with the rupee firming up against the US dollar amid steady export expansion in IT services and pharmaceutical exports.'
    ],
    pullQuote: '“Corporate balance sheets are notably resilient, and expansion into domestic chip fabrication has catalyzed strong investor confidence.”'
  },
  {
    id: 'biz-2',
    genre: 'business',
    genreLabel: 'Business & Economy',
    headline: 'Startups Embrace Agentic AI to Automate Core Enterprise Operations',
    subheadline: 'Next-generation intelligent workflows cut software cycle times by 60%, fueling a new wave of lean unicorns.',
    author: 'Rajiv Mehra, Tech Ventures',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    leadParagraph: 'BENGALURU — A profound shift is sweeping through India’s startup corridor as emerging tech firms replace brittle automation scripts with autonomous, self-evaluating AI agents.',
    body: [
      'Early-stage enterprises report executing product prototypes, customer verification, and continuous deployment pipelines in days rather than quarters.',
      'Venture capital firms have adjusted valuation criteria accordingly, putting high premiums on teams building autonomous agent orchestration layers.'
    ]
  },

  // --- INDIA ---
  {
    id: 'india-2',
    genre: 'india',
    genreLabel: 'India',
    headline: 'Clean Energy Milestone: Western Solar Parks Cross 40GW Peak Grid Delivery',
    subheadline: 'Massive photovoltaic and wind farms in Gujarat and Rajasthan set a national record for renewable energy generation.',
    author: 'Sunil Rao, Energy & Ecology',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    leadParagraph: 'JAIPUR — In a watershed achievement for the national renewable roadmap, combined solar installations across the Thar Desert and Western coastline sustained over 40 gigawatts of steady electricity feed to the unified national grid on Thursday afternoon.',
    body: [
      'The milestone marks a critical tipping point where clean energy accounted for more than thirty-five percent of midday commercial consumption across seven western states.',
      'State authorities credited upgraded high-voltage direct current (HVDC) transmission lines and localized battery energy storage systems for preventing curtailment.'
    ]
  },
  {
    id: 'india-3',
    genre: 'india',
    genreLabel: 'India',
    headline: 'ISRO Prepares Next Planetary Exploration Mission with Advanced Indigenous Tech',
    subheadline: 'Flight systems and specialized rover modules clear environmental testing ahead of the upcoming launch window.',
    author: 'Priya Iyer, Science Bureau',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    leadParagraph: 'BENGALURU — Engineers at the Indian Space Research Organisation announced the successful completion of thermal-vacuum qualification for the upcoming lunar and deep-space robotic probe.',
    body: [
      'Equipped with multispectral imaging cameras and automated terrain navigation algorithms, the mission aims to probe subsurface mineral concentrations and cosmic radiation shields.',
      'Launch operations at Sriharikota are slated to commence within the next designated astronomical window.'
    ]
  },

  // --- INTERNATIONALS ---
  {
    id: 'intl-1',
    genre: 'international',
    genreLabel: 'Internationals',
    headline: 'Historic Global Ocean Accord Signed by 140 Nations to Protect High Seas',
    subheadline: 'Treaty establishes enforceable legal frameworks to safeguard marine biodiversity and curb deep-sea exploitation.',
    author: 'Marcus Vance, Foreign Affairs',
    date: 'Friday, Nov 27, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    leadParagraph: 'GENEVA — Following nearly two decades of diplomatic negotiations, representatives from 140 nations signed the High Seas Treaty, enacting the most comprehensive international framework for marine ecosystem preservation in modern history.',
    body: [
      'The accord mandates that thirty percent of international waters be designated as biological reserves by the end of the decade, limiting industrial traffic and commercial extractive activities.',
      '“Today, multilateral cooperation proved that shared environmental custody is not an idealistic dream, but a binding necessity,” stated the conference chair at the closing plenary.'
    ],
    pullQuote: '“Shared environmental custody is not an idealistic dream, but an urgent binding necessity for planetary survival.”'
  },
  {
    id: 'intl-2',
    genre: 'international',
    genreLabel: 'Internationals',
    headline: 'James Webb Space Telescope Captures Deepest View of Primordial Galaxies',
    subheadline: 'New observations peer back to within 250 million years of the Big Bang, challenging existing cosmic dawn models.',
    author: 'Dr. Clara Lindqvist, Astronomy Desk',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    leadParagraph: 'BALTIMORE — Astrophysics teams analyzing newly downlinked infrared data from the deep space observatory unveiled images of luminous, mature galaxy clusters thriving in the cosmic infancy.',
    body: [
      'The presence of substantial stellar mass so soon after the universe’s birth suggests early black hole accretion and star formation occurred at velocities far exceeding previous theoretical models.',
      'Research consortiums worldwide are recalibrating cosmic dawn simulations to account for the astonishing luminosity observed.'
    ]
  },

  // --- MOVIES & TV ---
  {
    id: 'media-1',
    genre: 'movies_tv',
    genreLabel: 'Movies & TV',
    headline: 'Sci-Fi Epic Shatters Worldwide Box Office Records in Opening Weekend',
    subheadline: 'Director’s visual triumph draws $340M global haul as audiences flood IMAX auditoriums for groundbreaking practical effects.',
    author: 'Kavita Nair, Entertainment Bureau',
    date: 'Friday, Nov 27, 2026',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
    leadParagraph: 'LOS ANGELES & MUMBAI — The highly anticipated cosmic adventure film dominated cinemas across sixty-five territories over the weekend, delivering a staggering $340 million debut and registering the biggest cinematic opening of the year.',
    body: [
      'Praised by critics for its reliance on groundbreaking large-format practical miniatures combined with photorealistic acoustic sound design, the three-hour spectacle sold out screenings across the globe.',
      '“Moviegoers are voting decisively for immersive, sensory theatre experiences that demand the largest possible canvas,” remarked a veteran box office analyst.',
      'A sequel is already in pre-production, with principal photography scheduled to begin next spring in Iceland and Ladakh.'
    ]
  },
  {
    id: 'media-2',
    genre: 'movies_tv',
    genreLabel: 'Movies & TV',
    headline: 'Critically Acclaimed Mystery Thriller Renewed for Two Seasons Following Viral Finale',
    subheadline: 'Streaming platform locks in creative team after psychological drama garners record viewer engagement across four continents.',
    author: 'David Sterling, Television Desk',
    date: 'Friday, Nov 27, 2026',
    readTime: '2 min read',
    leadParagraph: 'LONDON — Following an adrenaline-fueled season finale that trended atop social media algorithms for forty-eight consecutive hours, the acclaimed neo-noir series has received a dual-season renewal order.',
    body: [
      'The showrunner confirmed that the writers’ room has already assembled to map out the next chapter of the intricate detective saga.',
      'Production is scheduled to expand to international locations across Berlin and Tokyo.'
    ]
  }
];

const GENRES: { key: Genre; label: string; icon: string }[] = [
  { key: 'sports', label: 'Sports', icon: '🏏' },
  { key: 'business', label: 'Business', icon: '📈' },
  { key: 'india', label: 'India', icon: '🇮🇳' },
  { key: 'international', label: 'Internationals', icon: '🌐' },
  { key: 'movies_tv', label: 'Movies & TV', icon: '🎬' },
];

export default function PrasadTodayPage() {
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([
    'sports',
    'business',
    'india',
    'international',
    'movies_tv',
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'larger'>('normal');
  const [theme, setTheme] = useState<'vintage' | 'crisp' | 'evening'>('vintage');
  const [showPythonCode, setShowPythonCode] = useState(false);
  const [currentDateStr, setCurrentDateStr] = useState<string>('');

  useEffect(() => {
    const now = new Date();
    setCurrentDateStr(
      now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    );
  }, []);

  const toggleGenre = (genre: Genre) => {
    setSelectedGenres((prev) => {
      if (prev.includes(genre)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((g) => g !== genre);
      } else {
        return [...prev, genre];
      }
    });
  };

  const selectAllGenres = () => {
    setSelectedGenres(['sports', 'business', 'india', 'international', 'movies_tv']);
  };

  const filteredArticles = useMemo(() => {
    return ALL_ARTICLES.filter((article) => {
      const matchesGenre = selectedGenres.includes(article.genre);
      const matchesSearch =
        searchQuery.trim() === '' ||
        article.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.subheadline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.genreLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesGenre && matchesSearch;
    });
  }, [selectedGenres, searchQuery]);

  // Lead story is first filtered article that has isLead or just first article
  const leadArticle = filteredArticles.find((a) => a.isLead) || filteredArticles[0];
  const sideArticles = filteredArticles.filter((a) => a.id !== leadArticle?.id);

  // Background and color styling according to theme
  const themeStyles = {
    vintage: {
      bg: '#fbf8f1',
      paperBg: '#fefcf8',
      text: '#1a1815',
      border: '#2e2820',
      mastheadBorder: '#1a1815',
      subText: '#4a443c',
      cardBorder: '#dcd3c4',
      badgeBg: '#eedfc6',
    },
    crisp: {
      bg: '#f1f5f9',
      paperBg: '#ffffff',
      text: '#0f172a',
      border: '#0f172a',
      mastheadBorder: '#0f172a',
      subText: '#475569',
      cardBorder: '#cbd5e1',
      badgeBg: '#e2e8f0',
    },
    evening: {
      bg: '#0f172a',
      paperBg: '#1e293b',
      text: '#f1f5f9',
      border: '#64748b',
      mastheadBorder: '#94a3b8',
      subText: '#94a3b8',
      cardBorder: '#334155',
      badgeBg: '#334155',
    },
  }[theme];

  const fontSizeClass = {
    normal: 'text-base',
    large: 'text-lg',
    larger: 'text-xl',
  }[fontSize];

  return (
    <div
      style={{
        backgroundColor: themeStyles.bg,
        color: themeStyles.text,
        minHeight: '100vh',
        fontFamily: "'Playfair Display', 'Georgia', serif",
      }}
      className="p-3 sm:p-6 transition-colors duration-200"
    >
      {/* Top Navigation Bar */}
      <header className="max-w-6xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-4 py-2 border-b"
        style={{ borderColor: themeStyles.cardBorder }}>
        <div className="flex items-center gap-3">
          <Link
            href="/portfolio#projects"
            className="text-xs sm:text-sm font-sans font-semibold tracking-wide uppercase px-3 py-1.5 rounded border hover:opacity-80 transition"
            style={{
              borderColor: themeStyles.border,
              backgroundColor: themeStyles.paperBg,
            }}
          >
            ← Back to Portfolio
          </Link>
          <span className="text-xs font-sans text-gray-500 uppercase tracking-widest hidden sm:inline">
            Project: PrasadToday Newspaper
          </span>
        </div>

        {/* Quick controls: Themes, Font size, Print, Python Source */}
        <div className="flex items-center gap-2 font-sans text-xs flex-wrap">
          <button
            onClick={() => setShowPythonCode(!showPythonCode)}
            className="px-2.5 py-1 rounded font-semibold bg-amber-600 text-white hover:bg-amber-700 transition flex items-center gap-1 shadow-sm"
          >
            <span>🐍</span>
            <span>{showPythonCode ? 'Hide Python Code' : 'View Python Engine'}</span>
          </button>

          {/* Theme toggles */}
          <div className="flex items-center border rounded overflow-hidden" style={{ borderColor: themeStyles.cardBorder }}>
            <button
              onClick={() => setTheme('vintage')}
              title="Vintage Newsprint"
              className={`px-2 py-1 ${theme === 'vintage' ? 'bg-amber-200 text-amber-950 font-bold' : 'opacity-70'}`}
            >
              📜 Vintage
            </button>
            <button
              onClick={() => setTheme('crisp')}
              title="Crisp Modern"
              className={`px-2 py-1 ${theme === 'crisp' ? 'bg-slate-200 text-slate-900 font-bold' : 'opacity-70'}`}
            >
              📄 Crisp
            </button>
            <button
              onClick={() => setTheme('evening')}
              title="Evening Edition (Dark)"
              className={`px-2 py-1 ${theme === 'evening' ? 'bg-slate-700 text-white font-bold' : 'opacity-70'}`}
            >
              🌙 Night
            </button>
          </div>

          {/* Font Resizer */}
          <div className="flex items-center border rounded overflow-hidden" style={{ borderColor: themeStyles.cardBorder }}>
            <button
              onClick={() => setFontSize('normal')}
              className={`px-2 py-1 ${fontSize === 'normal' ? 'font-bold underline' : 'opacity-70'}`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('large')}
              className={`px-2 py-1 ${fontSize === 'large' ? 'font-bold underline' : 'opacity-70'}`}
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('larger')}
              className={`px-2 py-1 ${fontSize === 'larger' ? 'font-bold underline' : 'opacity-70'}`}
            >
              A++
            </button>
          </div>

          {/* Print button */}
          <button
            onClick={() => window.print()}
            className="px-2.5 py-1 rounded border hover:opacity-80 transition font-medium"
            style={{ borderColor: themeStyles.cardBorder }}
            title="Print Newspaper Page"
          >
            🖨️ Print
          </button>
        </div>
      </header>

      {/* Main Newspaper Paper Sheet */}
      <main
        className="max-w-6xl mx-auto shadow-2xl p-4 sm:p-8 md:p-12 transition-colors duration-200 border"
        style={{
          backgroundColor: themeStyles.paperBg,
          borderColor: themeStyles.border,
        }}
      >
        {/* Python Engine Code Drawer Modal */}
        {showPythonCode && (
          <div
            className="mb-8 p-5 rounded-lg border font-mono text-xs shadow-inner"
            style={{
              backgroundColor: theme === 'evening' ? '#0b1120' : '#1e1e24',
              color: '#d4d4d8',
              borderColor: '#eab308',
            }}
          >
            <div className="flex justify-between items-center pb-3 mb-3 border-b border-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-xl">🐍</span>
                <div>
                  <h4 className="font-sans font-bold text-sm text-yellow-400">
                    PrasadToday Python Architecture &amp; CLI Engine (`app.py`)
                  </h4>
                  <p className="text-gray-400 text-xs font-sans">
                    Can be executed locally with Python or deployed to serverless environments.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPythonCode(false)}
                className="text-gray-400 hover:text-white font-sans text-sm px-2 py-1"
              >
                ✕ Close
              </button>
            </div>
            <pre className="overflow-x-auto p-3 bg-black/40 rounded leading-relaxed text-emerald-400">
{`# ========================================================
# PrasadToday - Terminal & Web Newspaper Engine
# Language: Python 3.9+ | Author: Prasad Jatkar
# ========================================================

import sys
import json
from datetime import datetime

GENRES = {
    "sports": "🏏 Sports & Athletics",
    "business": "📈 Business, Markets & Startups",
    "india": "🇮🇳 India National & Infrastructure",
    "international": "🌐 International Affairs & Space",
    "movies_tv": "🎬 Movies, Series & Entertainment"
}

def render_newspaper(selected_genres, articles_db):
    print("=" * 68)
    print("                     THE PRASAD TODAY                    ")
    print(f"       Daily Edition • {datetime.now().strftime('%A, %B %d, %Y')} • Vol. XLII")
    print("=" * 68)
    
    for genre in selected_genres:
        print(f"\\n>>> SECTION: {GENRES[genre].upper()} <<<")
        print("-" * 68)
        stories = [a for a in articles_db if a['genre'] == genre]
        for idx, story in enumerate(stories, 1):
            print(f"[{idx}] {story['headline']}")
            print(f"    By {story['author']} | {story['readTime']}")
            print(f"    {story['subheadline']}\\n")

if __name__ == "__main__":
    print("Select genres to print (comma-separated):")
    for k, v in GENRES.items():
        print(f"  [{k}] {v}")
    # User selects genres -> Generates BroadSheet Newspaper
`}
            </pre>
          </div>
        )}

        {/* Masthead Header */}
        <div className="text-center border-b-4 pb-4 mb-4" style={{ borderColor: themeStyles.mastheadBorder }}>
          {/* Top Bar with Weather & Quotes */}
          <div
            className="flex flex-wrap justify-between items-center text-xs uppercase tracking-widest font-sans py-1.5 border-b mb-3"
            style={{ borderColor: themeStyles.cardBorder, color: themeStyles.subText }}
          >
            <span>🌤️ Pune: 28°C • Mumbai: 31°C • Delhi: 26°C</span>
            <span className="font-bold">“All The News That's Fit To Compute”</span>
            <span>Digital Broadsheet • Vol. XLIV No. 2026</span>
          </div>

          {/* Newspaper Title */}
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight uppercase my-1 font-serif"
            style={{ letterSpacing: '-0.02em' }}
          >
            PRASAD TODAY
          </h1>
          <p className="text-xs sm:text-sm italic tracking-widest uppercase mt-1 font-serif" style={{ color: themeStyles.subText }}>
            The Premier Personalized Daily Gazette • Established by Prasad Jatkar
          </p>

          {/* Dateline Bar */}
          <div
            className="flex flex-wrap justify-between items-center text-xs font-sans font-semibold uppercase tracking-wider py-2 border-t-2 border-b-2 mt-3"
            style={{ borderColor: themeStyles.mastheadBorder }}
          >
            <span suppressHydrationWarning>{currentDateStr || 'Today\'s Edition'}</span>
            <span>Price: ₹5.00 / Free Digital Access</span>
            <span>Edition: National &amp; Global Broadsheet</span>
            <span>Sensex: 84,210 (+420)</span>
          </div>
        </div>

        {/* GENRE SELECTOR PANEL */}
        <section className="my-6 p-4 rounded border font-sans" style={{ borderColor: themeStyles.cardBorder, backgroundColor: themeStyles.badgeBg + '33' }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <span>📰</span>
                <span>Select Your Newspaper Genres:</span>
              </h3>
              <p className="text-xs mt-0.5" style={{ color: themeStyles.subText }}>
                Toggle sections to customize your front page. Pick multiple or all genres.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={selectAllGenres}
                className="text-xs font-semibold px-2.5 py-1 rounded border hover:opacity-80 transition"
                style={{ borderColor: themeStyles.border }}
              >
                Select All
              </button>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40">
                {selectedGenres.length} of {GENRES.length} active
              </span>
            </div>
          </div>

          {/* Genre toggle buttons */}
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => {
              const isSelected = selectedGenres.includes(g.key);
              return (
                <button
                  key={g.key}
                  onClick={() => toggleGenre(g.key)}
                  className={`px-3.5 py-2 rounded text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-all duration-150 ${
                    isSelected
                      ? 'shadow-md scale-102'
                      : 'opacity-50 hover:opacity-80'
                  }`}
                  style={{
                    backgroundColor: isSelected ? themeStyles.text : 'transparent',
                    color: isSelected ? themeStyles.paperBg : themeStyles.text,
                    borderColor: themeStyles.border,
                  }}
                >
                  <span>{g.icon}</span>
                  <span>{g.label}</span>
                  <span className="text-xs font-bold">{isSelected ? '✓' : '+'}</span>
                </button>
              );
            })}
          </div>

          {/* Search Bar inside newspaper */}
          <div className="mt-3 pt-3 border-t flex items-center gap-2" style={{ borderColor: themeStyles.cardBorder }}>
            <span className="text-xs font-sans">🔍 Search Headlines:</span>
            <input
              type="text"
              placeholder="e.g. cricket, markets, AI, space..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs sm:text-sm px-3 py-1.5 rounded border flex-1 font-sans focus:outline-none"
              style={{
                backgroundColor: themeStyles.paperBg,
                color: themeStyles.text,
                borderColor: themeStyles.cardBorder,
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs font-sans px-2 py-1 underline"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* BREAKING NEWS TICKER */}
        <div
          className="border-y py-1.5 px-3 mb-6 flex items-center gap-3 text-xs font-sans uppercase tracking-wider"
          style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.badgeBg + '44' }}
        >
          <span className="font-extrabold text-red-600 flex items-center gap-1">
            <span className="animate-ping inline-block w-2 h-2 rounded-full bg-red-600"></span>
            FLASH:
          </span>
          <span className="truncate">
            Sensex crosses new lifetime threshold • Indian space agency schedules next-gen orbiter testing • High-speed rail corridor breaks construction milestone.
          </span>
        </div>

        {/* ARTICLES SECTION - BROADSHEET MULTI-COLUMN LAYOUT */}
        {filteredArticles.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed rounded my-8" style={{ borderColor: themeStyles.cardBorder }}>
            <p className="text-xl font-serif font-bold mb-2">No Articles Found for Current Selection</p>
            <p className="text-sm font-sans mb-4" style={{ color: themeStyles.subText }}>
              Please select at least one genre or clear your search query.
            </p>
            <button
              onClick={selectAllGenres}
              className="px-4 py-2 text-sm font-sans font-bold rounded border"
              style={{ backgroundColor: themeStyles.text, color: themeStyles.paperBg }}
            >
              Restore All Genres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
            {/* LEFT / CENTER COLUMN: Lead Story + Main Broadsheet Columns (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {leadArticle && (
                <article
                  onClick={() => setActiveArticle(leadArticle)}
                  className="cursor-pointer group pb-6 border-b-2"
                  style={{ borderColor: themeStyles.border }}
                >
                  <div className="flex items-center gap-2 mb-2 font-sans text-xs uppercase tracking-widest font-bold text-amber-700 dark:text-amber-400">
                    <span className="px-2 py-0.5 rounded" style={{ backgroundColor: themeStyles.badgeBg }}>
                      {leadArticle.genreLabel}
                    </span>
                    <span>•</span>
                    <span>{leadArticle.readTime}</span>
                    <span>•</span>
                    <span>Lead Story</span>
                  </div>

                  <h2
                    className="text-2xl sm:text-4xl font-extrabold font-serif leading-tight group-hover:underline transition"
                    style={{ letterSpacing: '-0.01em' }}
                  >
                    {leadArticle.headline}
                  </h2>

                  <p className="text-sm sm:text-base font-serif italic mt-2 mb-4 leading-relaxed" style={{ color: themeStyles.subText }}>
                    {leadArticle.subheadline}
                  </p>

                  {leadArticle.imageUrl && (
                    <div className="mb-4 overflow-hidden border" style={{ borderColor: themeStyles.cardBorder }}>
                      <img
                        src={leadArticle.imageUrl}
                        alt={leadArticle.headline}
                        className="w-full h-64 sm:h-80 object-cover grayscale contrast-110 hover:grayscale-0 transition-all duration-300"
                      />
                      <div className="p-2 text-xs font-sans italic border-t" style={{ borderColor: themeStyles.cardBorder, color: themeStyles.subText }}>
                        Photo: Infrastructure modernization grid initiatives in progress across major technical junctions.
                      </div>
                    </div>
                  )}

                  {/* Multi-column body text (classic newspaper drop-cap layout) */}
                  <div className={`sm:columns-2 gap-6 leading-relaxed font-serif ${fontSizeClass}`}>
                    <p className="first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:leading-none text-justify">
                      {leadArticle.leadParagraph}
                    </p>
                    {leadArticle.body.map((p, idx) => (
                      <p key={idx} className="mt-3 text-justify">
                        {p}
                      </p>
                    ))}
                  </div>

                  {leadArticle.pullQuote && (
                    <blockquote
                      className="my-4 p-4 border-y-2 border-l-4 italic font-serif text-lg font-bold"
                      style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.badgeBg + '33' }}
                    >
                      {leadArticle.pullQuote}
                    </blockquote>
                  )}

                  <div className="mt-4 flex items-center justify-between font-sans text-xs font-semibold pt-2 border-t" style={{ borderColor: themeStyles.cardBorder }}>
                    <span>By {leadArticle.author}</span>
                    <span className="underline group-hover:text-amber-600">Read Full Story →</span>
                  </div>
                </article>
              )}

              {/* Secondary Articles in 2-Column Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {sideArticles.slice(0, 4).map((art) => (
                  <article
                    key={art.id}
                    onClick={() => setActiveArticle(art)}
                    className="cursor-pointer group flex flex-col justify-between border-b pb-4 sm:border-b-0 sm:border-r sm:pr-4"
                    style={{ borderColor: themeStyles.cardBorder }}
                  >
                    <div>
                      <div className="flex items-center gap-1 text-xs font-sans font-bold uppercase tracking-wider mb-1" style={{ color: themeStyles.subText }}>
                        <span>{art.genreLabel}</span>
                        <span>•</span>
                        <span>{art.readTime}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold font-serif leading-snug group-hover:underline">
                        {art.headline}
                      </h3>
                      {art.imageUrl && (
                        <div className="my-2 border" style={{ borderColor: themeStyles.cardBorder }}>
                          <img
                            src={art.imageUrl}
                            alt={art.headline}
                            className="w-full h-36 object-cover grayscale contrast-110 hover:grayscale-0 transition-all duration-300"
                          />
                        </div>
                      )}
                      <p className={`mt-2 font-serif text-sm leading-relaxed ${fontSizeClass}`} style={{ color: themeStyles.subText }}>
                        {art.subheadline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t flex items-center justify-between font-sans text-xs" style={{ borderColor: themeStyles.cardBorder }}>
                      <span>{art.author.split(',')[0]}</span>
                      <span className="font-semibold underline">Read →</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* RIGHT SIDEBAR / GAZETTE OPINION & QUICK BITES (4 cols) */}
            <aside className="lg:col-span-4 border-t-2 lg:border-t-0 lg:border-l-2 lg:pl-6 space-y-6" style={{ borderColor: themeStyles.border }}>
              {/* Sidebar Header */}
              <div className="border-b-2 pb-2" style={{ borderColor: themeStyles.border }}>
                <h3 className="text-xl font-serif font-black tracking-wide uppercase">
                  GAZETTE CHRONICLES
                </h3>
                <p className="text-xs font-sans uppercase tracking-widest" style={{ color: themeStyles.subText }}>
                  Opinion, Technology &amp; Features
                </p>
              </div>

              {/* Developer Editorial Box */}
              <div className="p-4 border font-serif" style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.badgeBg + '44' }}>
                <span className="text-xs font-sans font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400">
                  From The Editor's Desk
                </span>
                <h4 className="text-lg font-bold mt-1 mb-2 font-serif">
                  The Re-emergence of Curated Information Architecture
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-justify mb-3">
                  “In an era drowned in rapid-fire algorithmically fragmented feeds, the traditional broadsheet offers quiet focus. PrasadToday merges pythonic backend logic with the enduring elegance of broadsheet layouts.”
                </p>
                <p className="text-xs font-sans font-bold text-right">— Prasad Jatkar, Founder</p>
              </div>

              {/* Additional Remaining Articles */}
              <div className="space-y-4">
                <h4 className="font-sans font-bold text-xs uppercase tracking-widest border-b pb-1" style={{ borderColor: themeStyles.cardBorder }}>
                  Section Highlights
                </h4>
                {sideArticles.slice(4).map((art) => (
                  <div
                    key={art.id}
                    onClick={() => setActiveArticle(art)}
                    className="cursor-pointer group pb-3 border-b"
                    style={{ borderColor: themeStyles.cardBorder }}
                  >
                    <span className="text-xs font-sans font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {art.genreLabel}
                    </span>
                    <h5 className="font-serif font-bold text-base leading-snug group-hover:underline mt-0.5">
                      {art.headline}
                    </h5>
                    <p className="text-xs font-serif mt-1 line-clamp-2" style={{ color: themeStyles.subText }}>
                      {art.subheadline}
                    </p>
                    <span className="text-xs font-sans underline mt-1 inline-block">Full Story →</span>
                  </div>
                ))}
              </div>

              {/* Weather & Market Ticker Box */}
              <div className="p-3 border text-xs font-sans" style={{ borderColor: themeStyles.cardBorder }}>
                <div className="font-bold uppercase tracking-wider mb-2">Market &amp; Weather Index</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-black/5 dark:bg-white/5">
                    <span className="block font-bold">Sensex</span>
                    <span className="text-emerald-600 font-bold">84,210.45 ▲</span>
                  </div>
                  <div className="p-2 rounded bg-black/5 dark:bg-white/5">
                    <span className="block font-bold">Nifty 50</span>
                    <span className="text-emerald-600 font-bold">25,690.10 ▲</span>
                  </div>
                  <div className="p-2 rounded bg-black/5 dark:bg-white/5">
                    <span className="block font-bold">Tech Index</span>
                    <span className="text-emerald-600 font-bold">+1.85% ▲</span>
                  </div>
                  <div className="p-2 rounded bg-black/5 dark:bg-white/5">
                    <span className="block font-bold">Gold 24K</span>
                    <span className="font-bold">₹78,400 / 10g</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Newspaper Footer */}
        <footer className="border-t-4 pt-6 mt-8 font-sans text-xs text-center border-double" style={{ borderColor: themeStyles.border }}>
          <div className="flex flex-wrap justify-center gap-6 font-semibold uppercase tracking-wider mb-3">
            <span>Editor-in-Chief: Prasad Jatkar</span>
            <span>•</span>
            <span>Technology: Python &amp; Next.js</span>
            <span>•</span>
            <span>Broadsheet Layout: Print &amp; Web</span>
            <span>•</span>
            <span>All Rights Reserved</span>
          </div>
          <p style={{ color: themeStyles.subText }}>
            Published as part of Prasad Jatkar's Software Portfolio • Hosted on Vercel at prasad-software.vercel.app
          </p>
        </footer>
      </main>

      {/* ARTICLE READER MODAL */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-lg shadow-2xl border"
            style={{
              backgroundColor: themeStyles.paperBg,
              color: themeStyles.text,
              borderColor: themeStyles.border,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-3 border-b mb-4" style={{ borderColor: themeStyles.cardBorder }}>
              <span className="text-xs font-sans font-bold uppercase tracking-widest px-2.5 py-1 rounded" style={{ backgroundColor: themeStyles.badgeBg }}>
                {activeArticle.genreLabel}
              </span>
              <button
                onClick={() => setActiveArticle(null)}
                className="text-sm font-sans font-bold px-3 py-1 rounded border hover:opacity-80 transition"
                style={{ borderColor: themeStyles.cardBorder }}
              >
                ✕ Close
              </button>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif font-black leading-tight mb-2">
              {activeArticle.headline}
            </h2>

            <p className="text-base font-serif italic mb-4" style={{ color: themeStyles.subText }}>
              {activeArticle.subheadline}
            </p>

            <div className="flex items-center justify-between text-xs font-sans pb-3 border-b mb-4" style={{ borderColor: themeStyles.cardBorder }}>
              <span>By <strong>{activeArticle.author}</strong></span>
              <span>{activeArticle.date} • {activeArticle.readTime}</span>
            </div>

            {activeArticle.imageUrl && (
              <div className="mb-4 border" style={{ borderColor: themeStyles.cardBorder }}>
                <img
                  src={activeArticle.imageUrl}
                  alt={activeArticle.headline}
                  className="w-full h-56 object-cover"
                />
              </div>
            )}

            <div className={`space-y-4 font-serif leading-relaxed text-justify ${fontSizeClass}`}>
              <p className="font-semibold text-lg">{activeArticle.leadParagraph}</p>
              {activeArticle.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {activeArticle.pullQuote && (
              <blockquote
                className="my-5 p-4 border-l-4 italic font-serif text-base font-bold"
                style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.badgeBg + '44' }}
              >
                {activeArticle.pullQuote}
              </blockquote>
            )}

            <div className="mt-6 pt-4 border-t flex justify-between items-center font-sans text-xs" style={{ borderColor: themeStyles.cardBorder }}>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded border font-semibold flex items-center gap-1"
                style={{ borderColor: themeStyles.cardBorder }}
              >
                <span>🖨️</span> Print Article
              </button>
              <button
                onClick={() => setActiveArticle(null)}
                className="px-4 py-1.5 rounded font-bold"
                style={{ backgroundColor: themeStyles.text, color: themeStyles.paperBg }}
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
