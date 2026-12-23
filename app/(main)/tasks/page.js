"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Trash2, Search, Calendar, Tag, Pencil, X } from "lucide-react";

const FILTERS = ["All", "Today", "Upcoming", "Done"];

const PRIORITY_STYLES = {
  high: "bg-red-500/20 text-red-300 border-red-400/30",
  medium: "bg-orange-500/20 text-orange-300 border-orange-400/30",
  low: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
};

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Add task form state
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit task state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
  const [editDueDate, setEditDueDate] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const today = useMemo(() => getTodayStr(), []);

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/tasks");
      if (!res.ok) throw new Error("Failed to load tasks");
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load tasks. Check your database connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleAddTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          priority,
          due_date: dueDate || null,
          category: category.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const created = await res.json();
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setDueDate("");
      setCategory("");
      setPriority("medium");
    } catch {
      setError("Could not add task.");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditTitle(task.title || "");
    setEditPriority(task.priority || "medium");
    setEditDueDate(task.due_date ? String(task.due_date).slice(0, 10) : "");
    setEditCategory(task.category || "");
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function saveEdit(id) {
    if (!editTitle.trim()) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          priority: editPriority,
          due_date: editDueDate || null,
          category: editCategory.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setEditingId(null);
    } catch {
      setError("Could not update task.");
    }
  }

  async function toggleDone(task) {
    const nextDone = !task.is_done;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_done: nextDone } : t))
    );
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_done: nextDone }),
      });
      if (!res.ok) throw new Error("Failed to update");
    } catch {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, is_done: task.is_done } : t))
      );
      setError("Could not update task.");
    }
  }

  async function deleteTask(id) {
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
    } catch {
      setTasks(previous);
      setError("Could not delete task.");
    }
  }

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const due = task.due_date ? String(task.due_date).slice(0, 10) : "";
      if (filter === "Today" && (task.is_done || !due || due > today)) return false;
      if (filter === "Upcoming" && (task.is_done || !due || due <= today))
        return false;
      if (filter === "Done" && !task.is_done) return false;
      if (q) {
        const hay = `${task.title} ${task.category || ""} ${task.notes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filter, search, today]);

  const doneCount = tasks.filter((t) => t.is_done).length;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Tasks</h1>
          <p className="text-sm text-muted mt-1">
            {doneCount}/{tasks.length} completed
          </p>
        </div>
      </header>

      <form
        onSubmit={handleAddTask}
        className="aura-orange rounded-[28px] p-5 space-y-3"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 rounded-full bg-black/30 border border-white/20 px-4 py-2.5 text-sm text-ink placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
          />
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="rounded-full bg-ink text-paper px-4 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-full bg-black/30 border border-white/20 px-3 py-1.5 text-xs text-ink focus:outline-none"
          >
            <option value="low" className="bg-[#141418]">Low priority</option>
            <option value="medium" className="bg-[#141418]">Medium priority</option>
            <option value="high" className="bg-[#141418]">High priority</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-full bg-black/30 border border-white/20 px-3 py-1.5 text-xs text-ink focus:outline-none"
          />

          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (optional)"
            className="rounded-full bg-black/30 border border-white/20 px-3 py-1.5 text-xs text-ink placeholder:text-white/50 focus:outline-none w-full sm:w-36"
          />
        </div>
      </form>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 cursor-pointer ${
                filter === f
                  ? "bg-ink text-paper"
                  : "soft-card text-muted hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full sm:w-48 rounded-full bg-white/5 border border-line pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/25"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/25 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      {loading ? (
        <div className="soft-card rounded-[28px] p-8 text-center text-sm text-muted">
          Loading tasks...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="soft-card rounded-[28px] p-10 text-center">
          <p className="font-serif text-lg text-ink">Nothing here yet</p>
          <p className="text-xs text-muted mt-1">
            Add your first task above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => {
            const due = task.due_date ? String(task.due_date).slice(0, 10) : null;
            const isEditing = editingId === task.id;
            return (
              <div
                key={task.id}
                className="soft-card rounded-2xl px-4 py-3.5"
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm text-ink focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-2 items-center">
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        className="rounded-full bg-black/30 border border-white/15 px-3 py-1 text-xs text-ink"
                      >
                        <option value="low" className="bg-[#141418]">Low</option>
                        <option value="medium" className="bg-[#141418]">Medium</option>
                        <option value="high" className="bg-[#141418]">High</option>
                      </select>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="rounded-full bg-black/30 border border-white/15 px-3 py-1 text-xs text-ink"
                      />
                      <input
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        placeholder="Category"
                        className="rounded-full bg-black/30 border border-white/15 px-3 py-1 text-xs text-ink w-32"
                      />
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="p-1.5 rounded-full bg-white/10 text-ink hover:bg-white/15 cursor-pointer"
                          aria-label="Cancel edit"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(task.id)}
                          className="p-1.5 rounded-full bg-ink text-paper hover:opacity-90 cursor-pointer"
                          aria-label="Save task"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleDone(task)}
                      aria-label="Toggle task complete"
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
                        task.is_done
                          ? "bg-[#9d8ae8] border-[#9d8ae8] text-white"
                          : "border-white/40 hover:border-white"
                      }`}
                    >
                      {task.is_done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm truncate ${
                          task.is_done ? "line-through text-muted" : "text-ink"
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${
                            PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                        {due && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                            <Calendar className="w-3 h-3" />
                            {due}
                          </span>
                        )}
                        {task.category && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                            <Tag className="w-3 h-3" />
                            {task.category}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => startEdit(task)}
                      aria-label="Edit task"
                      className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="p-1.5 rounded-full text-muted hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
