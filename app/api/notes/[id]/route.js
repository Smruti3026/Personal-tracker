import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// PATCH /api/notes/[id] - update a note or toggle pin
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const noteId = Number(id);
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return NextResponse.json({ error: "Invalid note id." }, { status: 400 });
    }

    const body = await request.json();
    const existing = await sql`
      select title, content, tags, is_pinned from notes where id = ${noteId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Note not found." }, { status: 404 });
    }
    const current = existing[0];

    const title = body.title !== undefined ? body.title || null : current.title;
    const content =
      body.content !== undefined ? body.content || null : current.content;
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : current.tags;
    const isPinned =
      typeof body.is_pinned === "boolean" ? body.is_pinned : current.is_pinned;

    const rows = await sql`
      update notes
      set title = ${title},
          content = ${content},
          tags = ${tags},
          is_pinned = ${isPinned},
          updated_at = now()
      where id = ${noteId}
      returning id, title, content, tags, is_pinned, created_at, updated_at
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/notes/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update note." },
      { status: 500 }
    );
  }
}

// DELETE /api/notes/[id] - delete a note
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const noteId = Number(id);
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return NextResponse.json({ error: "Invalid note id." }, { status: 400 });
    }
    const rows = await sql`
      delete from notes where id = ${noteId} returning id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Note not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: noteId });
  } catch (error) {
    console.error("DELETE /api/notes/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete note." },
      { status: 500 }
    );
  }
}
