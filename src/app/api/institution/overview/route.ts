import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { readLearningStore } from "@/lib/repositories/learning";
import { listRooms } from "@/lib/repositories/rooms";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "institution") {
    return NextResponse.json({ error: "Institution account required" }, { status: 403 });
  }
  const store = await readLearningStore(["evaluation", "program"]);
  const account = store.users.find((user) => user.id === session.userId);
  const institution = store.institutions.find((item) => item.id === account?.institutionId);
  if (!institution) return NextResponse.json({ institution: null });
  const members = store.users.filter((user) => user.institutionId === institution.id);
  const memberIds = new Set(members.map((member) => member.id));
  const evaluations = store.evaluations.filter((item) => memberIds.has(item.userId));
  const sessions = (await listRooms()).filter((item) => memberIds.has(item.hostId));
  const dimensions = new Map<string, { total: number; count: number }>();
  for (const evaluation of evaluations) {
    for (const dimension of evaluation.dimensions) {
      const current = dimensions.get(dimension.dimension) ?? { total: 0, count: 0 };
      current.total += dimension.score;
      current.count += 1;
      dimensions.set(dimension.dimension, current);
    }
  }
  return NextResponse.json({
    institution,
    students: members.filter((member) => member.role === "student").length,
    facilitators: members.filter((member) => member.role === "facilitator").length,
    members: members.filter((member) => member.role === "student" || member.role === "facilitator")
      .map(({ id, fullName, role }) => ({ id, fullName, role })),
    evaluations: evaluations.length,
    sessions: sessions.length,
    averageScore: evaluations.length
      ? Math.round(evaluations.reduce((sum, item) => sum + item.overallScore, 0) / evaluations.length)
      : null,
    skills: Array.from(dimensions, ([name, value]) => ({
      name,
      score: Math.round(value.total / value.count),
    })),
  });
}
