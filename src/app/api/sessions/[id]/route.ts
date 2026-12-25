import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { readStore } from "@/lib/store/db";
import { findRoom, updateRoom } from "@/lib/repositories/rooms";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { quizWindow } from "@/lib/quiz/engine";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const store = readStore();
  const snapshot = await findRoom(id);
  if (!snapshot) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const { room } = snapshot;
  const game = (await readGameCatalog(store)).find((g) => g.slug === room.gameSlug);
  if (room.status === "active" && room.startedAt && game?.gameplayType === "quiz" &&
    quizWindow(game.quizQuestions ?? [], room.startedAt).finished) {
    room.status = "completed";
    room.endedAt = new Date().toISOString();
    room.updatedAt = room.endedAt;
    if (!(await updateRoom(room, snapshot.revision))) {
      const latest = await findRoom(id);
      if (latest) return NextResponse.json({ session: latest.room, game });
    }
  }
  return NextResponse.json({ session: room, game: game ?? null });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await request.json();
  const snapshot = await findRoom(id);
  if (!snapshot) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const { room, revision } = snapshot;
  const isHostOrStaff =
    room.hostId === session.userId ||
    session.role === "facilitator" ||
    session.role === "super_admin";
  if (!isHostOrStaff) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (body.status && ["waiting", "active", "paused", "completed", "cancelled"].includes(body.status)) {
    room.status = body.status;
    if (body.status === "active" && !room.startedAt) {
      room.startedAt = new Date().toISOString();
      room.endsAt = new Date(Date.now() + room.durationMinutes * 60 * 1000).toISOString();
    }
    if (body.status === "completed") {
      room.endedAt = new Date().toISOString();
    }
  }
  room.updatedAt = new Date().toISOString();
  if (!(await updateRoom(room, revision))) {
    return NextResponse.json({ error: "Room changed. Refresh and try again." }, { status: 409 });
  }
  return NextResponse.json({ session: room });
}
