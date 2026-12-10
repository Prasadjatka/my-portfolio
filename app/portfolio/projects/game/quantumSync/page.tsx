'use client';

import React, { useState, useEffect, useRef } from 'react';

type GameState = 'WELCOME' | 'ACTIVE' | 'INTERMISSION' | 'SUMMARY';

interface CardItem {
  value: number;
  label: string;
  isRevealed: boolean;
  isCleared: boolean;
}

const LEVEL_CONFIGS = {
  1: {
    totalPairs: 8,
    timeLimit: 60000,
    deck: [
      { val: 12, label: "12" }, { val: 12, label: "4 × 3" },
      { val: 8,  label: "8" },  { val: 8,  label: "5 + 3" },
      { val: 20, label: "20" }, { val: 20, label: "40 ÷ 2" },
      { val: 15, label: "15" }, { val: 15, label: "9 + 6" },
      { val: 6,  label: "6" },  { val: 6,  label: "18 ÷ 3" },
      { val: 16, label: "16" }, { val: 16, label: "4 × 4" },
      { val: 10, label: "10" }, { val: 10, label: "14 - 4" },
      { val: 25, label: "25" }, { val: 25, label: "5 × 5" }
    ]
  },
  2: {
    totalPairs: 8,
    timeLimit: 75000,
    deck: [
      { val: 8,  label: "8" },   { val: 8,  label: "2x - 4 = 12" },
      { val: 5,  label: "5" },   { val: 5,  label: "3x + 2 = 17" },
      { val: 12, label: "12" },  { val: 12, label: "x ÷ 3 = 4" },
      { val: 9,  label: "9" },   { val: 9,  label: "√81" },
      { val: 4,  label: "4" },   { val: 4,  label: "x² = 16" },
      { val: 11, label: "11" },  { val: 11, label: "x + 13 = 24" },
      { val: 2,  label: "2" },   { val: 2,  label: "5x = 10" },
      { val: 15, label: "15" },  { val: 15, label: "30 - x = 15" }
    ]
  }
};

const GRID_SIZE = 4;
const CANVAS_WIDTH = 440;
const CELL_SIZE = CANVAS_WIDTH / GRID_SIZE;

export default function QuantumSync() {
  const [gameState, setGameState] = useState<GameState>('WELCOME');
  const [currentLevel, setCurrentLevel] = useState<1 | 2>(1);
  const [pairsCleared, setPairsCleared] = useState(0);
  const [remainingTime, setRemainingTime] = useState(60000);
  const [summaryData, setSummaryData] = useState({
    isVictory: false,
    title: 'Simulation Terminated',
    desc: 'Grid pairing calibration sequence exceeded standard operating timeframe windows.'
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardsRef = useRef<CardItem[]>([]);
  const firstSelectedIdxRef = useRef<number | null>(null);
  const lockTurnRef = useRef<boolean>(false);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(0);

  const stateRef = useRef(gameState);
  useEffect(() => { stateRef.current = gameState; }, [gameState]);

  const buildShuffledDeck = (level: 1 | 2): CardItem[] => {
    let pool = JSON.parse(JSON.stringify(LEVEL_CONFIGS[level].deck));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.map((item: { val: number; label: string }) => ({
      value: item.val,
      label: item.label,
      isRevealed: false,
      isCleared: false
    }));
  };

  const startSimulation = (level: 1 | 2) => {
    const config = LEVEL_CONFIGS[level];
    setCurrentLevel(level);
    setPairsCleared(0);
    setRemainingTime(config.timeLimit);
    
    cardsRef.current = buildShuffledDeck(level);
    firstSelectedIdxRef.current = null;
    lockTurnRef.current = false;
    lastTimestampRef.current = performance.now();

    setGameState('ACTIVE');
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stateRef.current !== 'ACTIVE' || lockTurnRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const targetX = Math.floor(clickX / (rect.width / GRID_SIZE));
    const targetY = Math.floor(clickY / (rect.height / GRID_SIZE));
    const index = targetY * GRID_SIZE + targetX;

    const cards = cardsRef.current;
    if (index < 0 || index >= cards.length || cards[index].isRevealed || cards[index].isCleared) return;

    cards[index].isRevealed = true;

    if (firstSelectedIdxRef.current === null) {
      firstSelectedIdxRef.current = index;
    } else {
      const firstIdx = firstSelectedIdxRef.current;
      lockTurnRef.current = true;
      
      const card1 = cards[firstIdx];
      const card2 = cards[index];

      if (card1.value === card2.value) {
        card1.isCleared = true;
        card2.isCleared = true;
        const nextPairsCleared = pairsCleared + 1;
        setPairsCleared(nextPairsCleared);

        firstSelectedIdxRef.current = null;
        lockTurnRef.current = false;

        if (nextPairsCleared === LEVEL_CONFIGS[currentLevel].totalPairs) {
          if (currentLevel === 1) {
            setGameState('INTERMISSION');
          } else {
            setSummaryData({
              isVictory: true,
              title: "Mainframe Stabilized",
              desc: "Complete system calibration achieved across all processing tracks."
            });
            setGameState('SUMMARY');
          }
        }
      } else {
        setTimeout(() => {
          card1.isRevealed = false;
          card2.isRevealed = false;
          firstSelectedIdxRef.current = null;
          lockTurnRef.current = false;
        }, 750);
      }
    }
  };

  useEffect(() => {
    if (gameState !== 'ACTIVE') {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const renderLoop = (timestamp: number) => {
      if (stateRef.current !== 'ACTIVE') return;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const deltaTime = timestamp - lastTimestampRef.current;
      lastTimestampRef.current = timestamp;

      setRemainingTime((prevTime) => {
        const updatedTime = prevTime - deltaTime;
        if (updatedTime <= 0) {
          setSummaryData({
            isVictory: false,
            title: "Time Expired",
            desc: `Failed to decrypt Level ${currentLevel} matrix parameters inside standard tracking limits.`
          });
          setGameState('SUMMARY');
          return 0;
        }
        return updatedTime;
      });

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_WIDTH);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cards = cardsRef.current;

      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const idx = y * GRID_SIZE + x;
          const card = cards[idx];
          if (!card) continue;

          const posX = x * CELL_SIZE;
          const posY = y * CELL_SIZE;

          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);

          if (card.isCleared) {
            ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
            ctx.fillRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2;
            ctx.strokeRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);
            
            ctx.fillStyle = "#065f46";
            ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(card.label, posX + CELL_SIZE / 2, posY + CELL_SIZE / 2);
          } else if (card.isRevealed) {
            ctx.fillStyle = "#f0fdf4";
            ctx.fillRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 2;
            ctx.strokeRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);

            ctx.fillStyle = "#1e40af";
            ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(card.label, posX + CELL_SIZE / 2, posY + CELL_SIZE / 2);
          } else {
            ctx.strokeStyle = "rgba(15, 23, 42, 0.05)";
            ctx.lineWidth = 1;
            ctx.strokeRect(posX + 5, posY + 5, CELL_SIZE - 10, CELL_SIZE - 10);

            ctx.fillStyle = "#94a3b8";
            ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
            ctx.fillText("?", posX + CELL_SIZE / 2, posY + CELL_SIZE / 2);
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [gameState, currentLevel, pairsCleared]);

  const config = LEVEL_CONFIGS[currentLevel];
  const percentRemaining = Math.max(0, remainingTime / config.timeLimit) * 100;

  return (
    <main className="qs-main" style={styles.main}>
      <div className="qs-stage" style={styles.stage}>
        
        {/* ==================== STATE 1: INITIAL WELCOME HUB ==================== */}
        {gameState === 'WELCOME' && (
          <div className="qs-welcome-split" style={styles.welcomeSplit}>
            <div style={styles.welcomeLeft}>
              <div style={styles.brandPill}>
                {/* SVG Atom Icon */}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px' }}><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>
                System Calibration
              </div>
              <h1 style={styles.welcomeLeftH1}>Quantum Sync</h1>
              <p style={styles.welcomeLeftP}>
                An advanced analytical memory challenge. Synchronize data matrices by linking hidden functional numerical equations back to their corresponding constant integer states.
              </p>
              <div>
                <button onClick={() => startSimulation(1)} style={styles.btn}>
                  {/* SVG Play Icon */}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '8px' }}><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  Launch Simulation
                </button>
              </div>
            </div>
            
            <div style={styles.welcomeRight}>
              <div style={styles.ruleCard}>
                {/* SVG Calculator Icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" style={{ flexShrink: 0 }}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/></svg>
                <div>
                  <h4 style={styles.ruleCardH4}>Arithmetic Layer (Lvl 1)</h4>
                  <p style={styles.ruleCardP}>Standard data translation calculations. Map an identity block like <b>12</b> directly to a formulation string like <b>4 × 3</b>.</p>
                </div>
              </div>
              <div style={styles.ruleCard}>
                {/* SVG Bolt Icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" style={{ flexShrink: 0 }}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <div>
                  <h4 style={styles.ruleCardH4}>Algebraic Evolution (Lvl 2)</h4>
                  <p style={styles.ruleCardP}>Maintains the uniform 4×4 card geometry while escalating equations to algebraic expressions and variable roots (e.g., <b>8</b> matches <b>2x - 4 = 12</b>).</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== STATE 2: ACTIVE GAMEPLAY HUB ==================== */}
        {gameState === 'ACTIVE' && (
          <div style={styles.arenaView}>
            <div style={styles.gameHeader}>
              <div>
                <h2 style={styles.arenaH2}>Quantum Sync</h2>
                <span style={styles.arenaSpan}>
                  {/* SVG Notch Spinner Icon */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                  Processing...
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={styles.statBox}>
                  <span style={styles.statBoxLabel}>Config</span>
                  <strong style={{ ...styles.statBoxValue, color: '#7c3aed' }}>Level {currentLevel}</strong>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statBoxLabel}>Synced</span>
                  <strong style={{ ...styles.statBoxValue, color: '#10b981' }}>{pairsCleared}/{config.totalPairs}</strong>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statBoxLabel}>Timeline</span>
                  <strong style={{ ...styles.statBoxValue, color: '#ef4444' }}>{Math.ceil(remainingTime / 1000)}s</strong>
                </div>
              </div>
            </div>

            <div style={styles.timerTrack}>
              <div style={{ ...styles.timerBar, width: `${percentRemaining}%` }}></div>
            </div>

            <div style={styles.matrixWrapper}>
              <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_WIDTH} onMouseDown={handleCanvasMouseDown} style={styles.canvas} />
            </div>
          </div>
        )}

        {/* ==================== STATE 3: INTERMISSION NEXT LEVEL PROMPT ==================== */}
        {gameState === 'INTERMISSION' && (
          <div style={styles.statePanel}>
            <h2 style={{ ...styles.statePanelH2, color: '#7c3aed', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              Level 1 Synchronized
            </h2>
            <p style={styles.statePanelP}>
              The network node translation was successful. System security thresholds have increased. Prepare to isolate algebraic variable sequences on the upcoming level mapping.
            </p>
            <div>
              <button onClick={() => startSimulation(2)} style={{ ...styles.btn, background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
                Initialize Level 2 Matrix
              </button>
            </div>
          </div>
        )}

        {/* ==================== STATE 4: FAILURE OR FINAL COMPLETION VIEW ==================== */}
        {gameState === 'SUMMARY' && (
          <div style={styles.statePanel}>
            <h2 style={{ ...styles.statePanelH2, color: summaryData.isVictory ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {summaryData.isVictory ? (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              ) : (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              )}
              {summaryData.title}
            </h2>
            <p style={styles.statePanelP}>{summaryData.desc}</p>
            <div>
              <button onClick={() => startSimulation(currentLevel)} style={styles.btn}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
                {summaryData.isVictory ? 'Restart Simulation' : 'Retry Simulation'}
              </button>
            </div>
          </div>
        )}

      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .qs-main { min-height: 100vh; width: 100%; display: flex; align-items: center; justify-content: center; padding: 2rem; }
        .qs-stage { width: 100%; max-width: 900px; min-height: 580px; padding: 3rem; border-radius: 32px; }
        .qs-welcome-split { display: flex; width: 100%; gap: 3rem; align-items: center; flex-direction: row; }
        button { transition: transform 0.14s ease, filter 0.18s ease, box-shadow 0.2s ease !important; }
        button:hover:not(:disabled) { filter: brightness(1.06); transform: translateY(-1px); }
        button:active:not(:disabled) { transform: scale(0.96) !important; }
        @media (max-width: 768px) {
          .qs-main { padding: 1rem !important; align-items: flex-start !important; }
          .qs-stage { padding: 1.5rem !important; min-height: auto !important; border-radius: 22px !important; }
          .qs-welcome-split { flex-direction: column !important; gap: 1.5rem !important; }
        }
      `}</style>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    color: '#0f172a',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    userSelect: 'none'
  },
  stage: {
    width: '100%',
    maxWidth: '900px',
    minHeight: '580px',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(30px)',
    WebkitBackdropFilter: 'blur(30px)',
    border: '1px solid rgba(15, 23, 42, 0.08)',
    borderRadius: '32px',
    padding: '3rem',
    boxShadow: '0 30px 60px -15px rgba(15, 23, 42, 0.06), inset 0 1px 0px rgba(255, 255, 255, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  welcomeSplit: {
    display: 'flex',
    width: '100%',
    gap: '3rem',
    alignItems: 'center',
    flexDirection: 'row'
  },
  welcomeLeft: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem'
  },
  brandPill: {
    alignSelf: 'flex-start',
    background: 'linear-gradient(90deg, rgba(37, 99, 235, 0.1), rgba(124, 58, 237, 0.1))',
    padding: '0.4rem 1rem',
    borderRadius: '99px',
    fontSize: '0.75rem',
    fontWeight: 700,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center'
  },
  welcomeLeftH1: {
    fontSize: '3rem',
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: '-1.5px',
    background: 'linear-gradient(135deg, #0f172a 30%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  welcomeLeftP: {
    color: '#64748b',
    fontSize: '1rem',
    lineHeight: 1.6
  },
  welcomeRight: {
    flex: 1.1,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    border: '1px solid rgba(15, 23, 42, 0.08)',
    borderRadius: '24px',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  ruleCard: {
    backgroundColor: '#ffffff',
    border: '1px solid rgba(15, 23, 42, 0.04)',
    borderRadius: '16px',
    padding: '1rem',
    display: 'flex',
    gap: '0.85rem',
    alignItems: 'flex-start'
  },
  ruleCardH4: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '0.15rem'
  },
  ruleCardP: {
    fontSize: '0.8rem',
    color: '#64748b',
    lineHeight: 1.4
  },
  btn: {
    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    color: 'white',
    border: 'none',
    padding: '1rem 2.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    borderRadius: '16px',
    cursor: 'pointer',
    boxShadow: '0 10px 20px -5px rgba(59, 130, 246, 0.35)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s ease'
  },
  arenaView: {
    width: '100%',
    maxWidth: '480px',
    display: 'flex',
    flexDirection: 'column'
  },
  gameHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  arenaH2: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: '#0f172a',
    letterSpacing: '-0.5px'
  },
  arenaSpan: {
    fontSize: '0.8rem',
    color: '#64748b',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    marginTop: '0.1rem'
  },
  statBox: {
    backgroundColor: '#ffffff',
    border: '1px solid rgba(15, 23, 42, 0.08)',
    padding: '0.4rem 0.85rem',
    borderRadius: '12px',
    minWidth: '80px',
    textAlign: 'center'
  },
  statBoxLabel: {
    display: 'block',
    fontSize: '0.55rem',
    textTransform: 'uppercase',
    color: '#64748b',
    fontWeight: 700,
    letterSpacing: '0.5px'
  },
  statBoxValue: {
    fontSize: '1.1rem',
    fontWeight: 800
  },
  timerTrack: {
    width: '100%',
    height: '6px',
    backgroundColor: '#e2e8f0',
    borderRadius: '99px',
    overflow: 'hidden',
    marginBottom: '1.5rem'
  },
  timerBar: {
    height: '100%',
    background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
    borderRadius: '99px',
    transition: 'width 0.1s linear'
  },
  matrixWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: '24px',
    border: '1px solid rgba(15, 23, 42, 0.08)',
    overflow: 'hidden',
    width: '100%',
    aspectRatio: '1 / 1',
    boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.04)'
  },
  canvas: {
    display: 'block',
    width: '100%',
    height: '100%',
    cursor: 'pointer'
  },
  statePanel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '1.25rem',
    maxWidth: '400px'
  },
  statePanelH2: {
    fontSize: '2rem',
    fontWeight: 800,
    letterSpacing: '-0.5px'
  },
  statePanelP: {
    color: '#64748b',
    fontSize: '0.95rem',
    lineHeight: 1.6
  }
};