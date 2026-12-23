"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PenLine, BookOpen } from "lucide-react";

const MOOD_COLORS = {
  1: { label: "Low", dot: "bg-sky-400" },
  2: { label: "Tired", dot: "bg-rose-400" },
  3: { label: "Calm", dot: "bg-emerald-400" },
  4: { label: "Focused", dot: "bg-violet-400" },
  5: { label: "Happy", dot: "bg-amber-300" },
};

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export default function DiaryPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const todayStr = getTodayStr();

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/diary");
        if (res.ok) {
          const data = await res.json();
          setEntries(Array.isArray(data) ? data : []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Diary</h1>
          <p className="text-sm text-muted mt-1">
            One quiet page for each day.
          </p>
        </div>

        <Link
          href={`/diary/${todayStr}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-ink text-paper text-xs font-medium hover:opacity-90 transition-opacity"
        >
          <PenLine className="w-3.5 h-3.5" />
          New Entry
        </Link>
      </header>

      {loading ? (
        <div className="soft-card rounded-[28px] p-10 text-center text-sm text-muted">
          Loading entries...
        </div>
      ) : entries.length === 0 ? (
        <div className="aura-purple rounded-[28px] p-12 text-center">
          <BookOpen className="w-8 h-8 text-ink/70 mx-auto mb-3" />
          <h2 className="font-serif text-xl text-ink">
            Nothing here yet. Write your first line.
          </h2>
          <p className="text-xs text-ink/65 mt-1 mb-5">
            Start today&apos;s entry with how you&apos;re feeling.
          </p>
          <Link
            href={`/diary/${todayStr}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-paper text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <PenLine className="w-3.5 h-3.5" />
            Write Today
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const dateStr = String(entry.entry_date).slice(0, 10);
            const moodInfo = entry.mood ? MOOD_COLORS[entry.mood] : null;
            return (
              <Link
                key={entry.id}
                href={`/diary/${dateStr}`}
                className="block soft-card rounded-[24px] p-5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs text-muted">{dateStr}</span>
                  {moodInfo && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-ink/80 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full">
                      <span className={`w-2 h-2 rounded-full ${moodInfo.dot}`} />
                      {moodInfo.label}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl text-ink">
                  {entry.title || "Untitled entry"}
                </h3>
                {entry.content && (
                  <p className="text-sm text-muted mt-1 line-clamp-2">
                    {entry.content}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
