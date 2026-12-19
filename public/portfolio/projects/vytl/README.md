# Vytl — Offline Indian Diet, Health, Hydration & Exercise Tracker

**Vytl** is a responsive, 100% offline-capable web app inspired by Duolingo's tactile card UI on mobile and a spacious side-rail dashboard on desktop.

## Project Files
- [index.html](./index.html) — Complete self-contained application (HTML, CSS tokens, JS, inline SVG icons & charts, IndexedDB engine, gamification, smart suggestions, and Motivation Hub).
- [foods-data.js](./foods-data.js) — Single food dataset module loaded cleanly on both `file://` and HTTP servers, seeding IndexedDB with all 46 Indian food items from your table.
- [foods-data.json](./foods-data.json) — Mirror JSON version of the starter food dataset for easy editing or importing.
- [manifest.json](./manifest.json) & [sw.js](./sw.js) — Optional PWA offline cache when served over `http://` / `https://`.

## Quick Start
1. **Instant offline open:** Double-click `index.html` in any modern browser. It seeds **46 Indian food items** and **14 days of realistic sample logs** automatically on first launch.
2. **Optional local server (for Service Worker / Browser Notifications):**
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080`.

## Storage Architecture
- **`localStorage` (`vytl_settings_v1`)**: Theme mode (`system` / `light` / `dark`), accent color preset, daily targets, body weight, and hydration reminder settings.
- **`IndexedDB` (`vytl_db`)**: All user data — `foods` (starter + custom foods), `foodLogs`, `exerciseLogs`, `hydrationLogs`, `vitalsLogs` (BSL, Weight, BP, notes), and `motivationItems` (custom quotes, image paths/URLs, video links).

## Customizing Your Food Dataset
- **Option 1:** Edit `foods-data.js` directly (keep `window.VYTL_FOOD_DATASET = { items: [...] }`), then click **Settings → Reset Sample 14d Data** (custom foods you added in the app are preserved).
- **Option 2:** Click **Settings → Import Food Dataset JSON** to merge or add any JSON file matching `foods-data.json`.
- **Option 3:** Click **Not in list? Add Custom Food** right inside the Food Logger to save missing foods straight to IndexedDB.

## Key Features
- **Instant Selection & Summation:** Build a meal tray with quantity multipliers, size variants (`Small 0.75×`, `Standard`, `Large 1.3×`), and optional ghee/oil (`+½ tsp ghee`, `+1 tsp ghee`, `+1 tsp oil`) with live macro totals.
- **Targets, Averages & Smart Suggestions:** Compare today vs **7 / 14 / 30-day averages** and get rule-based, non-medical suggestions (e.g., adding `kakdi`, `tamatar`, `palak`, `amrood`, or salad when sugar trends high) plus Duolingo-style streaks, XP, Daily Quests, and milestone badges.
- **Vitals & Notes:** Timestamped **BSL** (fasting/post-meal/random in mg/dl), **Weight** (kg), **BP** (systolic/diastolic), and free-text notes with SVG trend charts and quick filters.
- **Hydration & Exercise Calorie Link:** Quick-add water buttons, configurable reminders (in-app toast + optional chime + browser notification permission), and 11 MET-based exercises with inline `−25 / −10 / +10 / +25 kcal` adjustments linked straight into **Food In − Exercise Burned = Net Calories**.
- **Motivation Hub:** Rotating quotes, offline gradient posters (plus custom image URL/local path support), sustainable celebrity fitness journey cards, and curated workout/wellness video links.

## Keyboard Shortcuts (Desktop)
- `/` or `Ctrl + K` — Jump to Food Logger & focus search
- `Esc` — Close open modal
