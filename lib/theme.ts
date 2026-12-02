// lib/theme.ts 
import { getSetting, getAllSettings, setSetting } from "@/lib/indexeddb";

export type Theme = "light" | "dark";

const DEFAULT_THEME: Theme = "light";
const DEFAULT_ACCENT = "#3B82F6";

/* ---------------- ACCENT COLOR MAP ---------------- */
const accentMap: Record<
  string,
  { darkBG: string; darkCard: string; lightBG: string; lightCard: string }
> = {
  "#3B82F6": { darkBG: "#020617", darkCard: "#0F172A", lightBG: "#E8EBFD", lightCard: "#DAE1F1" },
  "#22C55E": { darkBG: "#031C0C", darkCard: "#0B2F1A", lightBG: "#E6F8EE", lightCard: "#CFF0D7" },
  "#EF4444": { darkBG: "#1A0A0B", darkCard: "#2C0E0F", lightBG: "#FFEAEA", lightCard: "#FFD7D6" },
  "#F59E0B": { darkBG: "#1A1407", darkCard: "#2F210D", lightBG: "#FFF8E6", lightCard: "#FFECCF" },
  "#A855F7": { darkBG: "#120117", darkCard: "#26022B", lightBG: "#F6E8FE", lightCard: "#E7D4F8" },
};

/* ---------------- HELPERS ---------------- */
function hexToRGBA(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ---------------- APPLY THEME ---------------- */
export function applyTheme(theme: Theme, accent: string) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const palette = accentMap[accent] || accentMap[DEFAULT_ACCENT];

  const bg = theme === "dark" ? palette.darkBG : palette.lightBG;
  const card = theme === "dark" ? palette.darkCard : palette.lightCard;

  root.setAttribute("data-theme", theme);
  root.style.setProperty("--bg", bg);
  root.style.setProperty("--card", card);
  root.style.setProperty("--text", theme === "dark" ? "#FFFFFF" : "#000000");
  root.style.setProperty("--border", theme === "dark" ? "#1e293b" : "#e2e8f0");

  root.style.setProperty("--accent", accent);
  root.style.setProperty("--accent-hover", hexToRGBA(accent, 0.7));
  root.style.setProperty("--accent-soft", hexToRGBA(accent, 0.2));
}

/* ---------------- ASYNC IDB GETTERS ---------------- */
export async function getTheme(): Promise<Theme> {
  const theme = await getSetting<Theme>("theme");
  return theme || DEFAULT_THEME;
}

export async function getAccent(): Promise<string> {
  const accent = await getSetting<string>("accent");
  return accent || DEFAULT_ACCENT;
}

/* ---------------- ASYNC IDB SETTERS ---------------- */
export async function setTheme(theme: Theme) {
  await setSetting("theme", theme);
  const accent = await getAccent();
  applyTheme(theme, accent);
}

export async function setAccent(accent: string) {
  await setSetting("accent", accent);
  const theme = await getTheme();
  applyTheme(theme, accent);
}