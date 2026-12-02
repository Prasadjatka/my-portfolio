// settings/page.tsx
"use client";

import { useState, useEffect, Suspense } from 'react';
import UserProfileContent from './UserProfileContent';

import { useSearchParams } from "next/navigation";
import { setTheme, setAccent } from "@/lib/theme";
import { getAllSettings, setSetting } from "@/lib/indexeddb";

// Color options with hex values directly
const colors = ["#3B82F6", "#22C55E", "#EF4444", "#F59E0B", "#A855F7"];
const fonts = ["Inter", "system-ui", "monospace", "serif"];
const densities = ["comfortable", "compact"];

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProfileContent />
    </Suspense>
  );
}