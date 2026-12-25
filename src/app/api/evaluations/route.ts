import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { logAudit } from "@/lib/store/db";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";
import { evaluationReviewSchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") || "mine";
  const all = scope === "all" && (session.role === "facilitator" || session.role === "super_admin");
  const store = await readLearningStore(["evaluation"], all ? undefined : session.userId);

  let list = store.evaluations;
  if (scope === "all" && (session.role === "facilitator" || session.role === "super_admin")) {
    list = store.evaluations;
  } else {
    list = store.evaluations.filter((e) => e.userId === session.userId);
  }

  return NextResponse.json({ evaluations: list });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "facilitator" && session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = evaluationReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid review" }, { status: 400 });
    }
    const store = await readLearningStore(["evaluation"]);
    const evalRec = store.evaluations.find((e) => e.id === parsed.data.evaluationId);
    if (!evalRec) return NextResponse.json({ error: "Evaluation not found" }, { status: 404 });

    evalRec.facilitatorFeedback = parsed.data.facilitatorFeedback;
    evalRec.approvedByFacilitator = parsed.data.approvedByFacilitator;
    evalRec.evaluatorType = "facilitator_reviewed";
    if (typeof parsed.data.overallScore === "number") {
      evalRec.overallScore = Math.round(parsed.data.overallScore);
    }

    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: "EVALUATION_APPROVED",
      targetType: "evaluation",
      targetId: evalRec.id,
      details: `Reviewed ${evalRec.gameTitle} for ${evalRec.userName}`,
    });
    await saveLearningRecords(store, [{
      kind: "evaluation", id: evalRec.id, ownerId: evalRec.userId, value: evalRec,
    }]);

    return NextResponse.json({ evaluation: evalRec });
  } catch {
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}
