import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/tasks - return all tasks
export async function GET() {
  try {
    const tasks = await sql`
      select id, title, notes, priority, due_date, category, is_done, completed_at, created_at
      from tasks
      order by is_done asc, due_date asc nulls last, created_at desc
    `;
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("GET /api/tasks failed:", error);
    return NextResponse.json(
      { error: "Could not load tasks." },
      { status: 500 }
    );
  }
}

// POST /api/tasks - create a new task
export async function POST(request) {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Task title is required." },
        { status: 400 }
      );
    }

    const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;
    const priority = ["low", "medium", "high"].includes(body.priority)
      ? body.priority
      : "medium";
    const dueDate =
      typeof body.due_date === "string" && body.due_date.trim()
        ? body.due_date.trim()
        : null;
    const category =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim()
        : null;

    const rows = await sql`
      insert into tasks (title, notes, priority, due_date, category)
      values (${title}, ${notes}, ${priority}, ${dueDate}, ${category})
      returning id, title, notes, priority, due_date, category, is_done, completed_at, created_at
    `;

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks failed:", error);
    return NextResponse.json(
      { error: "Could not create task." },
      { status: 500 }
    );
  }
}
