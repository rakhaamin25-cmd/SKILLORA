import { NextResponse } from "next/server";
import { loginSchema, checkRateLimit } from "@/lib/validation/schemas";
import { readStore } from "@/lib/store/db";
import { cookieOptions, SESSION_COOKIE_NAME, signSessionToken, toSafeUser, verifyPassword } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/auth/rbac";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`login:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const store = readStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email);

    if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    if (user.status === "suspended") {
      return NextResponse.json({ error: "This account is suspended. Contact platform admin." }, { status: 403 });
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    const response = NextResponse.json({
      user: toSafeUser(user),
      redirectTo: ROLE_HOME[user.role],
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to process login request." }, { status: 500 });
  }
}
