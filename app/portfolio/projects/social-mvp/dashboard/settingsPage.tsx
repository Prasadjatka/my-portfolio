// pages/settings.tsx
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { encryptData, decryptData } from "@/lib/encryptionUtils";

const colors = ["#3B82F6","#22C55E","#EF4444","#F59E0B","#A855F7"];
const fonts = ["Inter","system-ui","monospace","serif"];
const densities = ["comfortable","compact"];


export default function SettingsPage() {
  const searchParams = useSearchParams();
  const isMobile = searchParams.get("isMobile") === "true";

  const [dark, setDark] = useState(false);
  const [accent, setAccent] = useState("#3B82F6");
  const [font, setFont] = useState("Inter");
  const [density, setDensity] = useState("comfortable");
  const [animations, setAnimations] = useState(true);
  const [breakToggle, setBreakToggle] = useState(false);
  const [breakTime, setBreakTime] = useState(45);


  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("settings");
    const stored = raw ? (decryptData(raw) || {}) : {};
    if (stored.dark) setDark(stored.dark);
    if (stored.color) setAccent(stored.color);
    if (stored.font) setFont(stored.font);
    if (stored.density) setDensity(stored.density);
    if (stored.anim) setAnimations(stored.anim);
    if (stored.breakToggle) setBreakToggle(stored.breakToggle);
    if (stored.breakTime) setBreakTime(stored.breakTime);
  }, []);

  // Save to localStorage & update CSS vars
  useEffect(() => {
    localStorage.setItem(
      "settings",
      encryptData({ dark, color: accent, font, density, anim: animations, breakToggle, breakTime })
    );
    document.documentElement.style.setProperty("--primary", accent);
    document.body.style.fontFamily = font;
    if (dark) document.body.classList.remove("light");
    else document.body.classList.add("light");
  }, [dark, accent, font, density, animations, breakToggle, breakTime]);

  const incrementTime = () => setBreakTime((t) => Math.min(180, t + 5));
  const decrementTime = () => setBreakTime((t) => Math.max(5, t - 5));

  return (
    <div className={`container ${isMobile ? "mobile" : "desktop"}`}>
      <div className="title">⚙️ Settings</div>

      {/* APPEARANCE */}
      <div className="section">
        <div className="section-title">APPEARANCE</div>
        <div className="group">
          <div className="row">
            <div className="label">🌙 Dark Mode</div>
            <label className="switch">
              <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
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
                  onClick={() => setAccent(c)}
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
          --primary:#3B82F6;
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
        *{box-sizing:border-box;}
        body { margin:0; font-family:Inter,system-ui; background:var(--bg); color:var(--text); transition:.25s; }
        .container{width:720px;max-width:100%;padding:40px 16px;}
        .container.mobile{width:100%;padding:20px 12px;}
        .title{font-size:30px;font-weight:600;margin-bottom:28px;}
        .section{margin-bottom:28px;}
        .section-title{font-size:12px;letter-spacing:.08em;color:var(--sub);margin-bottom:10px;font-weight:600;}
        .group{background:var(--card);backdrop-filter:blur(20px);border:1px solid var(--border);border-radius:16px;overflow:hidden;}
        .row{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border);}
        .row:last-child{border-bottom:none;}
        .row:hover{background:var(--hover);}
        .label{font-weight:500;}
        .option-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;}
        .option-row.colors.horizontal{flex-direction:row;}
        .option-row.colors.vertical{flex-direction:column;align-items:flex-end;}
        .option{position:relative;padding:6px 14px;border-radius:12px;border:1px solid var(--border);background:transparent;cursor:pointer;font-size:13px;transition:transform .15s,border-radius .25s,background .2s,box-shadow .2s;overflow:hidden;}
        .option:hover{border-color:var(--primary);}
        .option.active{background:var(--primary);color:white;border-radius:18px;transform:scale(1.05);box-shadow:0 6px 18px rgba(0,0,0,.25);}
        .option::after{content:"";position:absolute;width:10px;height:10px;background:rgba(255,255,255,.4);border-radius:50%;transform:scale(0);opacity:0;pointer-events:none;}
        .option:active::after{animation:ripple .5s ease-out;}
        @keyframes ripple{0%{transform:scale(0);opacity:.6;}100%{transform:scale(20);opacity:0;}}
        .color-option{width:26px;height:26px;border-radius:8px;cursor:pointer;border:2px solid transparent;transition:transform .2s,box-shadow .2s;}
        .color-option:hover{transform:scale(1.1);}
        .color-option.active{transform:scale(1.25);border-color:white;box-shadow:0 0 0 3px var(--primary);}
        .switch{position:relative;width:46px;height:24px;}
        .switch input{display:none;}
        .slider{position:absolute;inset:0;background:#334155;border-radius:20px;cursor:pointer;transition:.25s;}
        .slider:before{content:"";position:absolute;width:18px;height:18px;top:3px;left:3px;background:white;border-radius:50%;transition:.25s;}
        input:checked + .slider{background:var(--primary);}
        input:checked + .slider:before{transform:translateX(22px);}
        .timer{display:flex;align-items:center;gap:8px;}
        .timer button{width:32px;height:32px;border-radius:50%;border:none;background:var(--primary);color:white;font-size:18px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.25);transition:transform .12s;}
        .timer button:active{transform:scale(.85);}
        .timer span{width:42px;text-align:center;font-weight:600;}
        .footer{text-align:center;margin-top:30px;font-size:12px;color:var(--sub);}
      `}</style>
    </div>
  );
}