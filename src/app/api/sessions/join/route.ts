import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { findRoom, updateRoom } from "@/lib/repositories/rooms";
import { joinSessionSchema } from "@/lib/validation/schemas";
import { generateId } from "@/lib/utils";

const TOKEN_COLORS = ["#7E6AE0", "#2FA884", "#E5A13B", "#DC5473", "#4B86E8", "#9A8CF5"];

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = joinSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid room code" },
        { status: 400 }
      );
    }

    const code = parsed.data.roomCode.toUpperCase();
    const snapshot = await findRoom(code);
    if (!snapshot) {
      return NextResponse.json({ error: `Room "${code}" not found. Check the code and try again.` }, { status: 404 });
    }
    const { room, revision } = snapshot;
    if (room.status === "completed" || room.status === "cancelled") {
      return NextResponse.json({ error: "This session has already ended." }, { status: 409 });
    }

    const existing = room.participants.find((p) => p.userId === session.userId);
    const now = new Date().toISOString();

    if (existing) {
      existing.isConnected = true;
      room.events.push({
        id: generateId("ev"),
        type: "system",
        actorId: session.userId,
        actorName: session.fullName,
        message: `${session.fullName} reconnected to the room.`,
        timestamp: now,
      });
    } else {
      if (room.participants.length >= room.maxParticipants) {
        return NextResponse.json({ error: "This room is already full." }, { status: 409 });
      }
      const nextTeam = room.teams[room.participants.length % Math.max(1, room.teams.length)];
      room.participants.push({
        userId: session.userId,
        fullName: session.fullName,
        role: session.role,
        assignedRole: parsed.data.assignedRole || "Team Member",
        teamId: nextTeam?.id,
        isReady: false,
        isConnected: true,
        score: 0,
        contributions: 0,
        position: 0,
        tokenColor: TOKEN_COLORS[room.participants.length % TOKEN_COLORS.length],
        joinedAt: now,
      });
      room.events.push({
        id: generateId("ev"),
        type: "system",
        actorId: session.userId,
        actorName: session.fullName,
        message: `${session.fullName} joined the lobby.`,
        timestamp: now,
      });
    }

    room.updatedAt = now;
    if (!(await updateRoom(room, revision))) {
      return NextResponse.json({ error: "Room changed. Please try joining again." }, { status: 409 });
    }
    return NextResponse.json({ session: room });
  } catch {
    return NextResponse.json({ error: "Failed to join room." }, { status: 500 });
  }
}
