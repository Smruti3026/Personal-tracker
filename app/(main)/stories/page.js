"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Feather, Trash2 } from "lucide-react";

const AURA_COVERS = [
  { key: "#E86F3A", cls: "aura-orange" },
  { key: "#6F59B8", cls: "aura-purple" },
  { key: "#4E9874", cls: "aura-green" },
  { key: "#B24E66", cls: "aura-rose" },
];

function getCoverClass(color) {
  return AURA_COVERS.find((c) => c.key === color)?.cls || "aura-orange";
}

export default function StoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState(AURA_COVERS[0].key);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/stories");
        if (res.ok) {
          const data = await res.json();
          setStories(Array.isArray(data) ? data : []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), cover_color: cover }),
      });
      if (res.ok) {
        const created = await res.json();
        setStories((prev) => [created, ...prev]);
        setTitle("");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(e, id) {
    e.preventDefault();
    e.stopPropagation();
    setStories((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/stories/${id}`, { method: "DELETE" });
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-ink">Stories</h1>
        <p className="text-sm text-muted mt-1">
          Long-form writing with chapters.
        </p>
      </header>

      <form
        onSubmit={handleCreate}
        className="soft-card rounded-[28px] p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New story title..."
          className="flex-1 rounded-full bg-white/5 border border-line px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/25"
        />

        <div className="flex items-center gap-2">
          {AURA_COVERS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCover(c.key)}
              className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-transform ${
                cover === c.key ? "border-ink scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: c.key }}
              aria-label="Choose cover color"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={creating || !title.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink text-paper px-5 py-2.5 text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Story
        </button>
      </form>

      {loading ? (
        <div className="soft-card rounded-[28px] p-10 text-center text-sm text-muted">
          Loading stories...
        </div>
      ) : stories.length === 0 ? (
        <div className="aura-silver rounded-[28px] p-12 text-center">
          <Feather className="w-8 h-8 text-ink/70 mx-auto mb-3" />
          <p className="font-serif text-xl text-ink">No stories yet</p>
          <p className="text-xs text-ink/65 mt-1">
            Create your first story above to start writing chapters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((story) => (
            <Link
              key={story.id}
              href={`/stories/${story.id}`}
              className={`${getCoverClass(
                story.cover_color
              )} rounded-[28px] p-6 flex flex-col justify-between min-h-[160px] hover:opacity-95 transition-opacity group`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/25 text-ink/85">
                  {story.status}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, story.id)}
                  className="p-1 rounded-full text-ink/60 hover:text-red-300 transition-colors cursor-pointer"
                  aria-label="Delete story"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-6">
                <h2 className="font-serif text-2xl text-ink leading-snug">
                  {story.title}
                </h2>
                <p className="text-xs text-ink/70 mt-1">
                  {story.chapter_count || 0} chapter
                  {story.chapter_count === 1 ? "" : "s"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
