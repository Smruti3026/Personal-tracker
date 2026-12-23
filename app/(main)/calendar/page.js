"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toDateKey(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const [cursor, setCursor] = useState(() => new Date());
  const [diaryDates, setDiaryDates] = useState(new Set());
  const [taskDates, setTaskDates] = useState(new Set());

  useEffect(() => {
    async function load() {
      try {
        const [diaryRes, tasksRes] = await Promise.all([
          fetch("/api/diary"),
          fetch("/api/tasks"),
        ]);
        if (diaryRes.ok) {
          const entries = await diaryRes.json();
          setDiaryDates(
            new Set((Array.isArray(entries) ? entries : []).map((e) => String(e.entry_date).slice(0, 10)))
          );
        }
        if (tasksRes.ok) {
          const tasks = await tasksRes.json();
          setTaskDates(
            new Set(
              (Array.isArray(tasks) ? tasks : [])
                .filter((t) => t.due_date)
                .map((t) => String(t.due_date).slice(0, 10))
            )
          );
        }
      } catch (err) {
        console.error("Failed to load calendar data:", err);
      }
    }
    load();
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = (firstDay + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < startOffset; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) list.push(d);
    return list;
  }, [year, month]);

  const today = new Date();
  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Calendar
          </h1>
          <p className="text-sm text-muted mt-1">{monthLabel}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="p-2 rounded-full soft-card text-ink hover:bg-white/15 cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="p-2 rounded-full soft-card text-ink hover:bg-white/15 cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="soft-card rounded-[28px] p-3 sm:p-6 overflow-x-auto">
        <div className="min-w-[280px] sm:min-w-0">
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3 text-center">
          {WEEKDAYS.map((day) => (
            <span key={day} className="text-[10px] sm:text-[11px] uppercase tracking-wider text-muted">
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;
            const key = toDateKey(year, month, day);
            const hasDiary = diaryDates.has(key);
            const hasTask = taskDates.has(key);
            const isToday = key === todayKey;

            return (
              <Link
                key={key}
                href={`/diary/${key}`}
                className={`aspect-square rounded-lg sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 sm:gap-1 text-[11px] sm:text-sm border transition-colors min-w-0 ${
                  isToday
                    ? "bg-ink text-paper border-ink font-medium"
                    : hasDiary
                    ? "aura-purple border-white/20 text-ink hover:opacity-90"
                    : "bg-white/5 border-white/5 text-ink/85 hover:bg-white/10"
                }`}
              >
                <span>{day}</span>
                <div className="flex items-center gap-0.5 sm:gap-1 h-1.5">
                  {hasDiary && (
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#b6a3ff]" />
                  )}
                  {hasTask && (
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-accent" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5 mt-5 pt-4 border-t border-white/10 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#b6a3ff]" />
            Diary entry
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" />
            Task due
          </span>
        </div>
      </div>
    </div>
  );
}
