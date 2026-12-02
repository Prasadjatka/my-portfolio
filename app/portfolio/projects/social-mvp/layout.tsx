"use client";

import { Inter } from "next/font/google";
import { useEffect } from "react";
import { getAllSettings } from "@/lib/indexeddb";
import "./social-mvp.css";

const inter = Inter({ subsets: ["latin"] });

export default function SocialMvpLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const applyThemeAndAccent = async () => {
      try {
        const dbSettings = await getAllSettings();
        const theme = dbSettings.theme || "light";
        const accent = dbSettings.accent || "#3B82F6";

        const root = document.documentElement;
        root.setAttribute("data-theme", theme);

        root.style.setProperty("--bg", theme === "dark" ? "#020617" : "#ffffff");
        root.style.setProperty("--card", theme === "dark" ? "#0f172a" : "#f8fafc");
        root.style.setProperty("--text", theme === "dark" ? "#ffffff" : "#020617");
        root.style.setProperty("--border", theme === "dark" ? "#1e293b" : "#e2e8f0");

        root.style.setProperty("--accent", accent);
        root.style.setProperty(
          "--accent-hover",
          `rgba(${parseInt(accent.slice(1, 3), 16)},${parseInt(accent.slice(3, 5), 16)},${parseInt(accent.slice(5, 7), 16)},0.7)`
        );
        root.style.setProperty(
          "--accent-soft",
          `rgba(${parseInt(accent.slice(1, 3), 16)},${parseInt(accent.slice(3, 5), 16)},${parseInt(accent.slice(5, 7), 16)},0.2)`
        );
      } catch (error) {
        console.error("Error applying theme or accent:", error);
      }
    };

    applyThemeAndAccent();
  }, []);

  return <div className={`social-mvp-root ${inter.className}`}>{children}</div>;
}
