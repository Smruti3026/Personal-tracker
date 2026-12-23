import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

const VALID_STATUSES = ["applied", "interview", "offer", "rejected", "done"];

// GET /api/jobs - list all job applications
export async function GET() {
  try {
    const jobs = await sql`
      select id, company, role, location, job_url, salary, status,
             applied_date, interview_at, notes, created_at, updated_at
      from job_applications
      order by
        case when status = 'interview' then 0 else 1 end,
        interview_at asc nulls last,
        applied_date desc nulls last,
        created_at desc
    `;
    return NextResponse.json(jobs);
  } catch (error) {
    console.error("GET /api/jobs failed:", error);
    return NextResponse.json(
      { error: "Could not load job applications." },
      { status: 500 }
    );
  }
}

// POST /api/jobs - add a new job application
export async function POST(request) {
  try {
    const body = await request.json();
    const company = typeof body.company === "string" ? body.company.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";

    if (!company || !role) {
      return NextResponse.json(
        { error: "Company and role are required." },
        { status: 400 }
      );
    }

    const location =
      typeof body.location === "string" && body.location.trim()
        ? body.location.trim()
        : null;
    const jobUrl =
      typeof body.job_url === "string" && body.job_url.trim()
        ? body.job_url.trim()
        : null;
    const salary =
      typeof body.salary === "string" && body.salary.trim()
        ? body.salary.trim()
        : null;
    const status = VALID_STATUSES.includes(body.status) ? body.status : "applied";
    const appliedDate =
      typeof body.applied_date === "string" && body.applied_date.trim()
        ? body.applied_date.trim()
        : new Date().toISOString().slice(0, 10);
    const interviewAt =
      typeof body.interview_at === "string" && body.interview_at.trim()
        ? body.interview_at.trim()
        : null;
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? body.notes.trim()
        : null;

    const rows = await sql`
      insert into job_applications (
        company, role, location, job_url, salary, status, applied_date, interview_at, notes
      )
      values (
        ${company}, ${role}, ${location}, ${jobUrl}, ${salary}, ${status}, ${appliedDate}, ${interviewAt}, ${notes}
      )
      returning id, company, role, location, job_url, salary, status,
                applied_date, interview_at, notes, created_at, updated_at
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/jobs failed:", error);
    return NextResponse.json(
      { error: "Could not add job application." },
      { status: 500 }
    );
  }
}
