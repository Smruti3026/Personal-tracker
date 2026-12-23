import { NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth";

// POST /api/login - check APP_PASSWORD and set a 30-day signed cookie
export async function POST(request) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";
    const expected = process.env.APP_PASSWORD;

    if (!expected) {
      return NextResponse.json(
        { error: "APP_PASSWORD is not configured on the server." },
        { status: 500 }
      );
    }

    if (password !== expected) {
      return NextResponse.json(
        { error: "Wrong password. Please try again." },
        { status: 401 }
      );
    }

    const token = await createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error("POST /api/login failed:", error);
    return NextResponse.json(
      { error: "Something went wrong while logging in." },
      { status: 500 }
    );
  }
}
