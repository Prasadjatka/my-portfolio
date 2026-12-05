'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type ObstacleAction = 'JUMP' | 'SLIDE';
type Gender = 'man' | 'woman';
type ProfessionId =
  | 'corporate'
  | 'doctor'
  | 'delivery'
  | 'teacher'
  | 'chef'
  | 'school'
  | 'college';
type ReliefKind =
  | 'chai'
  | 'kiss'
  | 'mithai'
  | 'lottery'
  | 'car'
  | 'salary'
  | 'weekend'
  | 'festive';

interface ObstacleDef {
  id: string;
  category: string;
  title: string;
  actionHint: string;
  gameOverMessage: string;
  colorHex: string;
  emoji: string;
  requiredAction: ObstacleAction;
}

interface ReliefDef {
  kind: ReliefKind;
  title: string;
  emoji: string;
  effectText: string;
  colorHex: string;
}

interface ProfessionDef {
  id: ProfessionId;
  title: string;
  emoji: string;
  tagline: string;
  topColor: string;
  accentColor: string;
  pantsColor: string;
}

interface ScoreEntry {
  playerName: string;
  score: number;
  distanceMeters: number;
  coinsCollected: number;
  defeatedBy: string;
  recordedAt?: string;
}

interface ActiveEntity {
  id: number;
  kind: 'obstacle' | 'coin' | 'relief';
  lane: -1 | 0 | 1;
  z: number;
  obstacle?: ObstacleDef;
  relief?: ReliefDef;
}

const PROFESSIONS: ProfessionDef[] = [
  {
    id: 'corporate',
    title: 'IT / Corporate',
    emoji: '💼',
    tagline: 'Crisp shirt, tie & laptop bag',
    topColor: '#f8fafc',
    accentColor: '#ec4899',
    pantsColor: '#334155',
  },
  {
    id: 'doctor',
    title: 'Doctor',
    emoji: '🩺',
    tagline: 'White coat & stethoscope',
    topColor: '#ffffff',
    accentColor: '#06b6d4',
    pantsColor: '#1e3a8a',
  },
  {
    id: 'delivery',
    title: 'Delivery Hero',
    emoji: '🛵',
    tagline: 'Orange jacket, helmet & pack',
    topColor: '#f97316',
    accentColor: '#fde047',
    pantsColor: '#1e293b',
  },
  {
    id: 'teacher',
    title: 'Professor',
    emoji: '📚',
    tagline: 'Classic kurta, glasses & books',
    topColor: '#eab308',
    accentColor: '#7c3aed',
    pantsColor: '#78350f',
  },
  {
    id: 'chef',
    title: 'Street Chef',
    emoji: '👨‍🍳',
    tagline: 'Chef toque hat & apron',
    topColor: '#f1f5f9',
    accentColor: '#ef4444',
    pantsColor: '#0f172a',
  },
  {
    id: 'school',
    title: 'School Student',
    emoji: '🎒',
    tagline: 'Uniform, tie & heavy bag',
    topColor: '#e0f2fe',
    accentColor: '#1d4ed8',
    pantsColor: '#1e293b',
  },
  {
    id: 'college',
    title: 'College Student',
    emoji: '🎓',
    tagline: 'Hoodie, headphones & dreams',
    topColor: '#8b5cf6',
    accentColor: '#f472b6',
    pantsColor: '#0f172a',
  },
];

const RELIEFS: ReliefDef[] = [
  {
    kind: 'chai',
    title: 'Cutting Chai',
    emoji: '☕',
    effectText: 'Shields against next stressor!',
    colorHex: '#10b981',
  },
  {
    kind: 'kiss',
    title: "Partner's Kiss",
    emoji: '😘',
    effectText: '+200 pts & Love Aura Shield!',
    colorHex: '#f43f5e',
  },
  {
    kind: 'mithai',
    title: "Grandparents' Mithai",
    emoji: '🍬',
    effectText: '+180 pts & 5s Blessing Shield!',
    colorHex: '#f59e0b',
  },
  {
    kind: 'lottery',
    title: 'Lottery Win!',
    emoji: '🎟️',
    effectText: '+500 Bonus & 2× Coins (6s)!',
    colorHex: '#eab308',
  },
  {
    kind: 'car',
    title: 'New Car!',
    emoji: '🚗',
    effectText: '+250 pts & 5s Turbo Invincible!',
    colorHex: '#3b82f6',
  },
  {
    kind: 'salary',
    title: 'Salary Credited',
    emoji: '💰',
    effectText: '+150 pts & 2× Coin Value (6s)',
    colorHex: '#22c55e',
  },
  {
    kind: 'weekend',
    title: 'Long Weekend',
    emoji: '🌴',
    effectText: 'Chill slow-motion (5s) + 100 pts',
    colorHex: '#06b6d4',
  },
  {
    kind: 'festive',
    title: 'Festive Bonus',
    emoji: '🪔',
    effectText: '+200 pts & 4s Invincibility!',
    colorHex: '#ec4899',
  },
];

const MOTIVATING_LINES: string[] = [
  'Every delayed train, flat tyre, and unpaid overtime only proves how unstoppable you are. Take a deep breath, grab a chai, and rise again!',
  'The rat race is loud, but your small joys—a loved one’s smile, grandparents’ mithai, a quiet tea break—make the journey worth every step.',
  'Common people carry extraordinary strength. Even when inflation and bad neighbours test your patience, your resilience always wins.',
  'Stumbling is part of the sprint, never the end of your story. Dust off your shoes and chase tomorrow with a smile!',
];

const DEFAULT_OBSTACLES: ObstacleDef[] = [
  {
    id: 'angry-boss',
    category: 'BOSS',
    title: 'Angry Boss',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Caught by your Boss for surprise Saturday Overtime!',
    colorHex: '#ef4444',
    emoji: '👔',
    requiredAction: 'JUMP',
  },
  {
    id: 'inflation-spike',
    category: 'INFLATION',
    title: 'Inflation +18%',
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: 'Crushed by sky-high Inflation & Groceries Bill!',
    colorHex: '#f59e0b',
    emoji: '📈',
    requiredAction: 'SLIDE',
  },
  {
    id: 'natural-disaster',
    category: 'DISASTER',
    title: 'Monsoon Flood',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Stuck in a Monday Monsoon Flood & Traffic Disaster!',
    colorHex: '#3b82f6',
    emoji: '🌊',
    requiredAction: 'JUMP',
  },
  {
    id: 'rent-hike',
    category: 'INFLATION',
    title: 'Rent & EMI Wall',
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: 'Blocked by an unexpected Rent Hike & EMI Notice!',
    colorHex: '#ec4899',
    emoji: '💸',
    requiredAction: 'SLIDE',
  },
  {
    id: 'traffic-jam',
    category: 'TRAFFIC',
    title: 'Peak-Hour Traffic',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Trapped in a 2-hour Bumper-to-Bumper Traffic Jam!',
    colorHex: '#f97316',
    emoji: '🚕',
    requiredAction: 'JUMP',
  },
  {
    id: 'tax-notice',
    category: 'TAX',
    title: 'Surprise TDS & Tax',
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: 'Ambushed by Year-End Tax & TDS Deduction!',
    colorHex: '#8b5cf6',
    emoji: '🧾',
    requiredAction: 'SLIDE',
  },
  {
    id: 'late-email',
    category: 'DEADLINE',
    title: "11:59 PM 'Urgent' Mail",
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: "Hit by a late-night 'Urgent Plz Fix Today' Email!",
    colorHex: '#06b6d4',
    emoji: '📧',
    requiredAction: 'SLIDE',
  },
  {
    id: 'power-cut',
    category: 'DISASTER',
    title: 'Power Cut & Wi-Fi Drop',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Disconnected by a Power Cut right during a live demo!',
    colorHex: '#6366f1',
    emoji: '⚡',
    requiredAction: 'JUMP',
  },
  {
    id: 'bad-neighbours',
    category: 'NEIGHBOURS',
    title: 'Bad Neighbours',
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: 'Dragged into a 45-minute Parking Argument by Bad Neighbours!',
    colorHex: '#a855f7',
    emoji: '🗣️',
    requiredAction: 'SLIDE',
  },
  {
    id: 'tyre-puncture',
    category: 'COMMUTE',
    title: 'Tyre Puncture',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Stranded with a Flat Tyre right before an important meeting!',
    colorHex: '#64748b',
    emoji: '🛞',
    requiredAction: 'JUMP',
  },
  {
    id: 'train-cancelled',
    category: 'COMMUTE',
    title: 'Local Train Cancelled',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Local Train Cancelled during peak monsoon rush!',
    colorHex: '#0284c7',
    emoji: '🚆',
    requiredAction: 'JUMP',
  },
  {
    id: 'theft',
    category: 'THEFT',
    title: 'Pickpocket / Theft',
    actionHint: 'JUMP or SWITCH',
    gameOverMessage: 'Wallet & Earphones stolen in the crowded evening rush!',
    colorHex: '#dc2626',
    emoji: '🕵️',
    requiredAction: 'JUMP',
  },
  {
    id: 'overtime',
    category: 'OVERTIME',
    title: 'Weekend Overtime',
    actionHint: 'SLIDE or SWITCH',
    gameOverMessage: 'Trapped in unpaid Weekend Overtime while everyone else is out!',
    colorHex: '#be123c',
    emoji: '⏰',
    requiredAction: 'SLIDE',
  },
];

const DEFAULT_LEADERBOARD: ScoreEntry[] = [
  {
    playerName: 'Prasad',
    score: 1450,
    distanceMeters: 820,
    coinsCollected: 42,
    defeatedBy: 'Caught by your Boss for surprise Saturday Overtime!',
  },
  {
    playerName: 'Aarav',
    score: 980,
    distanceMeters: 560,
    coinsCollected: 28,
    defeatedBy: 'Crushed by sky-high Inflation & Groceries Bill!',
  },
  {
    playerName: 'Priya',
    score: 760,
    distanceMeters: 440,
    coinsCollected: 22,
    defeatedBy: 'Trapped in a 2-hour Bumper-to-Bumper Traffic Jam!',
  },
];

const API_BASE = 'http://localhost:8080/api/game';
const LOCAL_STORAGE_KEY = 'daily_rat_race_leaderboard_v1';

function inferRequiredAction(category: string): ObstacleAction {
  return ['INFLATION', 'TAX', 'DEADLINE', 'NEIGHBOURS', 'OVERTIME'].includes(
    category.toUpperCase()
  )
    ? 'SLIDE'
    : 'JUMP';
}

export default function DailyRatRacePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Two-page flow: 'lobby' (Page 1) vs 'play' (Page 2: full-screen game)
  const [view, setView] = useState<'lobby' | 'play'>('lobby');
  const [gameState, setGameState] = useState<'playing' | 'gameover'>('playing');

  // Avatar customization
  const [gender, setGender] = useState<Gender>('man');
  const [professionId, setProfessionId] = useState<ProfessionId>('corporate');

  // HUD & Scoreboard state
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [activeReliefBanner, setActiveReliefBanner] = useState<string>('');
  const [defeatedBy, setDefeatedBy] = useState('');
  const [reliefSummary, setReliefSummary] = useState<Record<string, { emoji: string; count: number }>>({});
  const [stressorsDodged, setStressorsDodged] = useState(0);
  const [motivatingLine, setMotivatingLine] = useState(MOTIVATING_LINES[0]);
  const [playerName, setPlayerName] = useState('Common Man');
  const [copiedShare, setCopiedShare] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>(DEFAULT_LEADERBOARD);
  const [obstacles, setObstacles] = useState<ObstacleDef[]>(DEFAULT_OBSTACLES);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

  const selectedProfession =
    PROFESSIONS.find((p) => p.id === professionId) ?? PROFESSIONS[0];

  const engineRef = useRef({
    running: false,
    targetLane: 0 as -1 | 0 | 1,
    lanePos: 0,
    jumpHeight: 0,
    jumpVelocity: 0,
    isJumping: false,
    slideTimer: 0,
    shieldActive: false,
    invincibleTimer: 0,
    doubleCoinTimer: 0,
    chillTimer: 0,
    speed: 0.42,
    bonusPoints: 0,
    distanceMeters: 0,
    coinsCollected: 0,
    stressorsDodged: 0,
    reliefCounts: {} as Record<string, { emoji: string; count: number }>,
    roadOffset: 0,
    skylineOffset: 0,
    spawnTimer: 0,
    nextEntityId: 1,
    entities: [] as ActiveEntity[],
    floatingToastText: '',
    floatingToastTimer: 0,
    lastFrameTime: 0,
    touchStartX: 0,
    touchStartY: 0,
  });

  // Load Spring Boot config & leaderboard with localStorage fallback
  useEffect(() => {
    const loadLocalLeaderboard = () => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ScoreEntry[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLeaderboard(parsed);
            setHighScore(parsed[0].score);
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }
      setHighScore(DEFAULT_LEADERBOARD[0].score);
    };

    const fetchFromSpringBoot = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1200);
      try {
        const [cfgRes, lbRes] = await Promise.all([
          fetch(`${API_BASE}/config`, { signal: controller.signal }),
          fetch(`${API_BASE}/leaderboard`, { signal: controller.signal }),
        ]);
        clearTimeout(timeout);

        if (cfgRes.ok) {
          const cfg = await cfgRes.json();
          if (Array.isArray(cfg.obstacles) && cfg.obstacles.length > 0) {
            const mapped: ObstacleDef[] = cfg.obstacles.map(
              (o: Omit<ObstacleDef, 'requiredAction'>) => ({
                ...o,
                requiredAction: inferRequiredAction(o.category),
              })
            );
            setObstacles(mapped);
          }
          setApiConnected(true);
        }
        if (lbRes.ok) {
          const lb: ScoreEntry[] = await lbRes.json();
          if (Array.isArray(lb) && lb.length > 0) {
            setLeaderboard(lb);
            setHighScore(lb[0].score);
          }
        }
      } catch {
        clearTimeout(timeout);
        setApiConnected(false);
        loadLocalLeaderboard();
      }
    };

    fetchFromSpringBoot();
  }, []);

  const moveLeft = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (e.targetLane > -1) e.targetLane = (e.targetLane - 1) as -1 | 0 | 1;
  }, []);

  const moveRight = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (e.targetLane < 1) e.targetLane = (e.targetLane + 1) as -1 | 0 | 1;
  }, []);

  const triggerJump = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (!e.isJumping) {
      e.isJumping = true;
      e.jumpVelocity = 16.0;
      e.slideTimer = 0;
    }
  }, []);

  const triggerSlide = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (e.isJumping) e.jumpVelocity = -19;
    e.slideTimer = 0.65;
  }, []);

  const launchFullScreenRun = useCallback(() => {
    const e = engineRef.current;
    e.running = true;
    e.targetLane = 0;
    e.lanePos = 0;
    e.jumpHeight = 0;
    e.jumpVelocity = 0;
    e.isJumping = false;
    e.slideTimer = 0;
    e.shieldActive = false;
    e.invincibleTimer = 0;
    e.doubleCoinTimer = 0;
    e.chillTimer = 0;
    e.speed = 0.42;
    e.bonusPoints = 0;
    e.distanceMeters = 0;
    e.coinsCollected = 0;
    e.stressorsDodged = 0;
    e.reliefCounts = {};
    e.roadOffset = 0;
    e.skylineOffset = 0;
    e.spawnTimer = 0.45;
    e.entities = [];
    e.floatingToastText = '';
    e.floatingToastTimer = 0;
    e.lastFrameTime = performance.now();

    setScore(0);
    setDistance(0);
    setCoins(0);
    setActiveReliefBanner('');
    setDefeatedBy('');
    setReliefSummary({});
    setStressorsDodged(0);
    setMotivatingLine(MOTIVATING_LINES[Math.floor(Math.random() * MOTIVATING_LINES.length)]);
    setScoreSubmitted(false);
    setGameState('playing');
    setView('play');
  }, []);

  const exitToLobby = useCallback(() => {
    engineRef.current.running = false;
    setView('lobby');
  }, []);

  const submitCurrentScore = useCallback(async () => {
    if (scoreSubmitted) return;
    const entry: ScoreEntry = {
      playerName: playerName.trim() || 'Common Man',
      score,
      distanceMeters: distance,
      coinsCollected: coins,
      defeatedBy: defeatedBy || 'Exhausted by the Daily Rat Race!',
    };

    const updatedLocal = [...leaderboard, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setLeaderboard(updatedLocal);
    if (updatedLocal[0]) setHighScore(updatedLocal[0].score);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedLocal));
    } catch {
      // Ignore storage errors
    }

    if (apiConnected) {
      try {
        await fetch(`${API_BASE}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry),
        });
      } catch {
        // Already saved locally
      }
    }
    setScoreSubmitted(true);
  }, [apiConnected, coins, defeatedBy, distance, leaderboard, playerName, score, scoreSubmitted]);

  const totalReliefsCount = Object.values(reliefSummary).reduce((acc, r) => acc + r.count, 0);

  const getShareText = useCallback(() => {
    const name = playerName.trim() || 'Common Man';
    const avatarLabel = `${gender === 'man' ? '👨' : '👩'} ${selectedProfession.emoji} ${selectedProfession.title}`;
    return `🏃 Daily Rat Race — Developed by Prasad Jatkar\nAvatar: ${avatarLabel} | Player: ${name}\nScore: ${score} | Distance: ${distance}m | Salary: ${coins}₹\nStressors Survived: ${stressorsDodged} | Reliefs Earned: ${totalReliefsCount}\nDefeated by: ${defeatedBy}\nPlay the game: https://prasad-software.vercel.app/portfolio/projects/game/daily-rat-race`;
  }, [coins, defeatedBy, distance, gender, playerName, score, selectedProfession.emoji, selectedProfession.title, stressorsDodged, totalReliefsCount]);

  const createScoreCardCanvas = useCallback(() => {
    const card = document.createElement('canvas');
    card.width = 720;
    card.height = 420;
    const c = card.getContext('2d');
    if (!c) return null;

    const grad = c.createLinearGradient(0, 0, 720, 420);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#312e81');
    grad.addColorStop(1, '#701a75');
    c.fillStyle = grad;
    c.fillRect(0, 0, 720, 420);

    c.strokeStyle = '#f59e0b';
    c.lineWidth = 4;
    c.strokeRect(14, 14, 692, 392);

    c.fillStyle = '#fde047';
    c.font = '800 30px sans-serif';
    c.fillText('🏃 DAILY RAT RACE — SCORE CARD', 40, 68);

    const name = playerName.trim() || 'Common Man';
    c.fillStyle = '#ffffff';
    c.font = '700 24px sans-serif';
    c.fillText(
      `${gender === 'man' ? '👨' : '👩'} ${selectedProfession.emoji} ${name} (${selectedProfession.title})`,
      40,
      118
    );

    c.fillStyle = 'rgba(255,255,255,0.1)';
    c.fillRect(40, 148, 640, 120);

    c.fillStyle = '#fbbf24';
    c.font = '800 28px sans-serif';
    c.fillText(`Score: ${score}`, 64, 198);
    c.fillStyle = '#38bdf8';
    c.fillText(`Distance: ${distance}m`, 270, 198);
    c.fillStyle = '#34d399';
    c.fillText(`Salary: ${coins}₹`, 495, 198);

    c.fillStyle = '#f472b6';
    c.font = '700 20px sans-serif';
    c.fillText(`Stressors Survived: ${stressorsDodged}`, 64, 244);
    c.fillStyle = '#a7f3d0';
    c.fillText(`Reliefs Earned: ${totalReliefsCount}`, 380, 244);

    c.fillStyle = '#fde68a';
    c.font = '600 17px sans-serif';
    c.fillText(`Stopped by: ${defeatedBy.slice(0, 62)}`, 40, 314);

    c.fillStyle = '#cbd5e1';
    c.font = '500 14px sans-serif';
    c.fillText('Daily Rat Race • Developed by Prasad Jatkar', 40, 362);
    c.fillStyle = '#93c5fd';
    c.font = '500 13px sans-serif';
    c.fillText('https://prasad-software.vercel.app/portfolio/projects/game/daily-rat-race', 40, 384);
    return card;
  }, [coins, defeatedBy, distance, gender, playerName, score, selectedProfession.emoji, selectedProfession.title, stressorsDodged, totalReliefsCount]);

  const handleDownloadScoreCard = useCallback(() => {
    const card = createScoreCardCanvas();
    if (!card) return;
    const link = document.createElement('a');
    link.download = `daily-rat-race-${score}.png`;
    link.href = card.toDataURL('image/png');
    link.click();
  }, [createScoreCardCanvas, score]);

  const handleNativeShare = useCallback(async () => {
    const text = getShareText();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Daily Rat Race Score', text });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }, [getShareText]);

  // Keyboard controls when in full-screen play view
  useEffect(() => {
    if (view !== 'play') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
        ev.preventDefault();
      }
      if (ev.key === 'Escape') {
        exitToLobby();
        return;
      }
      if (gameState !== 'playing') {
        if (ev.key === 'Enter' || ev.key === ' ') launchFullScreenRun();
        return;
      }
      switch (ev.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          moveRight();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case ' ':
          triggerJump();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          triggerSlide();
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitToLobby, gameState, launchFullScreenRun, moveLeft, moveRight, triggerJump, triggerSlide, view]);

  // Responsive Canvas sizing + 60fps Game Loop (active only in 'play' view)
  useEffect(() => {
    if (view !== 'play') return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(360, Math.floor(rect.width));
      canvas.height = Math.max(360, Math.floor(rect.height));
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let animId = 0;

    const projectLaneX = (lane: number, z: number, width: number, height: number) => {
      const t = 1 - z;
      const isPortrait = width < height;
      const roadHalfBottom = width * (isPortrait ? 0.46 : 0.36);
      const roadHalfTop = width * (isPortrait ? 0.11 : 0.065);
      const halfWidth = roadHalfTop + (roadHalfBottom - roadHalfTop) * Math.pow(t, 1.35);
      return width / 2 + lane * (halfWidth * 0.62);
    };

    const projectY = (z: number, width: number, height: number) => {
      const isPortrait = width < height;
      const horizonY = height * (isPortrait ? 0.23 : 0.30);
      const groundY = height * 0.90;
      const t = 1 - z;
      return horizonY + (groundY - horizonY) * Math.pow(t, 1.55);
    };

    const projectScale = (z: number, width: number) => {
      const mobileFactor = width < 520 ? 0.72 : 1.0;
      return (0.34 + 1.25 * Math.pow(1 - z, 1.2)) * mobileFactor;
    };

    const drawIndianSkyline = (W: number, horizonY: number, offset: number) => {
      // Warm Indian twilight sunset sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#0f172a');
      skyGrad.addColorStop(0.5, '#4c1d95');
      skyGrad.addColorStop(0.85, '#be185d');
      skyGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, horizonY);

      // Glowing sunset sun
      ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
      ctx.beginPath();
      ctx.arc(W * 0.5, horizonY - 18, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.beginPath();
      ctx.arc(W * 0.5, horizonY - 18, 36, 0, Math.PI * 2);
      ctx.fill();

      const base = horizonY;
      const shift = (offset * 18) % 240;
      const mScale = Math.min(1, W / 860);

      const drawScaledMonument = (cx: number, drawFn: () => void) => {
        ctx.save();
        ctx.translate(cx, base);
        ctx.scale(mScale, mScale);
        ctx.translate(-cx, -base);
        drawFn();
        ctx.restore();
      };

      // 1. India Gate arch (far left)
      drawScaledMonument(W * 0.10, () => {
        const igX = W * 0.10;
        ctx.fillStyle = 'rgba(49, 46, 129, 0.78)';
        ctx.fillRect(igX - 24, base - 54, 48, 54);
        ctx.fillStyle = '#be185d';
        ctx.beginPath();
        ctx.arc(igX, base - 20, 11, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(igX - 11, base - 20, 22, 20);
      });

      // 2. Taj Mahal silhouette (left-center)
      drawScaledMonument(W * 0.28, () => {
        const tajX = W * 0.28 - shift * 0.08;
        ctx.fillStyle = 'rgba(30, 27, 75, 0.72)';
        ctx.fillRect(tajX - 38, base - 34, 76, 34);
        ctx.beginPath();
        ctx.arc(tajX, base - 34, 20, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(tajX - 2, base - 64, 4, 14);
        ctx.fillRect(tajX - 50, base - 48, 6, 48);
        ctx.fillRect(tajX + 44, base - 48, 6, 48);
      });

      // 3. Lotus Temple petals (center)
      drawScaledMonument(W * 0.50, () => {
        const ltX = W * 0.50;
        ctx.fillStyle = 'rgba(241, 245, 249, 0.28)';
        for (let p = -2; p <= 2; p++) {
          ctx.beginPath();
          ctx.ellipse(ltX + p * 10, base - 12, 8, 20 - Math.abs(p) * 3, p * 0.15, Math.PI, 0);
          ctx.fill();
        }
      });

      // 4. Hawa Mahal / Pink Palace facade (center-right)
      drawScaledMonument(W * 0.72, () => {
        const hmX = W * 0.72 + shift * 0.06;
        ctx.fillStyle = 'rgba(88, 28, 135, 0.75)';
        ctx.fillRect(hmX - 32, base - 58, 64, 58);
        ctx.fillRect(hmX - 20, base - 74, 40, 16);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
        for (let row = 0; row < 3; row++) {
          for (let col = -2; col <= 2; col++) {
            ctx.fillRect(hmX + col * 11 - 3, base - 50 + row * 14, 5, 7);
          }
        }
      });

      // 5. South Indian Temple Gopuram (far right)
      drawScaledMonument(W * 0.90, () => {
        const gopX = W * 0.90;
        ctx.fillStyle = 'rgba(30, 27, 75, 0.8)';
        for (let tier = 0; tier < 5; tier++) {
          const tw = 50 - tier * 8;
          ctx.fillRect(gopX - tw / 2, base - (tier + 1) * 13, tw, 13);
        }
      });
    };

    const drawAvatar = (x: number, y: number, groundY: number, isSliding: boolean, now: number) => {
      const e = engineRef.current;
      const prof = selectedProfession;
      const runBob = e.running && !e.isJumping && !isSliding ? Math.sin(now * 0.02) * 3.5 : 0;

      ctx.save();
      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x, groundY + 6, 32, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Relief aura
      if (e.invincibleTimer > 0) {
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y - 46, 56, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.shieldActive) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(x, y - 46, 52, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Floating relief toast right above avatar
      if (e.floatingToastTimer > 0 && e.floatingToastText) {
        const alpha = Math.min(1, e.floatingToastTimer * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 14px sans-serif';
        const tw = ctx.measureText(e.floatingToastText).width + 24;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, y - 142, tw, 28, 14);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.floatingToastText, x, y - 128);
        ctx.restore();
      }

      ctx.translate(x, y + runBob);
      ctx.scale(1.32, 1.32);

      if (isSliding) {
        ctx.fillStyle = prof.topColor;
        ctx.beginPath();
        ctx.roundRect(-26, -22, 52, 20, 8);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(-18, -24, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      // Legs + Shoes
      const legSwing = e.running && !e.isJumping ? Math.sin(now * 0.024) * 9 : 0;
      ctx.strokeStyle = prof.pantsColor;
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.lineTo(-8 + legSwing, -2);
      ctx.moveTo(6, -20);
      ctx.lineTo(8 - legSwing, -2);
      ctx.stroke();

      // Shoes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(-8 + legSwing, 0, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(8 - legSwing, 0, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Torso / Outfit with subtle shading
      ctx.fillStyle = prof.topColor;
      ctx.beginPath();
      ctx.roundRect(-15, -52, 30, 34, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Belt
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-14, -22, 28, 3.5);

      // Profession-specific outfit details
      if (prof.id === 'corporate') {
        ctx.fillStyle = prof.accentColor;
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(4, -30);
        ctx.lineTo(0, -23);
        ctx.lineTo(-4, -30);
        ctx.closePath();
        ctx.fill();
        // Laptop briefcase
        ctx.fillStyle = '#78350f';
        ctx.fillRect(15, -35, 14, 11);
      } else if (prof.id === 'doctor') {
        // Stethoscope
        ctx.strokeStyle = prof.accentColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -46, 9, 0, Math.PI);
        ctx.stroke();
        // Red cross on pocket
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-10, -42, 6, 2);
        ctx.fillRect(-8, -44, 2, 6);
      } else if (prof.id === 'delivery') {
        // Delivery backpack
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(-20, -49, 8, 22);
        ctx.fillStyle = prof.accentColor;
        ctx.fillRect(-14, -40, 28, 5);
      } else if (prof.id === 'teacher') {
        // Book stack
        ctx.fillStyle = prof.accentColor;
        ctx.fillRect(14, -40, 12, 5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(14, -34, 12, 5);
      } else if (prof.id === 'chef') {
        // Red apron
        ctx.fillStyle = prof.accentColor;
        ctx.fillRect(-10, -40, 20, 22);
      } else if (prof.id === 'school') {
        // School tie & backpack straps
        ctx.fillStyle = prof.accentColor;
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(3, -32);
        ctx.lineTo(0, -26);
        ctx.lineTo(-3, -32);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-19, -49, 6, 22);
      } else if (prof.id === 'college') {
        // Hoodie pocket & headphones
        ctx.fillStyle = prof.accentColor;
        ctx.fillRect(-9, -34, 18, 10);
      }

      // Head
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -64, 12, 0, Math.PI * 2);
      ctx.fill();

      // Gender & Hat/Hair styling
      if (prof.id === 'chef') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-11, -86, 22, 16, 6);
        ctx.fill();
      } else if (prof.id === 'delivery') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(0, -66, 13, Math.PI, 0);
        ctx.fill();
      } else if (prof.id === 'college') {
        // Headphones band
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -65, 13, Math.PI, 0);
        ctx.stroke();
      } else if (gender === 'woman') {
        // Long hair / ponytail
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, -66, 13, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-15, -66, 5, 18);
        ctx.fillRect(10, -66, 5, 18);
      } else {
        // Short hair for man
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, -67, 12, Math.PI, 0);
        ctx.fill();
      }

      ctx.restore();
    };

    const spawnWave = () => {
      const e = engineRef.current;
      const lanes: (-1 | 0 | 1)[] = [-1, 0, 1];
      const chosenLane = lanes[Math.floor(Math.random() * lanes.length)];
      const roll = Math.random();

      if (roll < 0.62) {
        const obs = obstacles[Math.floor(Math.random() * obstacles.length)];
        e.entities.push({
          id: e.nextEntityId++,
          kind: 'obstacle',
          lane: chosenLane,
          z: 1.0,
          obstacle: obs,
        });
        const otherLanes = lanes.filter((l) => l !== chosenLane);
        if (Math.random() < 0.6) {
          const coinLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
          e.entities.push({ id: e.nextEntityId++, kind: 'coin', lane: coinLane, z: 1.0 });
        }
      } else if (roll < 0.88) {
        e.entities.push({ id: e.nextEntityId++, kind: 'coin', lane: chosenLane, z: 1.0 });
      } else {
        const relief = RELIEFS[Math.floor(Math.random() * RELIEFS.length)];
        e.entities.push({
          id: e.nextEntityId++,
          kind: 'relief',
          lane: chosenLane,
          z: 1.0,
          relief,
        });
      }
    };

    const drawScene = (now: number) => {
      const e = engineRef.current;
      const dt = Math.min(0.05, (now - (e.lastFrameTime || now)) / 1000);
      e.lastFrameTime = now;

      const W = canvas.width;
      const H = canvas.height;
      const horizonY = H * (W < H ? 0.23 : 0.30);

      if (e.running) {
        const baseSpeed = Math.min(1.08, 0.42 + e.distanceMeters * 0.00055);
        e.speed = e.chillTimer > 0 ? baseSpeed * 0.65 : baseSpeed;
        e.roadOffset = (e.roadOffset + dt * e.speed * 3.6) % 1;
        e.skylineOffset += dt * e.speed;
        e.distanceMeters += dt * e.speed * 28;

        e.lanePos += (e.targetLane - e.lanePos) * Math.min(1, dt * 15);

        if (e.isJumping) {
          e.jumpHeight += e.jumpVelocity * dt * 11.5;
          e.jumpVelocity -= 39 * dt;
          if (e.jumpHeight <= 0) {
            e.jumpHeight = 0;
            e.jumpVelocity = 0;
            e.isJumping = false;
          }
        }

        if (e.slideTimer > 0) e.slideTimer = Math.max(0, e.slideTimer - dt);
        if (e.invincibleTimer > 0) e.invincibleTimer = Math.max(0, e.invincibleTimer - dt);
        if (e.doubleCoinTimer > 0) e.doubleCoinTimer = Math.max(0, e.doubleCoinTimer - dt);
        if (e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);
        if (e.floatingToastTimer > 0) e.floatingToastTimer = Math.max(0, e.floatingToastTimer - dt);

        if (e.invincibleTimer === 0 && e.doubleCoinTimer === 0 && e.chillTimer === 0 && !e.shieldActive) {
          setActiveReliefBanner('');
        }

        e.spawnTimer -= dt * (0.9 + e.speed * 0.85);
        if (e.spawnTimer <= 0) {
          spawnWave();
          e.spawnTimer = Math.max(0.42, 1.02 - e.speed * 0.34);
        }

        const surviving: ActiveEntity[] = [];
        for (const ent of e.entities) {
          ent.z -= dt * e.speed;

          if (ent.z <= 0.13 && ent.z >= 0.02 && Math.abs(ent.lane - e.lanePos) < 0.45) {
            if (ent.kind === 'coin') {
              e.coinsCollected += e.doubleCoinTimer > 0 ? 2 : 1;
              continue;
            }
            if (ent.kind === 'relief' && ent.relief) {
              const r = ent.relief;
              const prevCount = e.reliefCounts[r.title]?.count ?? 0;
              e.reliefCounts[r.title] = { emoji: r.emoji, count: prevCount + 1 };

              if (r.kind === 'chai') {
                e.shieldActive = true;
                e.floatingToastText = '☕ Cutting Chai Shield!';
                setActiveReliefBanner('☕ Cutting Chai Shield Active!');
              } else if (r.kind === 'kiss') {
                e.bonusPoints += 200;
                e.shieldActive = true;
                e.floatingToastText = "😘 Partner's Kiss! +200 & Shield";
                setActiveReliefBanner("😘 Partner's Kiss! +200 & Love Shield");
              } else if (r.kind === 'mithai') {
                e.bonusPoints += 180;
                e.invincibleTimer = 5.0;
                e.floatingToastText = "🍬 Grandparents' Mithai! Blessing";
                setActiveReliefBanner("🍬 Grandparents' Mithai! Blessing Shield");
              } else if (r.kind === 'lottery') {
                e.bonusPoints += 500;
                e.doubleCoinTimer = 6.0;
                e.floatingToastText = '🎟️ Lottery Win! +500 & 2× Coins';
                setActiveReliefBanner('🎟️ Lottery Win! +500 & 2× Coins');
              } else if (r.kind === 'car') {
                e.bonusPoints += 250;
                e.invincibleTimer = 5.0;
                e.floatingToastText = '🚗 New Car Turbo! Invincible';
                setActiveReliefBanner('🚗 New Car Turbo! +250 & Invincible');
              } else if (r.kind === 'salary') {
                e.bonusPoints += 150;
                e.doubleCoinTimer = 6.0;
                e.floatingToastText = '💰 Salary Credited! 2× Coins';
                setActiveReliefBanner('💰 Salary Credited! +150 & 2× Coins');
              } else if (r.kind === 'weekend') {
                e.bonusPoints += 100;
                e.chillTimer = 5.0;
                e.floatingToastText = '🌴 Long Weekend Chill Mode!';
                setActiveReliefBanner('🌴 Long Weekend Chill Mode!');
              } else if (r.kind === 'festive') {
                e.bonusPoints += 200;
                e.invincibleTimer = 4.0;
                e.floatingToastText = '🪔 Festive Bonus! Invincible!';
                setActiveReliefBanner('🪔 Festive Bonus! Invincible!');
              }
              e.floatingToastTimer = 2.4;
              continue;
            }
            if (ent.kind === 'obstacle' && ent.obstacle) {
              const obs = ent.obstacle;
              const dodgedByJump = obs.requiredAction === 'JUMP' && e.jumpHeight > 36;
              const dodgedBySlide = obs.requiredAction === 'SLIDE' && e.slideTimer > 0;

              if (!dodgedByJump && !dodgedBySlide) {
                if (e.invincibleTimer > 0) {
                  e.stressorsDodged += 1;
                  continue;
                }
                if (e.shieldActive) {
                  e.shieldActive = false;
                  e.stressorsDodged += 1;
                  setActiveReliefBanner('');
                  continue;
                }
                e.running = false;
                const finalScore = Math.floor(e.distanceMeters) + e.coinsCollected * 25 + e.bonusPoints;
                setScore(finalScore);
                setDistance(Math.floor(e.distanceMeters));
                setCoins(e.coinsCollected);
                setDefeatedBy(obs.gameOverMessage);
                setReliefSummary({ ...e.reliefCounts });
                setStressorsDodged(e.stressorsDodged);
                setHighScore((prev) => Math.max(prev, finalScore));
                setGameState('gameover');
                break;
              }
            }
          }

          if (ent.z > -0.08) {
            surviving.push(ent);
          } else if (ent.kind === 'obstacle') {
            e.stressorsDodged += 1;
          }
        }
        e.entities = surviving;

        setScore(Math.floor(e.distanceMeters) + e.coinsCollected * 25 + e.bonusPoints);
        setDistance(Math.floor(e.distanceMeters));
        setCoins(e.coinsCollected);
      }

      // Draw Sky + Indian Monuments Skyline
      drawIndianSkyline(W, horizonY, e.skylineOffset);

      // Draw Ground & 3-Lane Road
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      groundGrad.addColorStop(0, '#312e81');
      groundGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      const topLeft = projectLaneX(-1.55, 1, W, H);
      const topRight = projectLaneX(1.55, 1, W, H);
      const botLeft = projectLaneX(-1.55, 0, W, H);
      const botRight = projectLaneX(1.55, 0, W, H);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(topLeft, horizonY);
      ctx.lineTo(topRight, horizonY);
      ctx.lineTo(botRight, H);
      ctx.lineTo(botLeft, H);
      ctx.closePath();
      ctx.fill();

      // Festive Marigold / Neon Road Borders
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(topLeft, horizonY);
      ctx.lineTo(botLeft, H);
      ctx.moveTo(topRight, horizonY);
      ctx.lineTo(botRight, H);
      ctx.stroke();

      // Lane dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      for (const divLane of [-0.5, 0.5]) {
        for (let seg = 0; seg < 10; seg++) {
          const z1 = Math.min(1, (seg + e.roadOffset) / 10);
          const z2 = Math.min(1, (seg + e.roadOffset + 0.45) / 10);
          if (z1 >= 1) continue;
          ctx.beginPath();
          ctx.moveTo(projectLaneX(divLane, z1, W, H), projectY(z1, W, H));
          ctx.lineTo(projectLaneX(divLane, z2, W, H), projectY(z2, W, H));
          ctx.stroke();
        }
      }

      // Draw Entities
      const sorted = [...e.entities].sort((a, b) => b.z - a.z);
      for (const ent of sorted) {
        if (ent.z > 1 || ent.z < -0.05) continue;
        const x = projectLaneX(ent.lane, ent.z, W, H);
        const y = projectY(ent.z, W, H);
        const s = projectScale(ent.z, W);

        if (ent.kind === 'coin') {
          ctx.save();
          ctx.translate(x, y - 24 * s);
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 0, 14 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2 * s;
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = `bold ${Math.max(10, Math.round(14 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('₹', 0, 1);
          ctx.restore();
        } else if (ent.kind === 'relief' && ent.relief) {
          ctx.save();
          ctx.translate(x, y - 34 * s);
          ctx.fillStyle = `${ent.relief.colorHex}55`;
          ctx.beginPath();
          ctx.arc(0, 0, 28 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = ent.relief.colorHex;
          ctx.lineWidth = 2.5 * s;
          ctx.stroke();
          ctx.font = `${Math.max(14, Math.round(30 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ent.relief.emoji, 0, 0);

          // Relief name tag with pill backdrop
          if (s > 0.45) {
            ctx.font = `700 ${Math.max(10, Math.round(13 * s))}px sans-serif`;
            const labelW = ctx.measureText(ent.relief.title).width + 14 * s;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
            ctx.beginPath();
            ctx.roundRect(-labelW / 2, -46 * s, labelW, 18 * s, 8 * s);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillText(ent.relief.title, 0, -37 * s);
          }
          ctx.restore();
        } else if (ent.kind === 'obstacle' && ent.obstacle) {
          const obs = ent.obstacle;
          const bwObs = 104 * s;
          const bhObs = obs.requiredAction === 'SLIDE' ? 54 * s : 76 * s;
          const hoverOffset = obs.requiredAction === 'SLIDE' ? 54 * s : 0;

          ctx.save();
          ctx.translate(x, y - hoverOffset);
          ctx.fillStyle = obs.colorHex;
          ctx.beginPath();
          ctx.roundRect(-bwObs / 2, -bhObs, bwObs, bhObs, 12 * s);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5 * s;
          ctx.stroke();

          ctx.font = `${Math.max(15, Math.round(30 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(obs.emoji, 0, -bhObs * 0.62);

          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${Math.max(10, Math.round(13 * s))}px sans-serif`;
          ctx.fillText(obs.title.slice(0, 18), 0, -bhObs * 0.22);
          ctx.restore();
        }
      }

      // Draw Player Avatar
      const playerX = projectLaneX(e.lanePos, 0.08, W, H);
      const playerGroundY = projectY(0.08, W, H);
      drawAvatar(playerX, playerGroundY - e.jumpHeight, playerGroundY, e.slideTimer > 0, now);

      animId = requestAnimationFrame(drawScene);
    };

    animId = requestAnimationFrame(drawScene);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [gender, obstacles, selectedProfession, view]);

  // ============================================================================
  // PAGE 2: ALMOST FULL-SCREEN GAMEPLAY VIEW
  // ============================================================================
  if (view === 'play') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white select-none">
        {/* Compact Top HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900/90 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={exitToLobby}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              ← Lobby
            </button>
            <div className="text-sm font-bold text-amber-200">
              {gender === 'man' ? '👨' : '👩'} {selectedProfession.emoji} {selectedProfession.title}
            </div>
            {activeReliefBanner && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold">
                {activeReliefBanner}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <div>
              Score: <strong className="text-amber-300">{score}</strong>
            </div>
            <div>
              Distance: <strong className="text-sky-300">{distance}m</strong>
            </div>
            <div>
              Salary: <strong className="text-emerald-300">{coins}₹</strong>
            </div>
            <div>
              Best: <strong className="text-pink-300">{highScore}</strong>
            </div>
          </div>
        </div>

        {/* Full-Screen Canvas Stage */}
        <div
          ref={containerRef}
          className="relative flex-1 w-full h-full overflow-hidden"
          onTouchStart={(ev) => {
            const t = ev.touches[0];
            engineRef.current.touchStartX = t.clientX;
            engineRef.current.touchStartY = t.clientY;
          }}
          onTouchEnd={(ev) => {
            const t = ev.changedTouches[0];
            const dx = t.clientX - engineRef.current.touchStartX;
            const dy = t.clientY - engineRef.current.touchStartY;
            if (Math.abs(dx) > Math.abs(dy)) {
              if (dx > 25) moveRight();
              else if (dx < -25) moveLeft();
            } else {
              if (dy < -25) triggerJump();
              else if (dy > 25) triggerSlide();
            }
          }}
        >
          <canvas ref={canvasRef} className="block w-full h-full" />

          {/* Floating Thumb Controls (split left/right for 19.5:9 mobile screens) */}
          {gameState === 'playing' && (
            <div className="absolute bottom-5 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto opacity-85 hover:opacity-100 transition">
                <button
                  onClick={moveLeft}
                  aria-label="Move Left"
                  className="w-12 h-12 sm:w-11 sm:h-11 rounded-2xl bg-slate-900/80 border border-white/25 text-base font-bold cursor-pointer active:scale-95"
                >
                  ◀
                </button>
                <button
                  onClick={moveRight}
                  aria-label="Move Right"
                  className="w-12 h-12 sm:w-11 sm:h-11 rounded-2xl bg-slate-900/80 border border-white/25 text-base font-bold cursor-pointer active:scale-95"
                >
                  ▶
                </button>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto opacity-85 hover:opacity-100 transition">
                <button
                  onClick={triggerJump}
                  className="px-4 h-12 sm:h-11 rounded-2xl bg-purple-900/80 border border-purple-300/35 text-xs sm:text-sm font-bold cursor-pointer active:scale-95"
                >
                  ▲ Jump
                </button>
                <button
                  onClick={triggerSlide}
                  className="px-4 h-12 sm:h-11 rounded-2xl bg-amber-900/80 border border-amber-300/35 text-xs sm:text-sm font-bold cursor-pointer active:scale-95"
                >
                  ▼ Slide
                </button>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameState === 'gameover' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-y-auto">
              {/* Survived Avatar & Praise Badge */}
              <div className="flex items-center gap-3 bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 border border-amber-300/40 rounded-2xl px-4 py-2.5 mb-3">
                <span className="text-3xl">{gender === 'man' ? '👨' : '👩'}</span>
                <span className="text-3xl">{selectedProfession.emoji}</span>
                <div className="text-left">
                  <div className="text-[11px] uppercase tracking-wider text-amber-300 font-bold">
                    {score >= 1200
                      ? '🏆 Unstoppable Legend'
                      : score >= 600
                        ? '🔥 Metro Hustler'
                        : '💪 Everyday Hero'}
                  </div>
                  <div className="text-sm font-bold text-white">
                    {selectedProfession.title} Survived {stressorsDodged} Stressors!
                  </div>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-pink-300 mb-1">Rat Race Over!</h2>
              <p className="text-sm sm:text-base text-amber-200 font-medium mb-3 max-w-lg">{defeatedBy}</p>

              <div className="grid grid-cols-4 gap-2 w-full max-w-xl mb-4">
                <div className="bg-white/5 border border-white/10 rounded-xl py-2 px-2">
                  <div className="text-[10px] uppercase text-slate-400">Score</div>
                  <div className="text-base font-extrabold text-amber-300">{score}</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl py-2 px-2">
                  <div className="text-[10px] uppercase text-slate-400">Distance</div>
                  <div className="text-base font-extrabold text-sky-300">{distance}m</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl py-2 px-2">
                  <div className="text-[10px] uppercase text-slate-400">Salary</div>
                  <div className="text-base font-extrabold text-emerald-300">{coins}₹</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl py-2 px-2">
                  <div className="text-[10px] uppercase text-slate-400">Dodged</div>
                  <div className="text-base font-extrabold text-pink-300">{stressorsDodged}</div>
                </div>
              </div>

              {/* Reliefs Earned vs Stressors Faced Summary */}
              <div className="w-full max-w-xl bg-white/5 border border-white/15 rounded-2xl p-4 mb-4 text-left space-y-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                    Reliefs You Earned Along the Way
                  </div>
                  {Object.keys(reliefSummary).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(reliefSummary).map(([title, info]) => (
                        <span
                          key={title}
                          className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200"
                        >
                          {info.emoji} {title} ×{info.count}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400">
                      No reliefs grabbed this run — try catching Chai, Mithai, or a Partner&apos;s Kiss next time!
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-white/10">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1">
                    A Note for Your Journey
                  </div>
                  <p className="text-xs sm:text-sm italic text-slate-200 leading-relaxed">
                    &ldquo;{motivatingLine}&rdquo;
                  </p>
                </div>
              </div>

              {!scoreSubmitted ? (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(ev) => setPlayerName(ev.target.value)}
                    maxLength={24}
                    placeholder="Your Name"
                    className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                  <button
                    onClick={submitCurrentScore}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold transition cursor-pointer"
                  >
                    Save Score
                  </button>
                </div>
              ) : (
                <div className="text-xs text-emerald-300 mb-4">✓ Score saved to leaderboard!</div>
              )}

              {/* Share My Score */}
              <div className="w-full max-w-xl bg-white/5 border border-white/15 rounded-2xl p-3 mb-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300 mb-2">
                  Share My Score
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={handleDownloadScoreCard}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:bg-amber-500/30 text-xs font-semibold cursor-pointer"
                  >
                    📸 Download Score Card
                  </button>
                  <button
                    onClick={handleNativeShare}
                    className="px-3 py-1.5 rounded-lg bg-purple-500/25 border border-purple-400/40 text-purple-200 hover:bg-purple-500/35 text-xs font-semibold cursor-pointer"
                  >
                    {copiedShare ? '✓ Copied!' : '📤 Share / Copy'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(getShareText())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30 text-xs font-semibold"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 hover:bg-sky-500/30 text-xs font-semibold"
                  >
                    X / Twitter
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={launchFullScreenRun}
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition cursor-pointer"
                >
                  Run Again
                </button>
                <button
                  onClick={exitToLobby}
                  className="px-5 py-2.5 rounded-xl font-semibold text-slate-200 bg-white/10 hover:bg-white/20 transition cursor-pointer"
                >
                  Lobby &amp; Scoreboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // PAGE 1: LOBBY, AVATAR CUSTOMIZER, HOW-TO-PLAY & SCOREBOARD
  // ============================================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/portfolio#projects"
              className="inline-flex items-center gap-2 text-sm text-purple-300 hover:text-white transition mb-1"
            >
              ← Back to Portfolio
            </Link>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-pink-300 to-purple-300 bg-clip-text text-transparent">
              🏃 Daily Rat Race
            </h1>
            <p className="text-sm text-slate-200 mt-1 max-w-2xl">
              Dedicated to every common person&apos;s everyday journey — dodging delayed trains, bad neighbours, flat tyres &amp; overtime, while celebrating chai breaks, family mithai &amp; small wins.
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              apiConnected
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-purple-500/20 border-purple-400/40 text-purple-200'
            }`}
          >
            {apiConnected ? '● Spring Boot API Connected' : '● Local Mode (Spring Boot Ready)'}
          </span>
        </div>

        {/* Avatar Customizer + Play CTA */}
        <div className="bg-slate-900/75 backdrop-blur-md border border-white/15 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Choose Your Runner &amp; Profession</h2>
              <p className="text-xs text-slate-400">
                Your character wears this outfit while running past Indian monuments
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setGender('man')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition ${
                  gender === 'man' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                👨 Man
              </button>
              <button
                onClick={() => setGender('woman')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition ${
                  gender === 'woman' ? 'bg-pink-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                👩 Woman
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
            {PROFESSIONS.map((prof) => {
              const active = prof.id === professionId;
              return (
                <button
                  key={prof.id}
                  onClick={() => setProfessionId(prof.id)}
                  className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-purple-600/30 border-amber-300 shadow-lg shadow-purple-500/20'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="text-2xl mb-1">{prof.emoji}</div>
                  <div className="font-bold text-sm text-white">{prof.title}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{prof.tagline}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div>
              {/* Desktop Keyboard Tutorial */}
              <div className="hidden sm:block text-xs text-slate-300">
                Controls: <kbd className="px-1.5 py-0.5 bg-white/10 rounded">←</kbd>{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">→</kbd> / <kbd className="px-1.5 py-0.5 bg-white/10 rounded">A</kbd>{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">D</kbd> Switch Lane •{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">↑</kbd> /{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Space</kbd> Jump •{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">↓</kbd> Slide •{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Esc</kbd> Lobby
              </div>

              {/* Mobile Touch Tutorial */}
              <div className="sm:hidden bg-amber-500/10 border border-amber-400/30 rounded-xl p-3 text-xs text-amber-100 space-y-1">
                <div className="font-bold text-amber-300">📱 Mobile Touch Controls</div>
                <div>• <strong>Swipe Left / Right</strong> to switch lanes</div>
                <div>• <strong>Swipe Up</strong> to Jump • <strong>Swipe Down</strong> to Slide</div>
                <div>• Or tap the on-screen ◀ ▲ ▼ ▶ buttons!</div>
              </div>
            </div>

            <button
              onClick={launchFullScreenRun}
              className="px-8 py-3.5 rounded-xl font-extrabold text-base text-white bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:brightness-110 shadow-xl shadow-pink-500/25 transition cursor-pointer"
            >
              Launch Full-Screen Run →
            </button>
          </div>
        </div>

        {/* Stressors, Reliefs & Leaderboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Stressors */}
          <div className="bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-300 mb-3">
              Daily Stressors to Dodge
            </h3>
            <div className="space-y-2">
              {obstacles.map((obs) => (
                <div
                  key={obs.id}
                  className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{obs.emoji}</span>
                    <div>
                      <div className="font-semibold text-white">{obs.title}</div>
                      <div className="text-slate-400">{obs.category}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-purple-200 font-medium">
                    {obs.actionHint}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Reliefs */}
          <div className="bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300 mb-3">
              Daily Relief Power-Ups
            </h3>
            <div className="space-y-2.5">
              {RELIEFS.map((rel) => (
                <div
                  key={rel.kind}
                  className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2.5 text-xs"
                >
                  <span className="text-2xl">{rel.emoji}</span>
                  <div>
                    <div className="font-semibold text-white">{rel.title}</div>
                    <div className="text-slate-300">{rel.effectText}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
              💡 Collect <strong>Salary Coins (₹)</strong> along the road to boost your score faster!
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">
              Top Rat Race Survivors
            </h3>
            <div className="space-y-2">
              {leaderboard.slice(0, 8).map((entry, idx) => (
                <div
                  key={`${entry.playerName}-${idx}`}
                  className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-300 w-5">#{idx + 1}</span>
                    <div>
                      <div className="font-semibold text-white">{entry.playerName}</div>
                      <div className="text-[11px] text-slate-400">
                        {entry.distanceMeters}m • {entry.coinsCollected}₹
                      </div>
                    </div>
                  </div>
                  <span className="font-bold text-pink-300">{entry.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
