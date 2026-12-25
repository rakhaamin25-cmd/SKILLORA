import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { readLearningStore, saveLearningRecords } from "@/lib/repositories/learning";
import { generateId } from "@/lib/utils";
import type { InstitutionProgram } from "@/lib/types";

const programSchema = z.object({
  name: z.string().trim().min(3).max(100),
  department: z.string().trim().min(2).max(100),
  cohort: z.string().trim().min(1).max(60),
  status: z.enum(["planned", "active", "completed"]),
});

export async function POST(request: Request) {
  return saveProgram(request, false);
}

export async function PATCH(request: Request) {
  return saveProgram(request, true);
}

async function saveProgram(request: Request, editing: boolean) {
  const session = await getServerSession();
  if (!session || session.role !== "institution") {
    return NextResponse.json({ error: "Institution account required" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const parsed = programSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid program" }, { status: 400 });
  }
  const store = await readLearningStore(["program"]);
  const account = store.users.find((user) => user.id === session.userId);
  const institution = store.institutions.find((item) => item.id === account?.institutionId);
  if (!institution) return NextResponse.json({ error: "Institution not found" }, { status: 404 });
  const existing = editing ? institution.programs.find((item) => item.id === body.id) : undefined;
  if (editing && !existing) return NextResponse.json({ error: "Program not found" }, { status: 404 });
  const program: InstitutionProgram = existing
    ? { ...existing, ...parsed.data }
    : { id: generateId("program"), ...parsed.data, enrolledCount: 0, completionRate: 0, averageSkillScore: 0 };
  if (existing) institution.programs = institution.programs.map((item) => item.id === existing.id ? program : item);
  else institution.programs.push(program);
  await saveLearningRecords(store, [{ kind: "program", id: program.id, ownerId: institution.id, value: program }]);
  return NextResponse.json({ program }, { status: editing ? 200 : 201 });
}
