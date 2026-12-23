import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/search?q=... - search across tasks, notes, diary entries, and stories
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    if (!q) {
      return NextResponse.json({
        tasks: [],
        notes: [],
        diary: [],
        stories: [],
      });
    }

    const pattern = `%${q}%`;
    const [tasks, notes, diary, stories] = await Promise.all([
      sql`select id, title, due_date, is_done from tasks where title ilike ${pattern} or coalesce(notes, '') ilike ${pattern} limit 10`,
      sql`select id, title, content, tags from notes where coalesce(title, '') ilike ${pattern} or coalesce(content, '') ilike ${pattern} limit 10`,
      sql`select id, entry_date, title, content from diary_entries where coalesce(title, '') ilike ${pattern} or coalesce(content, '') ilike ${pattern} limit 10`,
      sql`select id, title, status from stories where title ilike ${pattern} limit 10`,
    ]);

    return NextResponse.json({ tasks, notes, diary, stories });
  } catch (error) {
    console.error("GET /api/search failed:", error);
    return NextResponse.json(
      { error: "Search failed." },
      { status: 500 }
    );
  }
}
