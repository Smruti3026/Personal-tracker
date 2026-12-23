import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// PATCH /api/tasks/[id] - update a task or toggle completion
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const taskId = Number(id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      return NextResponse.json({ error: "Invalid task id." }, { status: 400 });
    }

    const body = await request.json();

    // Fetch existing task first so partial updates work cleanly
    const existing = await sql`
      select id, title, notes, priority, due_date, category, is_done, completed_at
      from tasks
      where id = ${taskId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const current = existing[0];
    const title =
      typeof body.title === "string" ? body.title.trim() || current.title : current.title;
    const notes =
      body.notes !== undefined
        ? typeof body.notes === "string"
          ? body.notes.trim() || null
          : null
        : current.notes;
    const priority = ["low", "medium", "high"].includes(body.priority)
      ? body.priority
      : current.priority;
    const dueDate =
      body.due_date !== undefined
        ? typeof body.due_date === "string" && body.due_date.trim()
          ? body.due_date.trim()
          : null
        : current.due_date;
    const category =
      body.category !== undefined
        ? typeof body.category === "string" && body.category.trim()
          ? body.category.trim()
          : null
        : current.category;
    const isDone =
      typeof body.is_done === "boolean" ? body.is_done : current.is_done;
    const completedAt =
      isDone !== current.is_done
        ? isDone
          ? new Date().toISOString()
          : null
        : current.completed_at;

    const rows = await sql`
      update tasks
      set
        title = ${title},
        notes = ${notes},
        priority = ${priority},
        due_date = ${dueDate},
        category = ${category},
        is_done = ${isDone},
        completed_at = ${completedAt}
      where id = ${taskId}
      returning id, title, notes, priority, due_date, category, is_done, completed_at, created_at
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/tasks/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update task." },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - delete a task
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const taskId = Number(id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      return NextResponse.json({ error: "Invalid task id." }, { status: 400 });
    }

    const rows = await sql`
      delete from tasks
      where id = ${taskId}
      returning id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: taskId });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete task." },
      { status: 500 }
    );
  }
}
