"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Check } from "lucide-react";

export default function StoryEditorPage() {
  const params = useParams();
  const storyId = String(params.id);

  const [story, setStory] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [statusText, setStatusText] = useState("Saved");
  const [loading, setLoading] = useState(true);
  const saveTimerRef = useRef(null);
  const pendingRef = useRef({});

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/stories/${storyId}`);
        if (res.ok) {
          const data = await res.json();
          setStory(data);
          setChapters(data.chapters || []);
          if (data.chapters?.length > 0) {
            setActiveId(data.chapters[0].id);
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [storyId]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const activeChapter = chapters.find((c) => c.id === activeId) || null;

  async function addChapter() {
    const res = await fetch(`/api/stories/${storyId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      const ch = await res.json();
      setChapters((prev) => [...prev, ch]);
      setActiveId(ch.id);
    }
  }

  async function togglePublish() {
    if (!story) return;
    const nextStatus = story.status === "published" ? "draft" : "published";
    setStory((prev) => ({ ...prev, status: nextStatus }));
    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) setStory((prev) => ({ ...prev, status: story.status }));
    } catch {
      setStory((prev) => ({ ...prev, status: story.status }));
    }
  }

  function queueSaveChapter(ch, updates) {
    setChapters((prev) =>
      prev.map((c) => (c.id === ch.id ? { ...c, ...updates } : c))
    );
    pendingRef.current = { ...(pendingRef.current[ch.id] || {}), ...updates };
    setStatusText("Saving...");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const chapterId = ch.id;
    saveTimerRef.current = setTimeout(async () => {
      const payload = pendingRef.current[chapterId];
      if (!payload) return;
      try {
        const res = await fetch(`/api/chapters/${chapterId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setStatusText(res.ok ? "Saved" : "Error");
        if (res.ok) delete pendingRef.current[chapterId];
      } catch {
        setStatusText("Error");
      }
    }, 700);
  }

  if (loading) {
    return (
      <div className="soft-card rounded-[28px] p-10 text-center text-sm text-muted">
        Loading story...
      </div>
    );
  }

  if (!story) {
    return (
      <div className="soft-card rounded-[28px] p-10 text-center text-sm text-muted">
        Story not found.
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/stories"
          className="inline-flex items-center gap-2 text-xs text-muted hover:text-ink"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Stories
        </Link>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            {statusText === "Saved" && (
              <Check className="w-3.5 h-3.5 text-emerald-300" />
            )}
            {statusText}
          </span>
          <button
            type="button"
            onClick={togglePublish}
            className="px-4 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/15 border border-white/15 text-ink cursor-pointer"
          >
            {story.status === "published" ? "Published" : "Draft — Publish"}
          </button>
        </div>
      </div>

      <h1 className="font-serif text-3xl text-ink">{story.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Chapters list */}
        <aside className="md:col-span-4 soft-card rounded-[24px] p-4 space-y-2 h-fit min-w-0">
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-xs text-muted uppercase tracking-wider">
              Chapters
            </span>
            <button
              type="button"
              onClick={addChapter}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-ink cursor-pointer"
              title="Add chapter"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveId(ch.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-sm transition-colors cursor-pointer ${
                ch.id === activeId
                  ? "bg-ink text-paper font-medium"
                  : "text-ink/80 hover:bg-white/10"
              }`}
            >
              {ch.title || `Chapter ${ch.chapter_no}`}
            </button>
          ))}
        </aside>

        {/* Writing area */}
        <div className="md:col-span-8 soft-card rounded-[28px] p-4 sm:p-6 space-y-4 min-w-0">
          {activeChapter ? (
            <>
              <input
                type="text"
                value={activeChapter.title || ""}
                onChange={(e) =>
                  queueSaveChapter(activeChapter, { title: e.target.value })
                }
                placeholder="Chapter title..."
                className="w-full bg-transparent font-serif text-2xl text-ink placeholder:text-muted/50 focus:outline-none"
              />
              <textarea
                value={activeChapter.content || ""}
                onChange={(e) =>
                  queueSaveChapter(activeChapter, { content: e.target.value })
                }
                placeholder="Start writing this chapter..."
                rows={14}
                className="w-full bg-transparent font-serif text-lg leading-8 text-ink/95 placeholder:text-muted/40 focus:outline-none resize-none"
              />
            </>
          ) : (
            <p className="text-sm text-muted py-12 text-center">
              Select or add a chapter to begin writing.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
