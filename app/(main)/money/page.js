"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Trash2,
  Pencil,
  Check,
  X,
} from "lucide-react";

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Salary",
  "Freelance",
  "Other",
];

function formatMoney(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(n) || 0);
}

export default function MoneyPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all | income | expense
  const [search, setSearch] = useState("");

  // Add form state
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editType, setEditType] = useState("expense");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/money");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load transactions. Run the updated schema.sql in pgAdmin.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/money", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          type,
          category,
          tx_date: txDate,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const created = await res.json();
      setItems((prev) => [created, ...prev]);
      setTitle("");
      setAmount("");
      setNotes("");
    } catch {
      setError("Could not add transaction.");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(tx) {
    setEditingId(tx.id);
    setEditTitle(tx.title || "");
    setEditAmount(String(tx.amount ?? ""));
    setEditType(tx.type || "expense");
    setEditCategory(tx.category || "");
    setEditDate(tx.tx_date ? String(tx.tx_date).slice(0, 10) : "");
  }

  async function saveEdit(id) {
    if (!editTitle.trim() || !editAmount || Number(editAmount) <= 0) return;
    const res = await fetch(`/api/money/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle.trim(),
        amount: Number(editAmount),
        type: editType,
        category: editCategory.trim() || null,
        tx_date: editDate || null,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      setEditingId(null);
    }
  }

  async function remove(id) {
    const prev = items;
    setItems((list) => list.filter((it) => it.id !== id));
    const res = await fetch(`/api/money/${id}`, { method: "DELETE" });
    if (!res.ok) setItems(prev);
  }

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of items) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") income += amt;
      else expense += amt;
    }
    return { income, expense, balance: income - expense };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((tx) => {
      if (filter !== "all" && tx.type !== filter) return false;
      if (q) {
        const hay = `${tx.title} ${tx.category || ""} ${tx.notes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, filter, search]);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Money Tracker
        </h1>
        <p className="text-sm text-muted mt-1">
          Track income, expenses &amp; your balance cleanly.
        </p>
      </header>

      {/* Summary aura cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="aura-purple rounded-[24px] p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink/70">
            <Wallet className="w-3.5 h-3.5" />
            <span>Balance</span>
          </div>
          <p className="text-3xl font-light text-ink mt-2">
            {formatMoney(totals.balance)}
          </p>
        </div>

        <div className="aura-green rounded-[24px] p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink/70">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
            <span>Income</span>
          </div>
          <p className="text-3xl font-light text-ink mt-2">
            {formatMoney(totals.income)}
          </p>
        </div>

        <div className="aura-rose rounded-[24px] p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink/70">
            <TrendingDown className="w-3.5 h-3.5 text-rose-300" />
            <span>Expenses</span>
          </div>
          <p className="text-3xl font-light text-ink mt-2">
            {formatMoney(totals.expense)}
          </p>
        </div>
      </div>

      {/* Add transaction form */}
      <form
        onSubmit={handleAdd}
        className="soft-card rounded-[24px] p-4 sm:p-5 space-y-3"
      >
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              type === "expense"
                ? "bg-rose-500/25 border-rose-400/40 text-rose-200"
                : "bg-white/5 border-white/10 text-muted hover:text-ink"
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType("income")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              type === "income"
                ? "bg-emerald-500/25 border-emerald-400/40 text-emerald-200"
                : "bg-white/5 border-white/10 text-muted hover:text-ink"
            }`}
          >
            Income
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Lunch, Salary)"
            required
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
          />
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (INR)"
              required
              className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#141418]">
                {c}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={txDate}
            onChange={(e) => setTxDate(e.target.value)}
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="flex-1 min-w-[200px] rounded-xl bg-white/5 border border-line px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting || !title.trim() || !amount}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-5 py-2 text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add {type === "income" ? "Income" : "Expense"}
          </button>
        </div>
      </form>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {["all", "income", "expense"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize cursor-pointer transition-colors ${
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
            placeholder="Search transactions..."
            className="w-full sm:w-56 rounded-full bg-white/5 border border-line pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/25 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      {/* Transaction list */}
      {loading ? (
        <div className="soft-card rounded-[24px] p-10 text-center text-sm text-muted">
          Loading transactions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="soft-card rounded-[24px] p-12 text-center">
          <Wallet className="w-8 h-8 text-muted mx-auto mb-2" />
          <p className="font-serif text-lg text-ink">No transactions yet</p>
          <p className="text-xs text-muted mt-1">
            Add your first income or expense above.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((tx) => {
            const isEditing = editingId === tx.id;
            const dateStr = tx.tx_date ? String(tx.tx_date).slice(0, 10) : "";
            return (
              <div key={tx.id} className="soft-card rounded-2xl px-4 py-3.5">
                {isEditing ? (
                  <div className="flex flex-wrap gap-2 items-center">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1 min-w-[140px] rounded-lg bg-black/30 border border-white/15 px-3 py-1.5 text-xs text-ink"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-28 rounded-lg bg-black/30 border border-white/15 px-3 py-1.5 text-xs text-ink"
                    />
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                      className="rounded-lg bg-black/30 border border-white/15 px-2.5 py-1.5 text-xs text-ink"
                    >
                      <option value="expense" className="bg-[#141418]">Expense</option>
                      <option value="income" className="bg-[#141418]">Income</option>
                    </select>
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      placeholder="Category"
                      className="w-28 rounded-lg bg-black/30 border border-white/15 px-2.5 py-1.5 text-xs text-ink"
                    />
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="rounded-lg bg-black/30 border border-white/15 px-2.5 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1.5 rounded-full bg-white/10 text-ink cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(tx.id)}
                      className="p-1.5 rounded-full bg-ink text-paper cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5 break-words">
                        {[dateStr, tx.category, tx.notes].filter(Boolean).join(" • ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <span
                        className={`text-sm font-medium whitespace-nowrap ${
                          tx.type === "income"
                            ? "text-emerald-300"
                            : "text-rose-300"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatMoney(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEdit(tx)}
                        className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-white/10 cursor-pointer"
                        aria-label="Edit transaction"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(tx.id)}
                        className="p-1.5 rounded-full text-muted hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                        aria-label="Delete transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
