"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, LogOut, Check } from "lucide-react";

const ACCENT_PRESETS = [
  "#E86F3A", // Warm Orange
  "#9D8AE8", // Violet
  "#5EA882", // Sage Green
  "#E06C9B", // Rose
  "#5DA9E9", // Sky Blue
];

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("Me");
  const [accent, setAccent] = useState("#E86F3A");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const s = await res.json();
        if (s.name) setName(s.name);
        if (s.accent_color) setAccent(s.accent_color);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Me",
          accent_color: accent,
          theme: "dark",
        }),
      });
      if (res.ok) {
        document.documentElement.style.setProperty("--accent", accent);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-ink">Settings</h1>
        <p className="text-sm text-muted mt-1">
          Make this space feel like yours.
        </p>
      </header>

      {/* Personalization card */}
      <form
        onSubmit={handleSave}
        className="soft-card rounded-[28px] p-4 sm:p-6 space-y-5"
      >
        <div>
          <label className="block text-xs text-muted mb-2">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-full bg-white/5 border border-line px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        </div>

        <div>
          <label className="block text-xs text-muted mb-2">Accent Color</label>
          <div className="flex flex-wrap items-center gap-3">
            {ACCENT_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAccent(c)}
                className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                  accent === c ? "border-ink scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select accent color ${c}`}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-ink text-paper px-5 py-2.5 text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          {saved ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Saved!
            </>
          ) : saving ? (
            "Saving..."
          ) : (
            "Save Changes"
          )}
        </button>
      </form>

      {/* Backup card */}
      <div className="aura-green rounded-[28px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-medium text-ink">Download Backup</h2>
          <p className="text-xs text-ink/70 mt-0.5">
            Save all your tasks, diary entries, stories, and notes as JSON.
          </p>
        </div>
        <a
          href="/api/backup"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper px-4 py-2.5 text-xs font-medium hover:opacity-90 transition-opacity shrink-0 w-full sm:w-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Download JSON
        </a>
      </div>

      {/* Logout card */}
      <div className="aura-rose rounded-[28px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-medium text-ink">Lock &amp; Logout</h2>
          <p className="text-xs text-ink/70 mt-0.5">
            Clear your session on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-black/40 hover:bg-black/60 border border-white/20 text-ink px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer shrink-0 w-full sm:w-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </div>
  );
}
