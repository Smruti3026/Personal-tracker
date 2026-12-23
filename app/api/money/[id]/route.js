import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

// PATCH /api/money/[id] - edit a transaction
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const txId = Number(id);
    if (!Number.isInteger(txId) || txId <= 0) {
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });
    }

    const body = await request.json();
    const existing = await sql`
      select title, amount, type, category, tx_date, notes
      from transactions where id = ${txId}
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    const c = existing[0];

    const title =
      typeof body.title === "string" ? body.title.trim() || c.title : c.title;
    const amount =
      body.amount !== undefined && Number.isFinite(Number(body.amount)) && Number(body.amount) > 0
        ? Number(body.amount)
        : Number(c.amount);
    const type =
      body.type === "income" || body.type === "expense" ? body.type : c.type;
    const category =
      body.category !== undefined ? body.category?.trim() || null : c.category;
    const txDate =
      body.tx_date !== undefined ? body.tx_date || c.tx_date : c.tx_date;
    const notes =
      body.notes !== undefined ? body.notes?.trim() || null : c.notes;

    const rows = await sql`
      update transactions
      set title = ${title},
          amount = ${amount},
          type = ${type},
          category = ${category},
          tx_date = ${txDate},
          notes = ${notes}
      where id = ${txId}
      returning id, title, amount, type, category, tx_date, notes, created_at
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/money/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not update transaction." },
      { status: 500 }
    );
  }
}

// DELETE /api/money/[id] - delete a transaction
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const txId = Number(id);
    if (!Number.isInteger(txId) || txId <= 0) {
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });
    }
    const rows = await sql`
      delete from transactions where id = ${txId} returning id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: txId });
  } catch (error) {
    console.error("DELETE /api/money/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete transaction." },
      { status: 500 }
    );
  }
}
