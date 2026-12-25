import { NextResponse } from "next/server";
import { getHybridSession } from "@/lib/store/hybrid-sessions";
import { escapeCsvCell } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code") || "SKL-402";
  const session = getHybridSession(code);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const lines: string[] = [
    ["Kelompok", "Kode Kartu", "Skill", "Scan QR", "Submit", "Durasi (dtk)", "Anomali", "Akar Masalah", "Solusi", "Estimasi Budget", "Comm (1-5)", "Collab (1-5)", "Lead (1-5)", "ProbSolve (1-5)", "Crea (1-5)", "Bonus Adaptasi", "Feedback"].join(","),
  ];

  for (const s of session.submissions) {
    lines.push(
      [
        escapeCsvCell(s.teamName),
        escapeCsvCell(s.cardCode),
        escapeCsvCell(s.skill),
        escapeCsvCell(s.scannedAt),
        escapeCsvCell(s.submittedAt),
        escapeCsvCell(s.durationSeconds),
        escapeCsvCell(s.isAnomaly ? "YA (<60 dtk)" : "AMAN"),
        escapeCsvCell(s.answer.rootCause),
        escapeCsvCell(s.answer.solution),
        escapeCsvCell(s.answer.estimatedBudget),
        escapeCsvCell(s.grading?.scores.communication ?? ""),
        escapeCsvCell(s.grading?.scores.collaboration ?? ""),
        escapeCsvCell(s.grading?.scores.leadership ?? ""),
        escapeCsvCell(s.grading?.scores.problem_solving ?? ""),
        escapeCsvCell(s.grading?.scores.creativity ?? ""),
        escapeCsvCell(s.grading?.adaptationBonus ?? ""),
        escapeCsvCell(s.grading?.feedback ?? ""),
      ].join(",")
    );
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="skillora-hybrid-${session.sessionCode}.csv"`,
    },
  });
}
