"use client";

import { useEffect } from "react";

export default function AccentLoader() {
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (!res.ok) return;
        const s = await res.json();
        if (s?.accent_color) {
          document.documentElement.style.setProperty("--accent", s.accent_color);
        }
      } catch {
        // ignore
      }
    }
    load();
  }, []);
  return null;
}
