"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

const MOODS = [
  { value: 1, label: "Low", color: "bg-sky-400" },
  { value: 2, label: "Tired", color: "bg-rose-400" },
  { value: 3, label: "Calm", color: "bg-emerald-400" },
  { value: 4, label: "Focused", color: "bg-violet-400" },
  { value: 5, label: "Happy", color: "bg-amber-300" },
];

function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export default function DiaryEditorPage() {
  const params = useParams();
  const date = String(params.date);
  const validDate = isValidDateKey(date);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Saved"); // "Saved" | "Saving..." | "Error"
  const loadedRef = useRef(false);
  const dirtyRef = useRef(false);
  const skipNextSaveRef = useRef(true);

  useEffect(() => {
    async function load() {
      if (!validDate) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/diary/${date}`);
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setTitle(data.title || "");
            setContent(data.content || "");
            setMood(data.mood || null);
          }
        } else {
          setStatus("Error");
        }
      } catch {
        setStatus("Error");
      } finally {
        loadedRef.current = true;
        skipNextSaveRef.current = true;
        setLoading(false);
      }
    }
    load();
  }, [date, validDate]);

  // Debounced autosave (800ms after user stops typing)
  useEffect(() => {
    if (!loadedRef.current || !validDate) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    if (!dirtyRef.current) return;

    const timer = setTimeout(async () => {
      setStatus("Saving...");
      try {
        const res = await fetch(`/api/diary/${date}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, mood }),
        });
        setStatus(res.ok ? "Saved" : "Error");
        if (res.ok) dirtyRef.current = false;
      } catch {
        setStatus("Error");
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [title, content, mood, date, validDate]);

  return (
    <div className="space-y-5 max-w-[720px] mx-auto">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/diary"
          className="inline-flex items-center gap-2 text-xs text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Diary
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-muted">
          {status === "Saved" && <Check className="w-3.5 h-3.5 text-emerald-300" />}
          <span>{status}</span>
        </div>
      </div>

      {/* Editor card */}
      <div className="soft-card rounded-[28px] p-4 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-wider text-muted">
            {date}
          </span>

          <div className="flex flex-wrap gap-1.5">
            {MOODS.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => {
                  dirtyRef.current = true;
                  setMood(m.value);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] transition-colors cursor-pointer ${
                  mood === m.value
                    ? "bg-ink text-paper border-ink font-medium"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-ink/80"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${m.color}`} />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-muted py-12 text-center">Loading entry...</p>
        ) : !validDate ? (
          <p className="text-sm text-red-300 py-8 text-center">Invalid date. Open a valid day from the calendar.</p>
        ) : (
          <>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                dirtyRef.current = true;
                setTitle(e.target.value);
              }}
              placeholder="Title for today..."
              className="w-full bg-transparent font-serif text-2xl sm:text-3xl text-ink placeholder:text-muted/50 focus:outline-none"
            />

            <textarea
              value={content}
              onChange={(e) => {
                dirtyRef.current = true;
                setContent(e.target.value);
              }}
              placeholder="Write freely. Everything saves automatically..."
              rows={14}
              className="w-full bg-transparent font-serif text-lg leading-8 text-ink/95 placeholder:text-muted/40 focus:outline-none resize-none diary-lines"
            />
          </>
        )}
      </div>
    </div>
  );
}
