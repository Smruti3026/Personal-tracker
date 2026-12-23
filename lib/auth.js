import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "diary_session";
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

// Convert JWT_SECRET string into a Uint8Array key for jose
function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET environment variable must be set (at least 16 chars).");
  }
  return new TextEncoder().encode(secret);
}

// Create a signed 30-day JWT token
export async function createSessionToken() {
  return await new SignJWT({ role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

// Verify a JWT token; returns true if valid, false otherwise
export async function verifySessionToken(token) {
  if (!token) return false;
  try {
    await jwtVerify(token, getSecretKey());
    return true;
  } catch {
    return false;
  }
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: THIRTY_DAYS_SECONDS,
};
