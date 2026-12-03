import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_NAME, getToken, verifyPassword } from "@/lib/admin";
import { LOGIN_LOCKED_MESSAGE, limitLogin } from "@/lib/login-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const result = limitLogin(
    req.headers,
    typeof body.password === "string" && body.password !== "",
    verifyPassword(body.password),
  );
  if (result === "locked") {
    return NextResponse.json(
      { ok: false, error: LOGIN_LOCKED_MESSAGE },
      { status: 429 },
    );
  }
  if (result !== "ok") {
    return NextResponse.json(
      { ok: false, error: "비밀번호가 올바르지 않습니다." },
      { status: 401 },
    );
  }
  const c = await cookies();
  c.set(COOKIE_NAME, getToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8시간
  });
  return NextResponse.json({ ok: true });
}
