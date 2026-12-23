import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/stories - list all stories
export async function GET() {
  try {
    const stories = await sql`
      select s.id, s.title, s.cover_color, s.status, s.created_at, s.updated_at,
             count(c.id)::int as chapter_count
      from stories s
      left join story_chapters c on c.story_id = s.id
      group by s.id
      order by s.updated_at desc
    `;
    return NextResponse.json(stories);
  } catch (error) {
    console.error("GET /api/stories failed:", error);
    return NextResponse.json(
      { error: "Could not load stories." },
      { status: 500 }
    );
  }
}

// POST /api/stories - create a new story with an empty Chapter 1
export async function POST(request) {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { error: "Story title is required." },
        { status: 400 }
      );
    }
    const coverColor =
      typeof body.cover_color === "string" ? body.cover_color : "#E86F3A";
    const status = body.status === "published" ? "published" : "draft";

    const rows = await sql`
      insert into stories (title, cover_color, status)
      values (${title}, ${coverColor}, ${status})
      returning id, title, cover_color, status, created_at, updated_at
    `;
    const story = rows[0];

    await sql`
      insert into story_chapters (story_id, chapter_no, title, content)
      values (${story.id}, 1, 'Chapter 1', '')
    `;

    return NextResponse.json({ ...story, chapter_count: 1 }, { status: 201 });
  } catch (error) {
    console.error("POST /api/stories failed:", error);
    return NextResponse.json(
      { error: "Could not create story." },
      { status: 500 }
    );
  }
}
