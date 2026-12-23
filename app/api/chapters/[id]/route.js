import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// PATCH /api/chapters/[id] - update chapter title/content
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const chapterId = Number(id);
    const body = await request.json();

    const existing = await sql`
      select title, content from story_chapters where id = ${chapterId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
    }
    const current = existing[0];
    const title = body.title !== undefined ? body.title : current.title;
    const content = body.content !== undefined ? body.content : current.content;

    const rows = await sql`
      update story_chapters
      set title = ${title}, content = ${content}, updated_at = now()
      where id = ${chapterId}
      returning id, story_id, chapter_no, title, content, created_at, updated_at
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/chapters/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update chapter." },
      { status: 500 }
    );
  }
}

// DELETE /api/chapters/[id] - delete a chapter
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    await sql`delete from story_chapters where id = ${Number(id)}`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/chapters/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete chapter." },
      { status: 500 }
    );
  }
}
