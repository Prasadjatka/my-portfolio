"use client";

import { Inter } from "next/font/google";
import { useEffect } from "react";
import { getAllSettings } from "@/lib/indexeddb";
import "./social-mvp.css";

const inter = Inter({ subsets: ["latin"] });

const DEFAULT_THEME = "light";
const DEFAULT_ACCENT = "#3B82F6";

function getDeviceTheme(): "dark" | "light" {
  try {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
  } catch {
    // Fallback to default theme when device preference is inaccessible
  }
  return DEFAULT_THEME;
}

function getDeviceAccentColor(): string {
  try {
    if (typeof document === "undefined" || !document.body) return DEFAULT_ACCENT;
    const probe = document.createElement("span");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.pointerEvents = "none";
    probe.style.color = "AccentColor";
    document.body.appendChild(probe);

    const computed = window.getComputedStyle(probe).color;
    document.body.removeChild(probe);

    const match = computed.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (!match) return DEFAULT_ACCENT;

    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    // Ignore pure black/white unstyled fallbacks
    if ((r === 0 && g === 0 && b === 0) || (r === 255 && g === 255 && b === 255)) {
      return DEFAULT_ACCENT;
    }

    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  } catch {
    return DEFAULT_ACCENT;
  }
}

function applyCssVariables(theme: "dark" | "light", accent: string) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);

  root.style.setProperty("--bg", theme === "dark" ? "#020617" : "#ffffff");
  root.style.setProperty("--card", theme === "dark" ? "#0f172a" : "#f8fafc");
  root.style.setProperty("--text", theme === "dark" ? "#ffffff" : "#020617");
  root.style.setProperty("--border", theme === "dark" ? "#1e293b" : "#e2e8f0");

  const hex = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : DEFAULT_ACCENT;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  root.style.setProperty("--accent", hex);
  root.style.setProperty("--accent-hover", `rgba(${r},${g},${b},0.7)`);
  root.style.setProperty("--accent-soft", `rgba(${r},${g},${b},0.2)`);
}

export default function SocialMvpLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let mediaQuery: MediaQueryList | null = null;
    let usingDeviceTheme = false;
    let resolvedAccent = DEFAULT_ACCENT;

    const applyThemeAndAccent = async () => {
      try {
        const dbSettings = await getAllSettings();
        const savedTheme = dbSettings.theme;
        const savedAccent = dbSettings.accent;

        usingDeviceTheme = !savedTheme || savedTheme === "system";
        const theme: "dark" | "light" = usingDeviceTheme
          ? getDeviceTheme()
          : savedTheme === "dark"
            ? "dark"
            : "light";

        resolvedAccent =
          !savedAccent || savedAccent === "system" ? getDeviceAccentColor() : savedAccent;

        applyCssVariables(theme, resolvedAccent);

        if (usingDeviceTheme && typeof window.matchMedia === "function") {
          mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
          mediaQuery.addEventListener("change", handleSystemThemeChange);
        }
      } catch (error) {
        console.error("Error applying theme or accent:", error);
        applyCssVariables(getDeviceTheme(), DEFAULT_ACCENT);
      }
    };

    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (usingDeviceTheme) {
        applyCssVariables(e.matches ? "dark" : "light", resolvedAccent);
      }
    };

    applyThemeAndAccent();

    return () => {
      if (mediaQuery) {
        mediaQuery.removeEventListener("change", handleSystemThemeChange);
      }
    };
  }, []);

  return <div className={`social-mvp-root ${inter.className}`}>{children}</div>;
}
