import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { ASSESSMENTS } from "@/lib/data/assessments";
import { getOrCreateSkillProfile } from "@/lib/store/db";
import { readLearningStore, saveLearningRecords, type LearningRecord } from "@/lib/repositories/learning";
import { generateId } from "@/lib/utils";
import type { AssessmentSubmission, SkillKey } from "@/lib/types";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const store = await readLearningStore(["assessment", "private_assessment"], session.userId);
  // STRICT PRIVACY: Users only see their own assessment submissions, including private wellbeing check-ins.
  const results = store.assessmentResults.filter((r) => r.userId === session.userId);
  return NextResponse.json({ assessments: ASSESSMENTS, results });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const assessment = ASSESSMENTS.find((a) => a.slug === body.assessmentSlug);
    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    const answers = (body.answers || {}) as Record<string, string | number>;
    const dimensionScores: Record<string, number> = {};
    let numericScores: number[] = [];
    let reflectionParts: string[] = [];
    let moodLevel: string | undefined;
    let stressLevel: number | undefined;

    for (const q of assessment.questions) {
      const val = answers[q.id];
      if (q.type === "choice" && q.options) {
        const picked = q.options.find((o) => o.value === val);
        const score = picked?.score ?? 50;
        dimensionScores[q.dimension] = score;
        numericScores.push(score);
      } else if (q.type === "likert") {
        const n = Math.max(1, Math.min(5, Number(val) || 3));
        const pct = Math.round(n * 20);
        dimensionScores[q.dimension] = pct;
        if (assessment.category === "wellbeing") {
          stressLevel = 11 - n * 2;
        } else {
          numericScores.push(pct);
        }
      } else if (q.type === "mood") {
        moodLevel = String(val || "steady");
      } else if (q.type === "reflection") {
        if (typeof val === "string" && val.trim()) {
          reflectionParts.push(`${q.dimension}: ${val.trim()}`);
        }
      }
    }

    const overallScore =
      numericScores.length > 0
        ? Math.round(numericScores.reduce((a, b) => a + b, 0) / numericScores.length)
        : undefined;

    let summary = "Saved securely to your personal profile.";
    if (assessment.category === "cognitive") {
      summary = `You demonstrated ${overallScore ?? 0}% practice accuracy across logical, numerical, verbal, and pattern checks (non-clinical learning snapshot).`;
    } else if (assessment.category === "soft_skills") {
      const lowest = Object.entries(dimensionScores).sort((a, b) => a[1] - b[1])[0];
      summary = `Overall readiness confidence: ${overallScore ?? 0}/100. Recommended growth focus: ${lowest?.[0] ?? "Communication"}.`;
    } else if (assessment.category === "wellbeing") {
      summary = "Private check-in saved ONLY to your personal account. Never shared with facilitators or institutions.";
    }

    const submission: AssessmentSubmission = {
      id: generateId("asr"),
      userId: session.userId,
      assessmentId: assessment.id,
      assessmentSlug: assessment.slug,
      category: assessment.category,
      isPrivate: assessment.isPrivate,
      overallScore,
      dimensionScores,
      reflectionText: reflectionParts.join("\n\n") || undefined,
      moodLevel,
      stressLevel,
      summary,
      submittedAt: new Date().toISOString(),
    };

    const store = await readLearningStore(["profile", "progress"], session.userId);
    store.assessmentResults.unshift(submission);

    // Update skill profile gently from Soft Skills Inventory
    if (assessment.category === "soft_skills") {
      const profile = getOrCreateSkillProfile(store, session.userId);
      const map: Record<string, SkillKey> = {
        Communication: "communication",
        Collaboration: "collaboration",
        Leadership: "leadership",
        "Critical Thinking": "critical_thinking",
        "Problem Solving": "problem_solving",
        Adaptability: "adaptability",
      };
      Object.entries(dimensionScores).forEach(([dim, sc]) => {
        const key = map[dim];
        if (key) profile.skills[key] = Math.round(profile.skills[key] * 0.6 + sc * 0.4);
      });
    }
    const user = store.users.find((u) => u.id === session.userId);
    if (user && assessment.category !== "wellbeing") {
      user.xp += 80;
    }

    const records: LearningRecord[] = [{
      kind: assessment.isPrivate ? "private_assessment" : "assessment",
      id: submission.id, ownerId: session.userId, value: submission,
    }];
    if (assessment.category === "soft_skills") {
      const profile = getOrCreateSkillProfile(store, session.userId);
      records.push({ kind: "profile", id: session.userId, ownerId: session.userId, value: profile });
    }
    if (user && assessment.category !== "wellbeing") {
      records.push({ kind: "progress", id: session.userId, ownerId: session.userId,
        value: { xp: user.xp, streakDays: user.streakDays } });
    }
    await saveLearningRecords(store, records);
    return NextResponse.json({ result: submission }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save assessment" }, { status: 500 });
  }
}
