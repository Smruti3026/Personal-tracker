import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// GET /api/money - list all transactions newest first
export async function GET() {
  try {
    const rows = await sql`
      select id, title, amount, type, category, tx_date, notes, created_at
      from transactions
      order by tx_date desc, created_at desc
    `;
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/money failed:", error);
    return NextResponse.json(
      { error: "Could not load transactions." },
      { status: 500 }
    );
  }
}

// POST /api/money - add a new income or expense
export async function POST(request) {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const amount = Number(body.amount);
    const type = body.type === "income" ? "income" : "expense";

    if (!title || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Valid title and positive amount are required." },
        { status: 400 }
      );
    }

    const category =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim()
        : null;
    const txDate =
      typeof body.tx_date === "string" && body.tx_date.trim()
        ? body.tx_date.trim()
        : new Date().toISOString().slice(0, 10);
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? body.notes.trim()
        : null;

    const rows = await sql`
      insert into transactions (title, amount, type, category, tx_date, notes)
      values (${title}, ${amount}, ${type}, ${category}, ${txDate}, ${notes})
      returning id, title, amount, type, category, tx_date, notes, created_at
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/money failed:", error);
    return NextResponse.json(
      { error: "Could not add transaction." },
      { status: 500 }
    );
  }
}
