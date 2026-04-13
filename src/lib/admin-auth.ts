import { createHash } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "guardian_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12;

export function getAdminPassword() {
  return (
    process.env.ADMIN_PASSWORD ??
    process.env.ADMIN_DEMO_TOKEN ??
    "ADMIN DEMO"
  );
}

function getAdminSessionValue() {
  return createHash("sha256").update(getAdminPassword()).digest("hex");
}

export function isAdminPasswordCorrect(password: string) {
  return password === getAdminPassword();
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_SESSION_COOKIE)?.value === getAdminSessionValue();
}

export function requestHasAdminAccess(request: NextRequest) {
  const cookieValue = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const headerToken = request.headers.get("x-admin-token");
  const expectedToken = getAdminPassword();

  return cookieValue === getAdminSessionValue() || headerToken === expectedToken;
}

export function applyAdminSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: getAdminSessionValue(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });

  return response;
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
