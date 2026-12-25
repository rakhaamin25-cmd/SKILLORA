import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import {
  applyEvaluationToSkillProfile,
  logAudit,
} from "@/lib/store/db";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { evaluateSimulationAttempt } from "@/lib/evaluation/engine";
import { generateEvaluationFeedback } from "@/lib/ai/service";
import { generateId } from "@/lib/utils";
import type { EvaluationDimension } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const gameSlug = String(body.gameSlug || "");
    const store = await readLearningStore(["profile", "progress"], session.userId);
    const game = (await readGameCatalog(store)).find((g) => g.slug === gameSlug);
    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    const rawSignals = (body.rawDimensionSignals || {}) as Partial<Record<EvaluationDimension, number[]>>;
    const reasoningSamples = Array.isArray(body.reasoningSamples)
      ? body.reasoningSamples.map((r: unknown) => String(r)).filter(Boolean)
      : [];
    const resourceScore = typeof body.resourceScore === "number" ? body.resourceScore : undefined;

    const evaluation = evaluateSimulationAttempt({
      userId: session.userId,
      userName: session.fullName,
      game,
      sessionId: typeof body.sessionId === "string" ? body.sessionId : undefined,
      rawDimensionSignals: rawSignals,
      reasoningSamples,
      resourceScore,
    });

    const aiDraft = await generateEvaluationFeedback({
      userName: session.fullName,
      gameTitle: game.title,
      overallScore: evaluation.overallScore,
      reasoningSamples,
    });
    evaluation.aiSummary = aiDraft.summary;
    evaluation.evaluatorType = aiDraft.providerUsed === "fallback" ? "rule_based" : "ai_assisted";

    store.evaluations.unshift(evaluation);

    const user = store.users.find((u) => u.id === session.userId);
    if (user) {
      user.xp += evaluation.xpEarned;
      user.updatedAt = new Date().toISOString();
    }

    applyEvaluationToSkillProfile(store, session.userId, evaluation);

    store.notifications.unshift({
      id: generateId("notif"),
      userId: session.userId,
      title: `Completed ${game.title}!`,
      message: `Scored ${evaluation.overallScore}/100 and earned +${evaluation.xpEarned} XP.`,
      type: "success",
      read: false,
      href: "/history",
      createdAt: new Date().toISOString(),
    });

    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: "SIMULATION_EVALUATED",
      targetType: "evaluation",
      targetId: evaluation.id,
      details: `${session.fullName} completed ${game.title} (${evaluation.overallScore}/100, +${evaluation.xpEarned} XP)`,
    });

    await saveLearningRecords(store, [
      { kind: "evaluation", id: evaluation.id, ownerId: session.userId, value: evaluation },
      { kind: "profile", id: session.userId, ownerId: session.userId,
        value: store.skillProfiles.find((profile) => profile.userId === session.userId) },
      { kind: "notification", id: store.notifications[0].id, ownerId: session.userId, value: store.notifications[0] },
      ...(user ? [{ kind: "progress" as const, id: session.userId, ownerId: session.userId,
        value: { xp: user.xp, streakDays: user.streakDays } }] : []),
    ]);

    return NextResponse.json({
      evaluation,
      xpTotal: user?.xp ?? evaluation.xpEarned,
      providerUsed: aiDraft.providerUsed,
    });
  } catch {
    return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
  }
}
