import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { readLearningStore } from "@/lib/repositories/learning";
import { escapeCsvCell } from "@/lib/utils";
import { listRooms } from "@/lib/repositories/rooms";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role === "student") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "evaluations";
  const store = await readLearningStore(["evaluation"]);

  let rows: string[] = [];
  if (type === "sessions") {
    rows.push(["Room Code", "Title", "Game", "Mode", "Status", "Participants", "Created At"].join(","));
    for (const s of await listRooms()) {
      rows.push(
        [
          escapeCsvCell(s.roomCode),
          escapeCsvCell(s.title),
          escapeCsvCell(s.gameTitle),
          escapeCsvCell(s.mode),
          escapeCsvCell(s.status),
          escapeCsvCell(s.participants.length),
          escapeCsvCell(s.createdAt),
        ].join(",")
      );
    }
  } else {
    rows.push(["Participant", "Game", "Type", "Overall Score", "XP Earned", "Evaluator", "Facilitator Approved", "Completed At"].join(","));
    for (const e of store.evaluations) {
      rows.push(
        [
          escapeCsvCell(e.userName),
          escapeCsvCell(e.gameTitle),
          escapeCsvCell(e.gameplayType),
          escapeCsvCell(e.overallScore),
          escapeCsvCell(e.xpEarned),
          escapeCsvCell(e.evaluatorType),
          escapeCsvCell(e.approvedByFacilitator ? "Yes" : "Pending"),
          escapeCsvCell(e.completedAt),
        ].join(",")
      );
    }
  }

  return new NextResponse(rows.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="skillora-${type}-report.csv"`,
    },
  });
}
