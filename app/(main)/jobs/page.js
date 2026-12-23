"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarClock,
  Plus,
  Search,
  Trash2,
  ExternalLink,
} from "lucide-react";

const STATUSES = [
  { value: "applied", label: "Applied", cls: "bg-sky-500/20 text-sky-200 border-sky-400/30" },
  { value: "interview", label: "Interview", cls: "bg-violet-500/25 text-violet-200 border-violet-400/35" },
  { value: "offer", label: "Offer", cls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/30" },
  { value: "done", label: "Done", cls: "bg-orange-500/20 text-orange-200 border-orange-400/30" },
  { value: "rejected", label: "Rejected", cls: "bg-rose-500/20 text-rose-200 border-rose-400/30" },
];

function statusStyle(value) {
  return STATUSES.find((s) => s.value === value)?.cls || STATUSES[0].cls;
}

function toDatetimeLocal(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Add job form state
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [status, setStatus] = useState("applied");
  const [appliedDate, setAppliedDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [interviewAt, setInterviewAt] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadJobs() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/jobs");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load job tracker. Run the updated schema.sql in pgAdmin.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: company.trim(),
          role: role.trim(),
          location: location.trim() || null,
          salary: salary.trim() || null,
          job_url: jobUrl.trim() || null,
          status,
          applied_date: appliedDate || null,
          interview_at: status === "interview" && interviewAt ? interviewAt : null,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to add");
      const created = await res.json();
      setJobs((prev) => [created, ...prev]);
      setCompany("");
      setRole("");
      setLocation("");
      setSalary("");
      setJobUrl("");
      setStatus("applied");
      setInterviewAt("");
      setNotes("");
    } catch {
      setError("Could not add job application.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateJob(id, patch) {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, ...patch } : j))
    );
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
    } catch {
      setError("Could not update job.");
      loadJobs();
    }
  }

  async function deleteJob(id) {
    const prev = jobs;
    setJobs((list) => list.filter((j) => j.id !== id));
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    } catch {
      setJobs(prev);
      setError("Could not delete job.");
    }
  }

  const stats = useMemo(() => {
    const counts = { total: jobs.length, applied: 0, interview: 0, offer: 0, done: 0 };
    for (const j of jobs) {
      if (counts[j.status] !== undefined) counts[j.status]++;
    }
    return counts;
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (filter !== "all" && j.status !== filter) return false;
      if (q) {
        const hay = `${j.company} ${j.role} ${j.location || ""} ${j.notes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, filter, search]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Job Tracker
          </h1>
          <p className="text-sm text-muted mt-1">
            Spreadsheet-style tracker for applications, status &amp; interviews.
          </p>
        </div>
      </header>

      {/* Summary aura stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="aura-silver rounded-[22px] p-4">
          <p className="text-[11px] text-ink/65 uppercase tracking-wider">Total</p>
          <p className="text-3xl font-light text-ink mt-1">{stats.total}</p>
        </div>
        <div className="aura-orange rounded-[22px] p-4">
          <p className="text-[11px] text-ink/70 uppercase tracking-wider">Applied</p>
          <p className="text-3xl font-light text-ink mt-1">{stats.applied}</p>
        </div>
        <div className="aura-purple rounded-[22px] p-4">
          <p className="text-[11px] text-ink/70 uppercase tracking-wider">Interviews</p>
          <p className="text-3xl font-light text-ink mt-1">{stats.interview}</p>
        </div>
        <div className="aura-green rounded-[22px] p-4">
          <p className="text-[11px] text-ink/70 uppercase tracking-wider">Offers</p>
          <p className="text-3xl font-light text-ink mt-1">{stats.offer}</p>
        </div>
      </div>

      {/* Add new job row */}
      <form
        onSubmit={handleAdd}
        className="soft-card rounded-[24px] p-4 sm:p-5 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company *"
            required
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/30"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role / Position *"
            required
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/30"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location / Remote"
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/30"
          />
          <input
            type="text"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            placeholder="Salary / Package"
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink focus:outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value} className="bg-[#141418]">
                {s.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink focus:outline-none"
          />

          <input
            type="url"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
            placeholder="Job link (optional)"
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
          />

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (referral, HR name...)"
            className="rounded-xl bg-white/5 border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {status === "interview" ? (
            <label className="inline-flex flex-wrap items-center gap-2 text-xs text-violet-200 min-w-0">
              <CalendarClock className="w-4 h-4 shrink-0" />
              <span>Schedule interview:</span>
              <input
                type="datetime-local"
                value={interviewAt}
                onChange={(e) => setInterviewAt(e.target.value)}
                className="rounded-lg bg-black/40 border border-violet-400/35 px-2.5 py-1.5 text-xs text-ink focus:outline-none max-w-full"
              />
            </label>
          ) : (
            <span className="text-[11px] text-muted">
              Tip: Choose <strong className="text-ink/80">Interview</strong> to schedule a date &amp; time.
            </span>
          )}

          <button
            type="submit"
            disabled={submitting || !company.trim() || !role.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-5 py-2 text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Job
          </button>
        </div>
      </form>

      {/* Filters + search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filter === "all"
                ? "bg-ink text-paper"
                : "soft-card text-muted hover:text-ink"
            }`}
          >
            All
          </button>
          {STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setFilter(s.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                filter === s.value
                  ? "bg-ink text-paper"
                  : "soft-card text-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or role..."
            className="w-full sm:w-56 rounded-full bg-white/5 border border-line pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-white/25"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/25 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      {/* Excel-style table */}
      <div className="soft-card rounded-[24px] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-muted">
            Loading jobs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="w-8 h-8 text-muted mx-auto mb-2" />
            <p className="font-serif text-lg text-ink">No applications yet</p>
            <p className="text-xs text-muted mt-1">
              Add your first job above to start tracking.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-muted">
                  <th className="py-3 px-4 font-medium">Company</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Applied</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Interview Schedule</th>
                  <th className="py-3 px-4 font-medium">Notes</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07] text-sm">
                {filtered.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-white/[0.03] transition-colors align-middle"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">{job.company}</span>
                        {job.job_url && (
                          <a
                            href={job.job_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted hover:text-accent"
                            title="Open job link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      {(job.location || job.salary) && (
                        <p className="text-[11px] text-muted mt-0.5">
                          {[job.location, job.salary].filter(Boolean).join(" • ")}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-ink/90">{job.role}</td>

                    <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                      {job.applied_date ? String(job.applied_date).slice(0, 10) : "—"}
                    </td>

                    <td className="py-3 px-4">
                      <select
                        value={job.status}
                        onChange={(e) =>
                          updateJob(job.id, { status: e.target.value })
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-medium focus:outline-none cursor-pointer ${statusStyle(
                          job.status
                        )}`}
                      >
                        {STATUSES.map((s) => (
                          <option
                            key={s.value}
                            value={s.value}
                            className="bg-[#141418] text-ink"
                          >
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3 px-4">
                      {job.status === "interview" ? (
                        <input
                          type="datetime-local"
                          value={toDatetimeLocal(job.interview_at)}
                          onChange={(e) =>
                            updateJob(job.id, {
                              interview_at: e.target.value || null,
                            })
                          }
                          className="rounded-lg bg-violet-500/15 border border-violet-400/35 px-2.5 py-1 text-xs text-ink focus:outline-none"
                        />
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <input
                        type="text"
                        defaultValue={job.notes || ""}
                        onBlur={(e) => {
                          if (e.target.value !== (job.notes || "")) {
                            updateJob(job.id, { notes: e.target.value });
                          }
                        }}
                        placeholder="Add note..."
                        className="w-full min-w-[140px] bg-transparent border-b border-transparent focus:border-white/25 py-0.5 text-xs text-ink/85 placeholder:text-muted/60 focus:outline-none"
                      />
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteJob(job.id)}
                        className="p-1.5 rounded-full text-muted hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                        aria-label="Delete job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
