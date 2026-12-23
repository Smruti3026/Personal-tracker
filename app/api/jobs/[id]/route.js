import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

const VALID_STATUSES = ["applied", "interview", "offer", "rejected", "done"];

// PATCH /api/jobs/[id] - update status, interview schedule, or fields
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const jobId = Number(id);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      return NextResponse.json({ error: "Invalid job id." }, { status: 400 });
    }

    const body = await request.json();
    const existing = await sql`
      select company, role, location, job_url, salary, status, applied_date, interview_at, notes
      from job_applications
      where id = ${jobId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }
    const c = existing[0];

    const company =
      typeof body.company === "string" ? body.company.trim() || c.company : c.company;
    const role =
      typeof body.role === "string" ? body.role.trim() || c.role : c.role;
    const location =
      body.location !== undefined ? body.location?.trim() || null : c.location;
    const jobUrl =
      body.job_url !== undefined ? body.job_url?.trim() || null : c.job_url;
    const salary =
      body.salary !== undefined ? body.salary?.trim() || null : c.salary;
    const status = VALID_STATUSES.includes(body.status) ? body.status : c.status;
    const appliedDate =
      body.applied_date !== undefined ? body.applied_date || null : c.applied_date;
    const interviewAt =
      body.interview_at !== undefined ? body.interview_at || null : c.interview_at;
    const notes =
      body.notes !== undefined ? body.notes?.trim() || null : c.notes;

    const rows = await sql`
      update job_applications
      set company = ${company},
          role = ${role},
          location = ${location},
          job_url = ${jobUrl},
          salary = ${salary},
          status = ${status},
          applied_date = ${appliedDate},
          interview_at = ${interviewAt},
          notes = ${notes},
          updated_at = now()
      where id = ${jobId}
      returning id, company, role, location, job_url, salary, status,
                applied_date, interview_at, notes, created_at, updated_at
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/jobs/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update job application." },
      { status: 500 }
    );
  }
}

// DELETE /api/jobs/[id] - delete a job application
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const jobId = Number(id);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      return NextResponse.json({ error: "Invalid job id." }, { status: 400 });
    }
    const rows = await sql`
      delete from job_applications where id = ${jobId} returning id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: jobId });
  } catch (error) {
    console.error("DELETE /api/jobs/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete job application." },
      { status: 500 }
    );
  }
}
