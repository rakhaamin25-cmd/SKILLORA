import { NextResponse } from "next/server";
import { registerSchema, checkRateLimit } from "@/lib/validation/schemas";
import { logAudit, readStore, writeStore } from "@/lib/store/db";
import { cookieOptions, hashPassword, SESSION_COOKIE_NAME, signSessionToken, toSafeUser } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/auth/rbac";
import { generateId } from "@/lib/utils";
import type { UserAccount } from "@/lib/types";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`reg:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details" },
        { status: 400 }
      );
    }

    const store = readStore();
    const email = parsed.data.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const matchedInstitution = parsed.data.institutionCode
      ? store.institutions.find((i) => i.code.toLowerCase() === parsed.data.institutionCode!.trim().toLowerCase())
      : store.institutions[0];

    const now = new Date().toISOString();
    const newUser: UserAccount = {
      id: generateId("usr"),
      email,
      passwordHash: hashPassword(parsed.data.password),
      fullName: parsed.data.fullName.trim(),
      role: parsed.data.role,
      institutionId: matchedInstitution?.id,
      institutionName: matchedInstitution?.name ?? "Independent Learner",
      title:
        parsed.data.role === "student"
          ? "SKILLORA Learner"
          : parsed.data.role === "facilitator"
          ? "Simulation Facilitator"
          : "Institution Coordinator",
      bio: "",
      xp: 100,
      streakDays: 1,
      favoriteGameSlugs: [],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: now,
      updatedAt: now,
    };

    store.users.push(newUser);
    store.notifications.unshift({
      id: generateId("notif"),
      userId: newUser.id,
      title: "Welcome to SKILLORA!",
      message: "You earned 100 starter XP. Launch your first real-life simulation in the Game Center.",
      type: "success",
      read: false,
      href: "/games",
      createdAt: now,
    });
    logAudit(store, {
      actorId: newUser.id,
      actorName: newUser.fullName,
      actorRole: newUser.role,
      action: "USER_REGISTERED",
      targetType: "user",
      targetId: newUser.id,
      details: `Registered new ${newUser.role} account (${newUser.email})`,
    });
    writeStore(store);

    const token = signSessionToken({
      userId: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
    });

    const response = NextResponse.json({
      user: toSafeUser(newUser),
      redirectTo: ROLE_HOME[newUser.role],
    }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
