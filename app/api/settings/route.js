import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/settings - read the single user's settings row (id = 1)
export async function GET() {
  try {
    const rows = await sql`
      select id, name, accent_color, theme
      from settings
      where id = 1
    `;

    // If the table exists but the row was deleted, return sensible defaults
    const settings = rows[0] || {
      id: 1,
      name: "Me",
      accent_color: "#E86F3A",
      theme: "dark",
    };

    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET /api/settings failed:", error);
    return NextResponse.json(
      { error: "Could not load settings from database." },
      { status: 500 }
    );
  }
}

// PUT /api/settings - update name, accent_color, and theme
export async function PUT(request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() || "Me" : "Me";
    const accentColor =
      typeof body.accent_color === "string" ? body.accent_color.trim() : "#D96C94";
    const theme = body.theme === "dark" ? "dark" : "light";

    const rows = await sql`
      insert into settings (id, name, accent_color, theme)
      values (1, ${name}, ${accentColor}, ${theme})
      on conflict (id) do update set
        name = excluded.name,
        accent_color = excluded.accent_color,
        theme = excluded.theme
      returning id, name, accent_color, theme
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PUT /api/settings failed:", error);
    return NextResponse.json(
      { error: "Could not save settings to database." },
      { status: 500 }
    );
  }
}
