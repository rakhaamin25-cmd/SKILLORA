import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { logAudit, readStore, writeStore } from "@/lib/store/db";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { createRoom, listRooms } from "@/lib/repositories/rooms";
import { createSessionSchema } from "@/lib/validation/schemas";
import { generateId, generateRoomCode } from "@/lib/utils";
import type { GameSession, SessionTeam } from "@/lib/types";

const TOKEN_COLORS = ["#7E6AE0", "#2FA884", "#E5A13B", "#DC5473", "#4B86E8", "#9A8CF5"];

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") || "all";

  let sessions = await listRooms();

  if (scope === "mine" && session.role === "student") {
    sessions = sessions.filter(
      (s) => s.hostId === session.userId || s.participants.some((p) => p.userId === session.userId)
    );
  }

  return NextResponse.json({
    sessions: [...sessions].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    ),
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid session data" },
        { status: 400 }
      );
    }

    const store = readStore();
    const game = (await readGameCatalog(store)).find((g) => g.slug === parsed.data.gameSlug);
    if (!game) {
      return NextResponse.json({ error: "Selected game not found" }, { status: 404 });
    }

    const now = new Date().toISOString();
    let roomCode = generateRoomCode(6);
    const existingRooms = await listRooms();
    while (existingRooms.some((s) => s.roomCode === roomCode)) {
      roomCode = generateRoomCode(6);
    }

    const teamCount = parsed.data.teamCount ?? (parsed.data.mode === "multiplayer" ? 2 : 0);
    const teamNames = ["Team Nova", "Team Horizon", "Team Zenith", "Team Atlas", "Team Pulse", "Team Catalyst"];
    const teams: SessionTeam[] = Array.from({ length: teamCount }).map((_, idx) => ({
      id: generateId("team"),
      name: teamNames[idx] ?? `Team ${idx + 1}`,
      color: TOKEN_COLORS[idx % TOKEN_COLORS.length],
      score: 0,
      stageIndex: 0,
      submissionStatus: "pending",
    }));

    const newSession: GameSession = {
      id: generateId("sess"),
      roomCode,
      gameId: game.id,
      gameSlug: game.slug,
      gameTitle: game.title,
      gameplayType: game.gameplayType,
      hostId: session.userId,
      hostName: session.fullName,
      title: parsed.data.title.trim(),
      mode: parsed.data.mode,
      status: "waiting",
      maxParticipants: parsed.data.maxParticipants,
      durationMinutes: parsed.data.durationMinutes,
      currentTurnUserId: session.userId,
      activeCard: null,
      quizAnswers: game.gameplayType === "quiz" ? {} : undefined,
      lastDiceRoll: null,
      currentStageId: game.scenario?.stages[0]?.id ?? null,
      sharedResources: game.scenario ? { ...game.scenario.initialResources } : undefined,
      participants: [
        {
          userId: session.userId,
          fullName: session.fullName,
          role: session.role,
          assignedRole: game.gameplayType === "board_game" ? "Pathfinder" : "Team Lead",
          teamId: teams[0]?.id,
          isReady: true,
          isConnected: true,
          score: 0,
          contributions: 0,
          position: 0,
          tokenColor: TOKEN_COLORS[0],
          joinedAt: now,
        },
      ],
      teams,
      events: [
        {
          id: generateId("ev"),
          type: "system",
          actorId: session.userId,
          actorName: session.fullName,
          message: `Created ${parsed.data.mode} room ${roomCode} for ${game.title}.`,
          timestamp: now,
        },
      ],
      observationNotes: [],
      createdAt: now,
      updatedAt: now,
    };

    if (!(await createRoom(newSession))) {
      return NextResponse.json({ error: "Room code collision. Please try again." }, { status: 409 });
    }
    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: "SESSION_CREATED",
      targetType: "session",
      targetId: newSession.roomCode,
      details: `Created session "${newSession.title}" (${game.title})`,
    });
    writeStore(store);

    return NextResponse.json({ session: newSession }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create session." }, { status: 500 });
  }
}
