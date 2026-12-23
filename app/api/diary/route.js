import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/diary - list all diary entries, newest date first
export async function GET() {
  try {
    const entries = await sql`
      select id, entry_date, title, content, mood, created_at, updated_at
      from diary_entries
      order by entry_date desc
    `;
    return NextResponse.json(entries);
  } catch (error) {
    console.error("GET /api/diary failed:", error);
    return NextResponse.json(
      { error: "Could not load diary entries." },
      { status: 500 }
    );
  }
}
