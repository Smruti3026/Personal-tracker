import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

// GET /api/diary/[date] - fetch a single diary entry by YYYY-MM-DD
export async function GET(_request, { params }) {
  try {
    const { date } = await params;
    if (!isValidDateKey(date)) {
      return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    }
    const rows = await sql`
      select id, entry_date, title, content, mood, created_at, updated_at
      from diary_entries
      where entry_date = ${date}
    `;
    return NextResponse.json(rows[0] || null);
  } catch (error) {
    console.error("GET /api/diary/[date] failed:", error);
    return NextResponse.json(
      { error: "Could not load diary entry." },
      { status: 500 }
    );
  }
}

// PUT /api/diary/[date] - create or update (upsert) a diary entry by date
export async function PUT(request, { params }) {
  try {
    const { date } = await params;
    if (!isValidDateKey(date)) {
      return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    }
    const body = await request.json();

    const existing = await sql`
      select title, content, mood from diary_entries where entry_date = ${date}
    `;
    const current = existing[0] || { title: null, content: null, mood: null };

    const title =
      body.title !== undefined
        ? typeof body.title === "string"
          ? body.title
          : null
        : current.title;
    const content =
      body.content !== undefined
        ? typeof body.content === "string"
          ? body.content
          : null
        : current.content;
    const mood =
      body.mood !== undefined
        ? Number.isInteger(body.mood) && body.mood >= 1 && body.mood <= 5
          ? body.mood
          : null
        : current.mood;

    const rows = await sql`
      insert into diary_entries (entry_date, title, content, mood, updated_at)
      values (${date}, ${title}, ${content}, ${mood}, now())
      on conflict (entry_date) do update set
        title = excluded.title,
        content = excluded.content,
        mood = excluded.mood,
        updated_at = now()
      returning id, entry_date, title, content, mood, created_at, updated_at
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PUT /api/diary/[date] failed:", error);
    return NextResponse.json(
      { error: "Could not save diary entry." },
      { status: 500 }
    );
  }
}
