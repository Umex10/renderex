"use server";

import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";

const SESSION_COOKIE = "session";
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

/**
 * Returns true if there was no session cookie before this call.
 *
 * Exchanges a fresh Firebase ID token for a signed, HttpOnly session cookie.
 * The server only trusts this cookie, never a user id sent by the browser.
 */
export async function createSession(idToken: string) {
  const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn: FIVE_DAYS_MS });
  const cookieStore = await cookies();
  const isNew = !cookieStore.has(SESSION_COOKIE);
  cookieStore.set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: FIVE_DAYS_MS / 1000,
  });
  return isNew;
}

/** Removes the server session, e.g. on sign-out. */
export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
