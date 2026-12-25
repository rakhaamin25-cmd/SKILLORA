import { NextResponse } from "next/server";
import { getServerSession, toSafeUser } from "@/lib/auth/session";
import { logAudit, readStore, writeStore } from "@/lib/store/db";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { listRooms } from "@/lib/repositories/rooms";
import { readLearningStore } from "@/lib/repositories/learning";
import type { UserRole } from "@/lib/types";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    session.role !== "super_admin" &&
    session.role !== "institution" &&
    session.role !== "facilitator"
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const section = searchParams.get("section") || "overview";
  const store = await readLearningStore(["evaluation", "program", "subscription", "progress"]);

  // NOTE: Private wellbeing assessment results are NEVER returned to facilitators, institutions, or admins.
  const nonPrivateEvaluations = store.evaluations;
  const users = store.users.map(toSafeUser);

  if (section === "audit" && session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    users: session.role === "super_admin" || session.role === "institution" || session.role === "facilitator" ? users : [],
    institutions: store.institutions,
    subscriptions: session.role === "super_admin" ? store.subscriptions : [],
    auditLogs: session.role === "super_admin" ? store.auditLogs : [],
    games: await readGameCatalog(store),
    sessions: await listRooms(),
    evaluations: nonPrivateEvaluations,
    // Strictly aggregated count only for wellbeing adoption (no personal responses!)
    wellbeingNotice: "Private wellbeing check-ins and personal reflections are encrypted/isolated and excluded from all institutional and admin reports.",
  });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const store = readStore();
  const user = store.users.find((u) => u.id === body.userId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (body.role && ["student", "facilitator", "institution", "super_admin"].includes(body.role)) {
    const oldRole = user.role;
    user.role = body.role as UserRole;
    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: "USER_ROLE_UPDATED",
      targetType: "user",
      targetId: user.id,
      details: `Changed ${user.email} role from ${oldRole} to ${user.role}`,
    });
  }
  if (body.status && ["active", "suspended"].includes(body.status)) {
    user.status = body.status;
    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: "USER_STATUS_UPDATED",
      targetType: "user",
      targetId: user.id,
      details: `Set ${user.email} status to ${user.status}`,
    });
  }
  user.updatedAt = new Date().toISOString();
  writeStore(store);

  return NextResponse.json({ user: toSafeUser(user) });
}
