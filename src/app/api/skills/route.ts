import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getOrCreateSkillProfile } from "@/lib/store/db";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";
import { createGoalSchema } from "@/lib/validation/schemas";
import { generateId } from "@/lib/utils";
import type { SkillKey } from "@/lib/types";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const store = await readLearningStore(["profile", "goal", "notification", "progress", "achievement"], session.userId);
  const profile = getOrCreateSkillProfile(store, session.userId);
  const goals = store.goals.filter((g) => g.userId === session.userId);
  const achievements = store.achievements[session.userId] ?? store.achievements.usr_student ?? [];
  const notifications = store.notifications.filter((n) => n.userId === session.userId);

  const user = store.users.find((item) => item.id === session.userId);
  return NextResponse.json({ profile, goals, achievements, notifications,
    progress: user ? { xp: user.xp, streakDays: user.streakDays } : null });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = createGoalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid goal" }, { status: 400 });
    }
    const store = await readLearningStore(["profile", "goal"], session.userId);
    const profile = getOrCreateSkillProfile(store, session.userId);
    const skillKey = parsed.data.targetSkill as SkillKey;
    const newGoal = {
      id: generateId("goal"),
      userId: session.userId,
      title: parsed.data.title.trim(),
      targetSkill: skillKey,
      recommendedGameSlug: parsed.data.recommendedGameSlug,
      targetScore: parsed.data.targetScore,
      currentScore: profile.skills[skillKey] ?? 65,
      dueDate: parsed.data.dueDate,
      status: "in_progress" as const,
      notes: parsed.data.notes,
      createdAt: new Date().toISOString(),
    };
    store.goals.unshift(newGoal);
    await saveLearningRecords(store, [{ kind: "goal", id: newGoal.id, ownerId: session.userId, value: newGoal }]);
    return NextResponse.json({ goal: newGoal }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const store = await readLearningStore(["goal"], session.userId);
  const goal = store.goals.find((g) => g.id === body.id && g.userId === session.userId);
  if (!goal) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

  if (body.status === "completed" || body.status === "in_progress") {
    goal.status = body.status;
  }
  await saveLearningRecords(store, [{ kind: "goal", id: goal.id, ownerId: session.userId, value: goal }]);
  return NextResponse.json({ goal });
}
