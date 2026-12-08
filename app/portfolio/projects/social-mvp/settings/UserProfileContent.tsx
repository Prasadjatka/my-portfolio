'use client'

import { useSearchParams } from 'next/navigation';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Settings as SettingsIcon } from 'lucide-react';
import { setTheme, setAccent } from "@/lib/theme";
import { getAllSettings, setSetting, deleteIdb } from "@/lib/indexeddb";

// Color options with hex values directly
const colors = ["#3B82F6", "#22C55E", "#EF4444", "#F59E0B", "#A855F7"];
const fonts = ["Inter", "system-ui", "monospace", "serif"];
const densities = ["comfortable", "compact"];





export default function SettingsPage() {
  const searchParams = useSearchParams();
  const isMobile = searchParams.get("isMobile") === "true";

  const [dark, setDark] = useState(false);
  const [accent, setAccentState] = useState("#3B82F6"); // Store accent as hex value
  const [font, setFont] = useState("Inter");
  const [density, setDensity] = useState("comfortable");
  const [animations, setAnimations] = useState(true);
  const [breakToggle, setBreakToggle] = useState(false);
  const [breakTime, setBreakTime] = useState(45);
  const [storeLocally, setStoreLocally] = useState(true);
  const [cssVars, setCssVars] = useState<Record<string, string>>({});

useEffect(() => {
  const loadSettings = async () => {
    const dbSettings = await getAllSettings();
    if (dbSettings.font) {
      setFont(dbSettings.font);
      document.body.style.fontFamily = dbSettings.font;
    }
    if (dbSettings.density) setDensity(dbSettings.density);
    if (dbSettings.anim !== undefined) setAnimations(dbSettings.anim);
    if (dbSettings.breakToggle !== undefined) setBreakToggle(dbSettings.breakToggle);
    if (dbSettings.breakTime) setBreakTime(dbSettings.breakTime);
    if (dbSettings.storeMessagesLocally !== undefined) setStoreLocally(dbSettings.storeMessagesLocally);

    const theme = dbSettings.theme || "light";
    setDark(theme === "dark");

    const accentHex = dbSettings.accent || "#3B82F6";
    setAccentState(accentHex);
  };

  loadSettings();
}, []);

  


const handleDarkToggle = async (value: boolean) => {
  setDark(value);
  await setTheme(value ? "dark" : "light");
};

const handleAccentChange = async (colorHex: string) => {
  setAccentState(colorHex);
  await setAccent(colorHex);
};

// Save other settings
useEffect(() => {
  const saveOtherSettings = async () => {
    await setSetting("font", font);
    await setSetting("density", density);
    await setSetting("anim", animations);
    await setSetting("breakToggle", breakToggle);
    await setSetting("breakTime", breakTime);
    await setSetting("storeMessagesLocally", storeLocally);
  };
  saveOtherSettings();
}, [font, density, animations, breakToggle, breakTime, storeLocally]);
  



  

  const incrementTime = () => setBreakTime((t) => Math.min(180, t + 5));
  const decrementTime = () => setBreakTime((t) => Math.max(5, t - 5));

  // CSS Variables Debug (Only for Client-Side)
  // Read CSS variables after theme updates
useEffect(() => {
  const vars = [
    "--accent",
    "--accent-hover",
    "--accent-soft",
    "--bg",
    "--card",
    "--text",
  ];

  const styles = getComputedStyle(document.documentElement);
  const result: Record<string, string> = {};

  vars.forEach((v) => {
    result[v] = styles.getPropertyValue(v).trim();
  });

  setCssVars(result);
}, [dark, accent]);

const handleStoreLocallyToggle = async (checked: boolean) => {
  if (!checked) {
    const confirmDelete = window.confirm(
      "Turning this off will delete all locally stored messages. Continue?"
    );

    if (!confirmDelete) {
      return; // do nothing, keep it ON
    }

    // delete IDB messages here
    await deleteIdb(); // you'll implement this
  }

  setStoreLocally(checked);
};

  return (
    <div className={`container ${isMobile ? "mobile" : "desktop"}`}>
      <div className="header-bar">
        <Link href="/portfolio/projects/social-mvp/dashboard" className="back-btn">
          <ArrowLeft size={18} />
          <span>Dashboard</span>
        </Link>
        <div className="title-wrap">
          <div className="title-icon">
            <SettingsIcon size={22} />
          </div>
          <div>
            <div className="title">Settings</div>
            <div className="subtitle">Customize appearance, behavior &amp; local storage</div>
          </div>
        </div>
      </div>

      {/* APPEARANCE */}
      <div className="section">
        <div className="section-title">APPEARANCE</div>
        <div className="group">
          <div className="row">
            <div className="label">🌙 Dark Mode</div>
            <label className="switch">
              <input type="checkbox" checked={dark} onChange={(e) => handleDarkToggle(e.target.checked)} />
              <span className="slider"></span>
            </label>
          </div>

          <div className="row">
            <div className="label">🎨 Accent Color</div>
            <div className={`option-row colors ${isMobile ? "vertical" : "horizontal"}`}>
              {colors.map((c) => (
                <div
                  key={c}
                  className={`color-option ${accent === c ? "active" : ""}`}
                  style={{ background: c }}
                  onClick={() => handleAccentChange(c)}
                />
              ))}
            </div>
          </div>

          <div className="row">
            <div className="label">🔤 Font</div>
            <div className="option-row font-options">
              {fonts.map((f) => (
                <button
                  key={f}
                  className={`option ${font === f ? "active" : ""}`}
                  onClick={() => setFont(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* INTERFACE */}
      <div className="section">
        <div className="section-title">INTERFACE</div>
        <div className="group">
          <div className="row">
            <div className="label">📏 UI Density</div>
            <div className="option-row density-options">
              {densities.map((d) => (
                <button
                  key={d}
                  className={`option ${density === d ? "active" : ""}`}
                  onClick={() => setDensity(d)}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="row">
            <div className="label">✨ Animations</div>
            <label className="switch">
              <input type="checkbox" checked={animations} onChange={(e) => setAnimations(e.target.checked)} />
              <span className="slider"></span>
            </label>
          </div>
        </div>
      </div>

      {/* PRIVACY */}
      <div className="section">
        <div className="section-title">PRIVACY</div>
        <div className="group">
          <div className="row">
            <div className="label">🔒 Store Messages Locally</div>
            <label className="switch">
              <input type="checkbox" checked={storeLocally} onChange={(e) => handleStoreLocallyToggle(e.target.checked)} />
              <span className="slider"></span>
            </label>
          </div>
          <div className="row" style={{ borderBottom: 'none' }}>
            <p style={{ fontSize: '11px', color: 'var(--sub)', margin: 0 }}>
              If disabled, messages will only be fetched from the cloud and won't be saved in your browser's database.
            </p>
          </div>
        </div>
      </div>

      {/* WELLBEING */}
      <div className="section">
        <div className="section-title">WELLBEING</div>
        <div className="group">
          <div className="row">
            <div className="label">⏰ Break Reminder</div>
            <label className="switch">
              <input type="checkbox" checked={breakToggle} onChange={(e) => setBreakToggle(e.target.checked)} />
              <span className="slider"></span>
            </label>
          </div>

          <div className="row">
            <div className="label">🕒 Reminder Time</div>
            <div className="timer">
              <button onClick={decrementTime}>−</button>
              <span>{breakTime}</span>
              <button onClick={incrementTime}>+</button>
            </div>
          </div>
        </div>
      </div>

      <div className="footer">Settings stored locally in your browser</div>

      <style jsx>{`
        :root{
          --accent:#3B82F6;
          --bg:#0f172a;
          --card:rgba(255,255,255,0.08);
          --border:rgba(255,255,255,0.12);
          --text:#e5e7eb;
          --sub:#94a3b8;
          --hover:rgba(255,255,255,0.06);
        }
        .light {
          --bg:#f1f5f9;
          --card:rgba(255,255,255,0.75);
          --border:rgba(0,0,0,0.08);
          --text:#0f172a;
          --sub:#475569;
          --hover:rgba(0,0,0,0.04);
        }
		* { box-sizing: border-box; }

body { 
  margin: 0; 
  font-family: Inter, system-ui; 
  background: var(--bg); 
  color: var(--text); 
  transition: .25s; 
}

.container {
  width: 720px;
  max-width: 100%;
  padding: 40px 16px;
  margin-left: auto;   /* desktop centered with left margin */
  margin-right: auto;  /* horizontally centered */
}

.container.mobile {
  width: 100%;
  padding: 20px 12px;
  margin-left: 0;      /* mobile: full width, no extra margin */
  margin-right: 0;
}

.header-bar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 28px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 8px 14px;
  border-radius: 12px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--text);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
}

.back-btn:hover {
  background: var(--hover);
  border-color: var(--accent);
  transform: translateX(-2px);
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
}

.title-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--accent);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px -4px rgba(59, 130, 246, 0.35);
  flex-shrink: 0;
}

.title {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.15;
  margin-bottom: 2px;
}

.subtitle {
  font-size: 13px;
  color: var(--sub);
}

.section { margin-bottom: 28px; }

.section-title {
  font-size: 12px;
  letter-spacing: .08em;
  color: var(--sub);
  margin-bottom: 10px;
  font-weight: 600;
}

.group {
  background: var(--card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
}

.row:last-child { border-bottom: none; }

.row:hover { background: var(--hover); }

.label { font-weight: 500; }

/* ===== Color Box Updates ===== */
.color-option {
  width: 50px;              /* longer than before */
  height: 28px;
  border-radius: 10px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform .2s, box-shadow .2s;
}

.color-option:hover { transform: scale(1.05); }

.color-option.active {
  transform: scale(1.05);
  border-color: white;
  box-shadow: 0 0 0 3px var(--accent);
}

/* ===== iOS-style Selectors ===== */
.option-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.option-row button {
  padding: 8px 16px;
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.1);   /* darker background */
  color: var(--accent);                    /* accent text */
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-row button:hover { 
  background: rgba(255, 255, 255, 0.15); 
}

.option-row button.active {
  background: var(--accent);      /* accent background for selected */
  color: #ffffff;                 /* crisp white text for contrast */
  border-radius: 10px;
  transform: scale(1.03);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

/* ===== Switch ===== */
.switch { position: relative; width: 46px; height: 24px; }
.switch input { display: none; }
.slider {
  position: absolute;
  inset: 0;
  background: var(--accent-soft);
  border-radius: 20px;
  cursor: pointer;
  transition: .25s;
}
.slider:before {
  content:"";
  position: absolute;
  width: 18px;
  height: 18px;
  top: 3px;
  left: 3px;
  background: white;
  border-radius: 50%;
  transition: .25s;
}
input:checked + .slider { background: var(--accent); }
input:checked + .slider:before { transform: translateX(22px); }

/* ===== Timer ===== */
.timer { display: flex; align-items: center; gap: 8px; }
.timer button {
  width: 32px; height: 32px;
  border-radius: 50%;
  border: none;
  background: var(--accent);
  color: white;
  font-size: 18px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,.25);
  transition: transform .12s;
}
.timer button:active { transform: scale(.85); }
.timer span { width: 42px; text-align: center; font-weight: 600; }

.footer { text-align: center; margin-top: 30px; font-size: 12px; color: var(--sub); }
/* Default: desktop layout (label left, control right) */
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Mobile: stack label on top, control below */
@media (max-width: 768px) {
  .row {
    flex-direction: column;
    align-items: flex-start;   /* left align label & control */
    gap: 6px;                  /* spacing between label and control */
    padding: 12px 8px;         /* optional: slightly smaller padding for mobile */
  }

  .label {
    margin-bottom: 0;          /* remove extra bottom margin */
  }

  .option-row,
  .timer {
    width: 100%;               /* full width controls on mobile */
  }
}
      `}</style>
    </div>
  );
}