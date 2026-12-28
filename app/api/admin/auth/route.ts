import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
  getAdminPassword,
  isAdminAuthenticated,
  isUsingDefaultAdminPassword,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    ok: true,
    authenticated,
    usingDefaultPassword: isUsingDefaultAdminPassword(),
  });
}

export async function POST(req: Request) {
  let body: { password?: string };
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const password = (body.password || "").trim();
  if (!password || password !== getAdminPassword()) {
    return NextResponse.json(
      { ok: false, error: "Incorrect admin password." },
      { status: 401 },
    );
  }

  const token = createAdminSessionToken();
  const res = NextResponse.json({
    ok: true,
    authenticated: true,
    usingDefaultPassword: isUsingDefaultAdminPassword(),
  });

  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });

  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
