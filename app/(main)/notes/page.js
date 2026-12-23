"use client";

import { useEffect, useMemo, useState } from "react";
import { Pin, Plus, Search, Trash2, Tag, Pencil, Check, X } from "lucide-react";

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/notes");
        if (res.ok) {
          const data = await res.json();
          setNotes(Array.isArray(data) ? data : []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleAddNote(e) {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    setSaving(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, tags }),
      });
      if (res.ok) {
        const created = await res.json();
        setNotes((prev) => [created, ...prev]);
        setTitle("");
        setContent("");
        setTagsInput("");
      }
    } finally {
      setSaving(false);
    }
  }

  function startEdit(note) {
    setEditingId(note.id);
    setEditTitle(note.title || "");
    setEditContent(note.content || "");
    setEditTags(Array.isArray(note.tags) ? note.tags.join(", ") : "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
    setEditTags("");
  }

  async function saveEdit(id) {
    setEditSaving(true);
    try {
      const tags = editTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch(`/api/notes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          content: editContent.trim(),
          tags,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
        cancelEdit();
      }
    } finally {
      setEditSaving(false);
    }
  }

  async function togglePin(note) {
    const nextPinned = !note.is_pinned;
    setNotes((prev) =>
      prev
        .map((n) => (n.id === note.id ? { ...n, is_pinned: nextPinned } : n))
        .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned))
    );
    await fetch(`/api/notes/${note.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_pinned: nextPinned }),
    });
  }

  async function deleteNote(id) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) cancelEdit();
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) => {
      const tagsStr = Array.isArray(n.tags) ? n.tags.join(" ") : "";
      return `${n.title || ""} ${n.content || ""} ${tagsStr}`
        .toLowerCase()
        .includes(q);
    });
  }, [notes, search]);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Notes</h1>
          <p className="text-sm text-muted mt-1">
            Quick thoughts, tagged, pinned &amp; editable anytime.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes or tags..."
            className="w-full sm:w-56 rounded-full bg-white/5 border border-line pl-8 pr-3 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/25"
          />
        </div>
      </header>

      {/* Add note card */}
      <form
        onSubmit={handleAddNote}
        className="aura-purple rounded-[28px] p-4 sm:p-5 space-y-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="w-full bg-transparent text-base font-medium text-ink placeholder:text-white/50 focus:outline-none"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Jot down a thought..."
          rows={3}
          className="w-full bg-transparent text-sm text-ink/90 placeholder:text-white/45 focus:outline-none resize-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Tags (comma separated: ideas, work)"
            className="flex-1 min-w-0 sm:min-w-[200px] w-full rounded-full bg-black/30 border border-white/15 px-3.5 py-1.5 text-xs text-ink placeholder:text-white/45 focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving || (!title.trim() && !content.trim())}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-4 py-1.5 text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Save Note
          </button>
        </div>
      </form>

      {/* Notes grid */}
      {loading ? (
        <div className="soft-card rounded-[28px] p-10 text-center text-sm text-muted">
          Loading notes...
        </div>
      ) : filtered.length === 0 ? (
        <div className="soft-card rounded-[28px] p-10 text-center">
          <p className="font-serif text-lg text-ink">No notes yet</p>
          <p className="text-xs text-muted mt-1">
            Add a quick thought above to save it forever.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((note) => {
            const isEditing = editingId === note.id;
            return (
              <div
                key={note.id}
                className={`rounded-[24px] p-5 flex flex-col justify-between gap-3 ${
                  note.is_pinned ? "aura-silver" : "soft-card"
                } ${isEditing ? "sm:col-span-2 ring-1 ring-white/25" : ""}`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Note title..."
                      className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm font-medium text-ink focus:outline-none"
                    />
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="Note content..."
                      rows={4}
                      className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-ink/90 focus:outline-none resize-none"
                    />
                    <input
                      type="text"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      placeholder="Tags (comma separated)"
                      className="w-full rounded-full bg-black/30 border border-white/15 px-3 py-1.5 text-xs text-ink focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-ink cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={editSaving}
                        onClick={() => saveEdit(note.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-ink text-paper text-xs font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {editSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-ink text-sm">
                          {note.title || "Untitled"}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(note)}
                            aria-label="Edit note"
                            className="p-1 rounded-full text-muted hover:text-ink transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePin(note)}
                            aria-label="Pin note"
                            className={`p-1 rounded-full transition-colors cursor-pointer ${
                              note.is_pinned
                                ? "text-accent"
                                : "text-muted hover:text-ink"
                            }`}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNote(note.id)}
                            aria-label="Delete note"
                            className="p-1 rounded-full text-muted hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {note.content && (
                        <p className="text-xs text-ink/75 mt-2 whitespace-pre-wrap leading-relaxed">
                          {note.content}
                        </p>
                      )}
                    </div>

                    {Array.isArray(note.tags) && note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {note.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-ink/80"
                          >
                            <Tag className="w-2.5 h-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
