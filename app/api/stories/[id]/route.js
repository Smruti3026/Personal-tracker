import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/stories/[id] - fetch story and its chapters
export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const storyId = Number(id);
    if (!Number.isInteger(storyId) || storyId <= 0) {
      return NextResponse.json({ error: "Invalid story id." }, { status: 400 });
    }

    const stories = await sql`
      select id, title, cover_color, status, created_at, updated_at
      from stories where id = ${storyId}
    `;
    if (stories.length === 0) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }

    const chapters = await sql`
      select id, story_id, chapter_no, title, content, created_at, updated_at
      from story_chapters
      where story_id = ${storyId}
      order by chapter_no asc, id asc
    `;

    return NextResponse.json({ ...stories[0], chapters });
  } catch (error) {
    console.error("GET /api/stories/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load story." },
      { status: 500 }
    );
  }
}

// PATCH /api/stories/[id] - update story metadata
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const storyId = Number(id);
    const body = await request.json();

    const existing = await sql`
      select title, cover_color, status from stories where id = ${storyId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }
    const current = existing[0];
    const title =
      typeof body.title === "string" ? body.title.trim() || current.title : current.title;
    const status =
      body.status === "published" || body.status === "draft"
        ? body.status
        : current.status;
    const coverColor =
      typeof body.cover_color === "string"
        ? body.cover_color
        : current.cover_color;

    const rows = await sql`
      update stories
      set title = ${title}, status = ${status}, cover_color = ${coverColor}, updated_at = now()
      where id = ${storyId}
      returning id, title, cover_color, status, created_at, updated_at
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/stories/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update story." },
      { status: 500 }
    );
  }
}

// POST /api/stories/[id] - add a new chapter to this story
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const storyId = Number(id);
    const body = await request.json().catch(() => ({}));

    const countRows = await sql`
      select coalesce(max(chapter_no), 0)::int as max_no
      from story_chapters where story_id = ${storyId}
    `;
    const nextNo = (countRows[0]?.max_no || 0) + 1;
    const title =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim()
        : `Chapter ${nextNo}`;

    const rows = await sql`
      insert into story_chapters (story_id, chapter_no, title, content)
      values (${storyId}, ${nextNo}, ${title}, '')
      returning id, story_id, chapter_no, title, content, created_at, updated_at
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/stories/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not add chapter." },
      { status: 500 }
    );
  }
}

// DELETE /api/stories/[id] - delete story (cascades chapters)
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const storyId = Number(id);
    await sql`delete from stories where id = ${storyId}`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/stories/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete story." },
      { status: 500 }
    );
  }
}
