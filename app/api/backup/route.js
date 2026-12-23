import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/backup - export all user data as a downloadable JSON file
export async function GET() {
  try {
    const [settings, tasks, diaryEntries, stories, storyChapters, notes, jobs, transactions] =
      await Promise.all([
        sql`select * from settings`,
        sql`select * from tasks order by created_at asc`,
        sql`select * from diary_entries order by entry_date asc`,
        sql`select * from stories order by created_at asc`,
        sql`select * from story_chapters order by story_id asc, chapter_no asc`,
        sql`select * from notes order by created_at asc`,
        sql`select * from job_applications order by created_at asc`,
        sql`select * from transactions order by tx_date asc, created_at asc`,
      ]);

    const payload = {
      exported_at: new Date().toISOString(),
      settings,
      tasks,
      diary_entries: diaryEntries,
      stories,
      story_chapters: storyChapters,
      notes,
      job_applications: jobs,
      transactions,
    };

    const dateStr = new Date().toISOString().slice(0, 10);
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="my-diary-backup-${dateStr}.json"`,
      },
    });
  } catch (error) {
    console.error("GET /api/backup failed:", error);
    return NextResponse.json(
      { error: "Could not generate backup." },
      { status: 500 }
    );
  }
}
