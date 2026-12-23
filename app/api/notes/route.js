import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/notes - list all notes (pinned first, then newest)
export async function GET() {
  try {
    const notes = await sql`
      select id, title, content, tags, is_pinned, created_at, updated_at
      from notes
      order by is_pinned desc, updated_at desc
    `;
    return NextResponse.json(notes);
  } catch (error) {
    console.error("GET /api/notes failed:", error);
    return NextResponse.json(
      { error: "Could not load notes." },
      { status: 500 }
    );
  }
}

// POST /api/notes - create a new note
export async function POST(request) {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];
    const isPinned = Boolean(body.is_pinned);

    if (!title && !content) {
      return NextResponse.json(
        { error: "Write a title or note content." },
        { status: 400 }
      );
    }

    const rows = await sql`
      insert into notes (title, content, tags, is_pinned)
      values (${title || null}, ${content || null}, ${tags}, ${isPinned})
      returning id, title, content, tags, is_pinned, created_at, updated_at
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/notes failed:", error);
    return NextResponse.json(
      { error: "Could not create note." },
      { status: 500 }
    );
  }
}
