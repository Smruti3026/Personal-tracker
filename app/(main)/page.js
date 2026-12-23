"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Sparkles,
  Flame,
  ArrowUpRight,
  BookOpen,
  PenLine,
} from "lucide-react";

const MOODS = [
  { value: 1, label: "Low", color: "bg-sky-400" },
  { value: 2, label: "Tired", color: "bg-rose-400" },
  { value: 3, label: "Calm", color: "bg-emerald-400" },
  { value: 4, label: "Focused", color: "bg-violet-400" },
  { value: 5, label: "Happy", color: "bg-amber-300" },
];

const QUOTES = [
  "Your brightest days start with a quiet morning and a clear mind.",
  "Small daily steps quietly build a life you love.",
  "Write one honest line today — future you will thank you.",
  "Rest is part of the rhythm, not a pause from progress.",
  "Focus on what matters today; the rest can wait.",
];

const heatmapRows = [
  [1, 0, 1, 1, 0, 2, 1, 1, 0, 1, 2, 1, 0, 2],
  [2, 1, 0, 1, 2, 1, 0, 2, 1, 1, 0, 2, 1, 1],
  [1, 2, 1, 0, 1, 2, 2, 1, 2, 0, 1, 1, 2, 2],
  [0, 1, 2, 1, 1, 0, 1, 2, 1, 2, 1, 0, 1, 2],
  [1, 1, 0, 2, 1, 1, 2, 0, 1, 1, 2, 1, 2, 1],
];

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function getWeekDays() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const diffToMon = (day + 6) % 7;
  const labels = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  return labels.map((label, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - diffToMon + i);
    return {
      day: label,
      date: d.getDate(),
      active: i === diffToMon,
    };
  });
}

export default function TodayPage() {
  const [name, setName] = useState("Friend");
  const [tasks, setTasks] = useState([]);
  const [mood, setMood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingMood, setSavingMood] = useState(false);

  const todayStr = useMemo(() => getTodayStr(), []);
  const weekDays = useMemo(() => getWeekDays(), []);
  const greeting = useMemo(() => getGreeting(), []);
  const quote = useMemo(() => {
    const idx = new Date().getDate() % QUOTES.length;
    return QUOTES[idx];
  }, []);
  const dateLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    []
  );

  useEffect(() => {
    async function loadToday() {
      try {
        const [settingsRes, tasksRes, diaryRes] = await Promise.all([
          fetch("/api/settings"),
          fetch("/api/tasks"),
          fetch(`/api/diary/${todayStr}`),
        ]);

        if (settingsRes.ok) {
          const s = await settingsRes.json();
          if (s?.name) setName(s.name);
        }
        if (tasksRes.ok) {
          const t = await tasksRes.json();
          if (Array.isArray(t)) setTasks(t);
        }
        if (diaryRes.ok) {
          const d = await diaryRes.json();
          if (d?.mood) setMood(d.mood);
        }
      } catch (err) {
        console.error("Failed to load Today data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadToday();
  }, [todayStr]);

  async function toggleTask(task) {
    const nextDone = !task.is_done;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_done: nextDone } : t))
    );
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_done: nextDone }),
      });
    } catch {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, is_done: task.is_done } : t))
      );
    }
  }

  async function handleSelectMood(value) {
    setMood(value);
    setSavingMood(true);
    try {
      await fetch(`/api/diary/${todayStr}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: value }),
      });
    } finally {
      setSavingMood(false);
    }
  }

  const visibleTasks = tasks.slice(0, 4);
  const doneCount = tasks.filter((t) => t.is_done).length;
  const totalCount = tasks.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Top greeting header */}
      <header className="soft-card rounded-[24px] px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-muted">{dateLabel}</p>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink mt-0.5 break-words">
            {greeting},{" "}
            <span className="font-serif italic text-accent">{name}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            href={`/diary/${todayStr}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-ink transition-colors duration-150"
          >
            <PenLine className="w-3.5 h-3.5 text-accent" />
            <span className="whitespace-nowrap">Write Entry</span>
          </Link>
          <Link
            href="/settings"
            className="w-9 h-9 rounded-xl aura-orange flex items-center justify-center text-xs font-semibold text-ink hover:opacity-90 transition-opacity shrink-0"
            title="Settings"
          >
            {name.slice(0, 2).toUpperCase()}
          </Link>
        </div>
      </header>

      {/* Week calendar strip */}
      <section className="soft-card rounded-[24px] px-3 sm:px-5 py-3.5 overflow-x-auto">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center min-w-[280px]">
          {weekDays.map((item) => (
            <div key={item.date} className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-muted">
                {item.day}
              </span>
              <span
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-colors duration-150 ${
                  item.active
                    ? "bg-ink text-paper shadow-[0_0_20px_rgba(255,255,255,0.35)]"
                    : "text-ink/75 hover:bg-white/10"
                }`}
              >
                {item.date}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Main bento grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Live Tasks aura card */}
        <div className="lg:col-span-7 aura-orange rounded-[28px] p-4 sm:p-6 flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-xl font-medium text-ink">Your tasks</h2>
              <p className="text-xs text-ink/65 mt-0.5">
                {totalCount === 0
                  ? "No tasks yet — add one to begin"
                  : `${doneCount} of ${totalCount} completed`}
              </p>
            </div>
            <Link
              href="/tasks"
              className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-ink/80 hover:bg-white/20 transition-colors"
              title="Open all tasks"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-ink/60 py-4">Loading tasks...</p>
          ) : visibleTasks.length === 0 ? (
            <Link
              href="/tasks"
              className="rounded-2xl bg-black/20 border border-dashed border-white/20 px-4 py-6 text-center text-sm text-ink/75 hover:bg-black/30 transition-colors"
            >
              + Add your first task
            </Link>
          ) : (
            <div className="space-y-2.5">
              {visibleTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task)}
                  className="w-full flex items-center justify-between gap-3 bg-black/20 hover:bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        task.is_done
                          ? "bg-[#9d8ae8] border-[#9d8ae8] text-white"
                          : "border-white/45"
                      }`}
                    >
                      {task.is_done && (
                        <Check className="w-3 h-3" strokeWidth={2.5} />
                      )}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        task.is_done ? "text-ink/55 line-through" : "text-ink"
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  {task.category && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-ink/75 shrink-0">
                      {task.category}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Diary + Done today */}
        <div className="lg:col-span-5 grid sm:grid-rows-2 gap-4">
          <Link
            href={`/diary/${todayStr}`}
            className="aura-purple rounded-[28px] p-4 sm:p-6 flex flex-col justify-between group hover:opacity-95 transition-opacity duration-150 min-w-0"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs text-ink/75">
                <BookOpen className="w-3.5 h-3.5" />
                Daily Journal
              </span>
              <ArrowUpRight className="w-4 h-4 text-ink/70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div className="mt-4">
              <p className="font-serif text-3xl text-ink">Diary</p>
              <p className="text-xs text-ink/70 mt-1">
                Capture today&apos;s thoughts, mood &amp; quiet moments.
              </p>
            </div>
          </Link>

          <Link
            href="/tasks"
            className="aura-green rounded-[28px] p-4 sm:p-6 flex flex-col justify-between group hover:opacity-95 transition-opacity duration-150 min-w-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink/75">Progress</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/20">
                {pct}% done
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-light tracking-tight text-ink">
                  {doneCount}/{totalCount}
                </p>
                <p className="text-xs text-ink/70 mt-0.5">
                  Tasks completed today
                </p>
              </div>
              <div className="w-24 h-2 rounded-full bg-white/15 overflow-hidden mb-2">
                <div
                  className="h-full bg-emerald-300 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Bottom analytics & reflection row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 aura-rose rounded-[28px] p-4 sm:p-6 flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-xs text-ink/75">
              <Flame className="w-4 h-4 text-accent" />
              <span>Consistency</span>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-200">
              Live
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-5xl font-light tracking-tight text-ink">
              {pct}
            </span>
            <span className="text-xl text-ink/60">%</span>
          </div>

          <div className="space-y-1.5 overflow-x-auto pb-1">
            <div className="min-w-[260px] space-y-1.5">
            {heatmapRows.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-14 gap-1.5">
                {row.map((cell, cIdx) => (
                  <span
                    key={cIdx}
                    className={`aspect-square rounded-[4px] ${
                      cell === 2
                        ? "bg-accent"
                        : cell === 1
                        ? "bg-white/85"
                        : "bg-white/10"
                    }`}
                  />
                ))}
              </div>
            ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 grid sm:grid-rows-2 gap-4 min-w-0">
          <div className="soft-card rounded-[28px] p-4 sm:p-6 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">How are you feeling?</span>
              <span className="text-[11px] text-muted">
                {savingMood ? "Saving..." : mood ? "Saved" : "Pick a mood"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {MOODS.map((m) => {
                const selected = mood === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => handleSelectMood(m.value)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs transition-colors cursor-pointer ${
                      selected
                        ? "bg-ink text-paper border-ink font-medium"
                        : "bg-white/5 hover:bg-white/12 border-white/10 text-ink/90"
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${m.color}`} />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="aura-silver rounded-[28px] p-4 sm:p-6 flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-ink/70">
              <Sparkles className="w-3.5 h-3.5 text-ink/85" />
              <span>Daily reflection</span>
            </div>
            <p className="font-serif text-xl text-ink/95 mt-2 leading-snug">
              &ldquo;{quote}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
