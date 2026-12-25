import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { findRoom } from "@/lib/repositories/rooms";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";
import { applyEvaluationToSkillProfile } from "@/lib/store/db";
import { evaluateQuiz } from "@/lib/evaluation/engine";
import type { AchievementBadge } from "@/lib/types";

const schema = z.object({
  slug: z.string().min(1),
  answers: z.record(z.union([z.number().int().min(-1).max(3), z.array(z.number().int().min(0).max(3)).max(4)])).optional(),
  timings: z.record(z.number().min(0).max(300)).optional(),
  reasoningSamples: z.array(z.string().max(1000)).max(10).optional(),
  roomId: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
  const { slug, roomId } = parsed.data;
  const game = (await readGameCatalog()).find((item) => item.slug === slug && item.gameplayType === "quiz");
  if (!game?.quizQuestions?.length) return NextResponse.json({ error: "Quiz tidak ditemukan." }, { status: 404 });
  let answers = parsed.data.answers ?? {};
  if (roomId) {
    const snapshot = await findRoom(roomId);
    if (!snapshot || snapshot.room.gameSlug !== slug || snapshot.room.status !== "completed" ||
      !snapshot.room.participants.some((p) => p.userId === session.userId)) {
      return NextResponse.json({ error: "Hasil sesi belum tersedia." }, { status: 400 });
    }
    answers = snapshot.room.quizAnswers?.[session.userId] ?? {};
  }
  const store = await readLearningStore(["evaluation", "profile", "progress", "achievement"], session.userId);
  const id = roomId ? `quiz_${roomId}_${session.userId}` : undefined;
  const previous = id && store.evaluations.find((item) => item.id === id);
  if (previous) return NextResponse.json({ evaluation: previous });
  const evaluation = evaluateQuiz({
    userId: session.userId,
    userName: session.fullName,
    game,
    answers,
    timings: parsed.data.timings,
    reasoningSamples: parsed.data.reasoningSamples,
    id,
    sessionId: roomId,
  });
  applyEvaluationToSkillProfile(store, session.userId, evaluation);
  const profile = store.skillProfiles.find((item) => item.userId === session.userId)!;
  const user = store.users.find((item) => item.id === session.userId);
  if (user) user.xp += evaluation.xpEarned;
  store.evaluations.unshift(evaluation);
  const badge: AchievementBadge | null = evaluation.overallScore >= 80 ? {
    id: "quiz_master", title: "Bintang Quiz Battle", description: "Mencapai akurasi minimal 80% dalam Quiz Battle.",
    icon: "Trophy", category: "mastery", xpBonus: 0, unlocked: true,
    unlockedAt: new Date().toISOString(), progress: 100,
  } : null;
  if (badge) {
    store.achievements[session.userId] ??= [];
    if (!store.achievements[session.userId].some((item) => item.id === badge.id)) store.achievements[session.userId].unshift(badge);
  }
  await saveLearningRecords(store, [
    { kind: "evaluation", id: evaluation.id, ownerId: session.userId, value: evaluation },
    { kind: "profile", id: session.userId, ownerId: session.userId, value: profile },
    ...(badge ? [{ kind: "achievement" as const, id: `${session.userId}_${badge.id}`, ownerId: session.userId, value: badge }] : []),
    ...(user ? [{ kind: "progress" as const, id: session.userId, ownerId: session.userId,
      value: { xp: user.xp, streakDays: user.streakDays } }] : []),
  ]);
  return NextResponse.json({ evaluation, badge });
}
