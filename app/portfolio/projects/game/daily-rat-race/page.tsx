'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type ObstacleCategory = 'BOSS' | 'INFLATION' | 'DISASTER';
type ObstacleAction = 'JUMP' | 'SLIDE';

interface ObstacleDef {
  id: string;
  category: ObstacleCategory;
  title: string;
  actionHint: string;
  gameOverMessage: string;
  colorHex: string;
  emoji: string;
  requiredAction: ObstacleAction;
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
  kind: 'obstacle' | 'coin' | 'shield';
  lane: -1 | 0 | 1;
  z: number; // 1.0 = horizon, 0.0 = player
  obstacle?: ObstacleDef;
}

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
    playerName: 'CommonMan',
    score: 980,
    distanceMeters: 560,
    coinsCollected: 28,
    defeatedBy: 'Crushed by sky-high Inflation & Groceries Bill!',
  },
  {
    playerName: 'Rohan',
    score: 640,
    distanceMeters: 390,
    coinsCollected: 19,
    defeatedBy: 'Stuck in a Monday Monsoon Flood & Traffic Disaster!',
  },
];

const API_BASE = 'http://localhost:8080/api/game';
const LOCAL_STORAGE_KEY = 'daily_rat_race_leaderboard_v1';

export default function DailyRatRacePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [defeatedBy, setDefeatedBy] = useState('');
  const [playerName, setPlayerName] = useState('Common Man');
  const [apiConnected, setApiConnected] = useState(false);
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>(DEFAULT_LEADERBOARD);
  const [obstacles, setObstacles] = useState<ObstacleDef[]>(DEFAULT_OBSTACLES);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

  // Mutable game loop state in ref for 60fps Canvas performance
  const engineRef = useRef({
    running: false,
    targetLane: 0 as -1 | 0 | 1,
    lanePos: 0,
    jumpHeight: 0,
    jumpVelocity: 0,
    isJumping: false,
    slideTimer: 0,
    shieldTimer: 0,
    speed: 0.42,
    distanceMeters: 0,
    coinsCollected: 0,
    score: 0,
    roadOffset: 0,
    spawnTimer: 0,
    nextEntityId: 1,
    entities: [] as ActiveEntity[],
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
            const mapped: ObstacleDef[] = cfg.obstacles.map((o: Omit<ObstacleDef, 'requiredAction'>) => ({
              ...o,
              requiredAction: o.category === 'INFLATION' ? 'SLIDE' : 'JUMP',
            }));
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
    if (e.targetLane > -1) {
      e.targetLane = (e.targetLane - 1) as -1 | 0 | 1;
    }
  }, []);

  const moveRight = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (e.targetLane < 1) {
      e.targetLane = (e.targetLane + 1) as -1 | 0 | 1;
    }
  }, []);

  const triggerJump = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (!e.isJumping) {
      e.isJumping = true;
      e.jumpVelocity = 15.5;
      e.slideTimer = 0;
    }
  }, []);

  const triggerSlide = useCallback(() => {
    const e = engineRef.current;
    if (!e.running) return;
    if (e.isJumping) {
      // Fast-fall into slide
      e.jumpVelocity = -18;
    }
    e.slideTimer = 0.65;
  }, []);

  const startGame = useCallback(() => {
    const e = engineRef.current;
    e.running = true;
    e.targetLane = 0;
    e.lanePos = 0;
    e.jumpHeight = 0;
    e.jumpVelocity = 0;
    e.isJumping = false;
    e.slideTimer = 0;
    e.shieldTimer = 0;
    e.speed = 0.42;
    e.distanceMeters = 0;
    e.coinsCollected = 0;
    e.score = 0;
    e.roadOffset = 0;
    e.spawnTimer = 0.5;
    e.entities = [];
    e.lastFrameTime = performance.now();

    setScore(0);
    setDistance(0);
    setCoins(0);
    setShieldActive(false);
    setDefeatedBy('');
    setScoreSubmitted(false);
    setGameState('playing');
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
    if (updatedLocal[0]) {
      setHighScore(updatedLocal[0].score);
    }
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

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
        ev.preventDefault();
      }
      if (gameState !== 'playing') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          startGame();
        }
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
  }, [gameState, moveLeft, moveRight, startGame, triggerJump, triggerSlide]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const projectLaneX = (lane: number, z: number, width: number) => {
      // z = 1 (horizon) -> narrow; z = 0 (player) -> wide
      const t = 1 - z;
      const roadHalfBottom = width * 0.38;
      const roadHalfTop = width * 0.07;
      const halfWidth = roadHalfTop + (roadHalfBottom - roadHalfTop) * Math.pow(t, 1.35);
      return width / 2 + lane * (halfWidth * 0.62);
    };

    const projectY = (z: number, height: number) => {
      const horizonY = height * 0.28;
      const groundY = height * 0.90;
      const t = 1 - z;
      return horizonY + (groundY - horizonY) * Math.pow(t, 1.55);
    };

    const projectScale = (z: number) => {
      const t = 1 - z;
      return 0.24 + 0.96 * Math.pow(t, 1.25);
    };

    const spawnWave = () => {
      const e = engineRef.current;
      const lanes: (-1 | 0 | 1)[] = [-1, 0, 1];
      const chosenLane = lanes[Math.floor(Math.random() * lanes.length)];
      const roll = Math.random();

      if (roll < 0.64) {
        const obs = obstacles[Math.floor(Math.random() * obstacles.length)];
        e.entities.push({
          id: e.nextEntityId++,
          kind: 'obstacle',
          lane: chosenLane,
          z: 1.0,
          obstacle: obs,
        });
        // Occasionally add a coin in another lane to reward switching
        const otherLanes = lanes.filter((l) => l !== chosenLane);
        if (Math.random() < 0.55) {
          const coinLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
          e.entities.push({
            id: e.nextEntityId++,
            kind: 'coin',
            lane: coinLane,
            z: 1.0,
          });
        }
      } else if (roll < 0.92) {
        e.entities.push({
          id: e.nextEntityId++,
          kind: 'coin',
          lane: chosenLane,
          z: 1.0,
        });
      } else {
        e.entities.push({
          id: e.nextEntityId++,
          kind: 'shield',
          lane: chosenLane,
          z: 1.0,
        });
      }
    };

    const drawScene = (now: number) => {
      const e = engineRef.current;
      const dt = Math.min(0.05, (now - (e.lastFrameTime || now)) / 1000);
      e.lastFrameTime = now;

      const W = canvas.width;
      const H = canvas.height;
      const horizonY = H * 0.28;

      // 1. Update physics if running
      if (e.running) {
        e.speed = Math.min(1.05, 0.42 + e.distanceMeters * 0.00055);
        e.roadOffset = (e.roadOffset + dt * e.speed * 3.5) % 1;
        e.distanceMeters += dt * e.speed * 28;
        e.score = Math.floor(e.distanceMeters) + e.coinsCollected * 25;

        // Smooth lane transition
        e.lanePos += (e.targetLane - e.lanePos) * Math.min(1, dt * 14);

        // Jump physics
        if (e.isJumping) {
          e.jumpHeight += e.jumpVelocity * dt * 11;
          e.jumpVelocity -= 38 * dt;
          if (e.jumpHeight <= 0) {
            e.jumpHeight = 0;
            e.jumpVelocity = 0;
            e.isJumping = false;
          }
        }

        // Timers
        if (e.slideTimer > 0) e.slideTimer = Math.max(0, e.slideTimer - dt);
        if (e.shieldTimer > 0) {
          e.shieldTimer = Math.max(0, e.shieldTimer - dt);
          if (e.shieldTimer === 0) setShieldActive(false);
        }

        // Spawn obstacles & coins
        e.spawnTimer -= dt * (0.9 + e.speed * 0.8);
        if (e.spawnTimer <= 0) {
          spawnWave();
          e.spawnTimer = Math.max(0.45, 1.05 - e.speed * 0.35);
        }

        // Move entities & check collisions
        const surviving: ActiveEntity[] = [];
        for (const ent of e.entities) {
          ent.z -= dt * e.speed;

          // Collision window near player (z between 0.04 and 0.14)
          if (ent.z <= 0.13 && ent.z >= 0.02 && Math.abs(ent.lane - e.lanePos) < 0.45) {
            if (ent.kind === 'coin') {
              e.coinsCollected += 1;
              continue;
            }
            if (ent.kind === 'shield') {
              e.shieldTimer = 5.0;
              setShieldActive(true);
              continue;
            }
            if (ent.kind === 'obstacle' && ent.obstacle) {
              const obs = ent.obstacle;
              const dodgedByJump = obs.requiredAction === 'JUMP' && e.jumpHeight > 36;
              const dodgedBySlide = obs.requiredAction === 'SLIDE' && e.slideTimer > 0;
              if (!dodgedByJump && !dodgedBySlide) {
                if (e.shieldTimer > 0) {
                  // Shield absorbs one hit!
                  e.shieldTimer = 0;
                  setShieldActive(false);
                  continue;
                }
                // Game Over!
                e.running = false;
                const finalScore = Math.floor(e.distanceMeters) + e.coinsCollected * 25;
                setScore(finalScore);
                setDistance(Math.floor(e.distanceMeters));
                setCoins(e.coinsCollected);
                setDefeatedBy(obs.gameOverMessage);
                setHighScore((prev) => Math.max(prev, finalScore));
                setGameState('gameover');
                break;
              }
            }
          }

          if (ent.z > -0.08) {
            surviving.push(ent);
          }
        }
        e.entities = surviving;

        setScore(Math.floor(e.distanceMeters) + e.coinsCollected * 25);
        setDistance(Math.floor(e.distanceMeters));
        setCoins(e.coinsCollected);
      }

      // 2. Draw Sky & City Skyline
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(1, '#6d28d9');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, horizonY);

      // Skyline silhouettes
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      const buildings = [40, 75, 55, 95, 65, 85, 45, 90, 60, 78, 50];
      const bw = W / buildings.length;
      buildings.forEach((bh, idx) => {
        ctx.fillRect(idx * bw + 2, horizonY - bh, bw - 4, bh);
      });

      // 3. Draw Ground & Perspective 3-Lane Road
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      groundGrad.addColorStop(0, '#312e81');
      groundGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      const topLeft = projectLaneX(-1.55, 1, W);
      const topRight = projectLaneX(1.55, 1, W);
      const botLeft = projectLaneX(-1.55, 0, W);
      const botRight = projectLaneX(1.55, 0, W);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(topLeft, horizonY);
      ctx.lineTo(topRight, horizonY);
      ctx.lineTo(botRight, H);
      ctx.lineTo(botLeft, H);
      ctx.closePath();
      ctx.fill();

      // Road edge glow lines
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(topLeft, horizonY);
      ctx.lineTo(botLeft, H);
      ctx.moveTo(topRight, horizonY);
      ctx.lineTo(botRight, H);
      ctx.stroke();

      // Animated lane dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      for (const divLane of [-0.5, 0.5]) {
        for (let seg = 0; seg < 10; seg++) {
          const z1 = Math.min(1, (seg + e.roadOffset) / 10);
          const z2 = Math.min(1, (seg + e.roadOffset + 0.45) / 10);
          if (z1 >= 1) continue;
          ctx.beginPath();
          ctx.moveTo(projectLaneX(divLane, z1, W), projectY(z1, H));
          ctx.lineTo(projectLaneX(divLane, z2, W), projectY(z2, H));
          ctx.stroke();
        }
      }

      // 4. Draw Entities (far-to-near painter's algorithm)
      const sorted = [...e.entities].sort((a, b) => b.z - a.z);
      for (const ent of sorted) {
        if (ent.z > 1 || ent.z < -0.05) continue;
        const x = projectLaneX(ent.lane, ent.z, W);
        const y = projectY(ent.z, H);
        const s = projectScale(ent.z);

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
        } else if (ent.kind === 'shield') {
          ctx.save();
          ctx.translate(x, y - 26 * s);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, 20 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = `${Math.max(12, Math.round(24 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('☕', 0, 0);
          ctx.restore();
        } else if (ent.kind === 'obstacle' && ent.obstacle) {
          const obs = ent.obstacle;
          const bwObs = 72 * s;
          const bhObs = obs.requiredAction === 'SLIDE' ? 38 * s : 56 * s;
          const hoverOffset = obs.requiredAction === 'SLIDE' ? 46 * s : 0;

          ctx.save();
          ctx.translate(x, y - hoverOffset);

          // Obstacle box
          ctx.fillStyle = obs.colorHex;
          ctx.beginPath();
          ctx.roundRect(-bwObs / 2, -bhObs, bwObs, bhObs, 10 * s);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2 * s;
          ctx.stroke();

          // Emoji + label
          ctx.font = `${Math.max(12, Math.round(22 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(obs.emoji, 0, -bhObs * 0.62);

          ctx.fillStyle = '#ffffff';
          ctx.font = `700 ${Math.max(8, Math.round(10 * s))}px sans-serif`;
          ctx.fillText(obs.category, 0, -bhObs * 0.24);
          ctx.restore();
        }
      }

      // 5. Draw Common Man Runner
      const playerX = projectLaneX(e.lanePos, 0.08, W);
      const playerGroundY = projectY(0.08, H);
      const playerY = playerGroundY - e.jumpHeight;
      const isSliding = e.slideTimer > 0;
      const runBob = e.running && !e.isJumping && !isSliding ? Math.sin(now * 0.02) * 3 : 0;

      ctx.save();
      // Shadow on ground
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerGroundY + 4, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shield aura
      if (e.shieldTimer > 0) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(playerX, playerY - 32, 36, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.translate(playerX, playerY + runBob);

      if (isSliding) {
        // Sliding pose
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.roundRect(-24, -22, 48, 20, 8);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(-16, -24, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Legs
        const legSwing = e.running && !e.isJumping ? Math.sin(now * 0.022) * 8 : 0;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, -20);
        ctx.lineTo(-8 + legSwing, 0);
        ctx.moveTo(6, -20);
        ctx.lineTo(8 - legSwing, 0);
        ctx.stroke();

        // Torso (office shirt + tie)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-14, -50, 28, 32, 7);
        ctx.fill();

        // Tie
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.moveTo(0, -48);
        ctx.lineTo(4, -30);
        ctx.lineTo(0, -24);
        ctx.lineTo(-4, -30);
        ctx.closePath();
        ctx.fill();

        // Briefcase
        ctx.fillStyle = '#78350f';
        ctx.fillRect(14, -34, 14, 11);

        // Head
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, -62, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animId = requestAnimationFrame(drawScene);
    };

    animId = requestAnimationFrame(drawScene);
    return () => cancelAnimationFrame(animId);
  }, [obstacles]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white px-4 py-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <Link
              href="/portfolio#projects"
              className="inline-flex items-center gap-2 text-sm text-purple-300 hover:text-white transition mb-1"
            >
              ← Back to Portfolio
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200 bg-clip-text text-transparent">
              🏃 Daily Rat Race
            </h1>
            <p className="text-sm text-slate-300">
              Temple Run–style endless runner • Dodge your Boss, Inflation &amp; Daily Disasters
            </p>
          </div>

          <div className="flex items-center gap-3">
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
        </div>

        {/* Main Grid: Game Canvas + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Game Stage */}
          <div className="lg:col-span-2 bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-2xl">
            {/* HUD */}
            <div className="grid grid-cols-4 gap-2 mb-3 text-center">
              <div className="bg-white/5 rounded-xl py-2 px-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Score</div>
                <div className="text-lg font-bold text-amber-300">{score}</div>
              </div>
              <div className="bg-white/5 rounded-xl py-2 px-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Distance</div>
                <div className="text-lg font-bold text-sky-300">{distance}m</div>
              </div>
              <div className="bg-white/5 rounded-xl py-2 px-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Salary ₹</div>
                <div className="text-lg font-bold text-emerald-300">{coins}</div>
              </div>
              <div className="bg-white/5 rounded-xl py-2 px-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Best</div>
                <div className="text-lg font-bold text-pink-300">{highScore}</div>
              </div>
            </div>

            {shieldActive && (
              <div className="mb-2 text-center text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-lg py-1">
                ☕ Chai Break Shield Active — Next obstacle absorbed!
              </div>
            )}

            {/* Canvas Container */}
            <div
              className="relative w-full overflow-hidden rounded-xl border border-purple-400/25 bg-slate-950"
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
              <canvas
                ref={canvasRef}
                width={680}
                height={430}
                className="w-full h-auto block"
              />

              {/* Ready Overlay */}
              {gameState === 'ready' && (
                <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-4xl mb-2">🏃‍♂️💼</div>
                  <h2 className="text-2xl font-bold mb-2">Survive the Daily Rat Race!</h2>
                  <p className="text-sm text-slate-300 max-w-md mb-5">
                    Jump over your <strong>Angry Boss</strong> &amp; <strong>Monsoon Floods</strong>,
                    slide under <strong>Inflation &amp; Rent Hikes</strong>, and grab <strong>Salary Coins (₹)</strong> &amp; <strong>Chai Shields (☕)</strong>.
                  </p>
                  <button
                    onClick={startGame}
                    className="px-7 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-lg shadow-purple-500/30 transition cursor-pointer"
                  >
                    Start Running
                  </button>
                </div>
              )}

              {/* Game Over Overlay */}
              {gameState === 'gameover' && (
                <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-3xl mb-1">😵</div>
                  <h2 className="text-2xl font-extrabold text-pink-300 mb-1">Rat Race Over!</h2>
                  <p className="text-sm text-amber-200 font-medium mb-4 max-w-md">{defeatedBy}</p>
                  <div className="text-sm text-slate-300 mb-4">
                    Final Score: <strong className="text-white">{score}</strong> • Distance:{' '}
                    <strong className="text-white">{distance}m</strong> • Coins:{' '}
                    <strong className="text-white">{coins}</strong>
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

                  <button
                    onClick={startGame}
                    className="px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition cursor-pointer"
                  >
                    Run Again
                  </button>
                </div>
              )}
            </div>

            {/* Mobile / On-Screen Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                Controls: <kbd className="px-1.5 py-0.5 bg-white/10 rounded">←</kbd>{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">→</kbd> Switch Lane •{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">↑</kbd> /{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Space</kbd> Jump •{' '}
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded">↓</kbd> Slide
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={moveLeft}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold cursor-pointer"
                >
                  ◀ Left
                </button>
                <button
                  onClick={triggerJump}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold cursor-pointer"
                >
                  ▲ Jump
                </button>
                <button
                  onClick={triggerSlide}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold cursor-pointer"
                >
                  ▼ Slide
                </button>
                <button
                  onClick={moveRight}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold cursor-pointer"
                >
                  Right ▶
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Obstacles Guide & Leaderboard */}
          <div className="space-y-4">
            <div className="bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-300 mb-3">
                Daily Obstacles
              </h3>
              <div className="space-y-2.5">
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

            <div className="bg-slate-900/70 backdrop-blur-md border border-white/15 rounded-2xl p-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">
                Top Rat Race Survivors
              </h3>
              <div className="space-y-2">
                {leaderboard.slice(0, 6).map((entry, idx) => (
                  <div
                    key={`${entry.playerName}-${idx}`}
                    className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-300 w-4">#{idx + 1}</span>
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
    </div>
  );
}
