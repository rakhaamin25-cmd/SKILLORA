import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { readStore } from "@/lib/store/db";
import { findRoom, updateRoom } from "@/lib/repositories/rooms";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { generateId } from "@/lib/utils";
import { isQuizCorrect, quizWindow, validQuizAnswer } from "@/lib/quiz/engine";
import type { QuizAnswer } from "@/lib/types";
import { PLAYER_AVATARS } from "@/lib/quiz/avatars";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getServerSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const action = String(body.action || "");
  const store = readStore();
  const snapshot = await findRoom(id);
  if (!snapshot) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const { room, revision } = snapshot;

  const game = (await readGameCatalog(store)).find((g) => g.slug === room.gameSlug);
  const participant = room.participants.find((p) => p.userId === auth.userId);
  const isStaff = auth.role === "facilitator" || auth.role === "super_admin" || room.hostId === auth.userId;
  const now = new Date().toISOString();

  switch (action) {
    case "toggle_ready": {
      if (participant) {
        participant.isReady = !participant.isReady;
        room.events.push({
          id: generateId("ev"),
          type: "system",
          actorId: auth.userId,
          actorName: auth.fullName,
          message: `${auth.fullName} is ${participant.isReady ? "ready" : "not ready"}.`,
          timestamp: now,
        });
      }
      break;
    }

    case "assign_role": {
      if (participant && typeof body.roleName === "string") {
        participant.assignedRole = body.roleName.trim().slice(0, 50);
        room.events.push({
          id: generateId("ev"),
          type: "system",
          actorId: auth.userId,
          actorName: auth.fullName,
          message: `${auth.fullName} selected role: ${participant.assignedRole}.`,
          timestamp: now,
        });
      }
      break;
    }

    case "select_avatar": {
      if (participant && room.status === "waiting" && PLAYER_AVATARS.some((emoji) => emoji === body.avatar)) {
        participant.avatarEmoji = body.avatar;
      }
      break;
    }

    case "assign_team": {
      const targetUserId = typeof body.userId === "string" ? body.userId : auth.userId;
      const targetPart = room.participants.find((p) => p.userId === targetUserId);
      if (targetPart && typeof body.teamId === "string" && room.teams.some((t) => t.id === body.teamId)) {
        targetPart.teamId = body.teamId;
        const team = room.teams.find((t) => t.id === body.teamId);
        room.events.push({
          id: generateId("ev"),
          type: "system",
          actorId: auth.userId,
          actorName: auth.fullName,
          message: `${targetPart.fullName} joined ${team?.name ?? "team"}.`,
          timestamp: now,
        });
      }
      break;
    }

    case "start_game": {
      if (!isStaff) return NextResponse.json({ error: "Only host or facilitator can start." }, { status: 403 });
      room.status = "active";
      room.startedAt = game?.gameplayType === "quiz" ? new Date(Date.now() + 3000).toISOString() : now;
      const duration = game?.gameplayType === "quiz"
        ? (game.quizQuestions ?? []).reduce((sum, question) => sum + question.seconds, 0)
        : room.durationMinutes * 60;
      room.endsAt = new Date(new Date(room.startedAt).getTime() + duration * 1000).toISOString();
      room.currentTurnUserId = room.participants[0]?.userId ?? auth.userId;
      room.events.push({
        id: generateId("ev"),
        type: "system",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Simulation launched! Timer set for ${room.durationMinutes} minutes.`,
        timestamp: now,
      });
      break;
    }

    case "end_game": {
      if (!isStaff) return NextResponse.json({ error: "Only host or facilitator can end." }, { status: 403 });
      room.status = "completed";
      room.endedAt = now;
      room.events.push({
        id: generateId("ev"),
        type: "system",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: "Simulation completed! Final standings locked.",
        timestamp: now,
      });
      break;
    }

    case "chat": {
      const message = String(body.message || "").trim().slice(0, 500);
      if (!message) return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
      if (participant) participant.contributions += 1;
      room.events.push({
        id: generateId("ev"),
        type: "chat",
        actorId: auth.userId,
        actorName: auth.fullName,
        message,
        timestamp: now,
      });
      break;
    }

    case "quiz_answer": {
      if (!participant || !game?.quizQuestions?.length || game.gameplayType !== "quiz" ||
        room.status !== "active" || !room.startedAt || Date.now() < new Date(room.startedAt).getTime()) {
        return NextResponse.json({ error: "Quiz belum aktif." }, { status: 400 });
      }
      const window = quizWindow(game.quizQuestions, room.startedAt);
      const question = game.quizQuestions[window.index];
      const option = (body.answer ?? body.optionIndex) as QuizAnswer;
      if (!question || question.id !== body.questionId || !validQuizAnswer(question, option)) {
        return NextResponse.json({ error: "Waktu soal telah berakhir. Coba soal berikutnya." }, { status: 409 });
      }
      room.quizAnswers ??= {};
      room.quizAnswers[auth.userId] ??= {};
      const answers = room.quizAnswers[auth.userId];
      if (question.id in answers) return NextResponse.json({ error: "Jawaban sudah dicatat." }, { status: 409 });
      answers[question.id] = option;
      participant.contributions += 1;
      if (isQuizCorrect(question, option)) {
        participant.score += 100;
        const team = room.teams.find((item) => item.id === participant.teamId);
        if (team) team.score += 100;
      }
      break;
    }

    case "team_submission": {
      const text = String(body.text || "").trim().slice(0, 1200);
      if (!text) return NextResponse.json({ error: "Submission cannot be empty" }, { status: 400 });
      if (participant) {
        participant.contributions += 1;
        participant.score += 18;
      }
      const team = room.teams.find((t) => t.id === (body.teamId || participant?.teamId));
      if (team) {
        team.submissionStatus = "submitted";
        team.latestSubmission = text;
        team.score += 18;
      }
      room.events.push({
        id: generateId("ev"),
        type: "team_submission",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Team submission: ${text}`,
        timestamp: now,
      });
      break;
    }

    case "scenario_choice": {
      if (!game?.scenario) return NextResponse.json({ error: "Not a scenario game" }, { status: 400 });
      const choiceId = String(body.choiceId || "");
      const reasoning = String(body.reasoning || "").trim().slice(0, 1200);
      const stage = game.scenario.stages.find((st) => st.id === room.currentStageId) ?? game.scenario.stages[0];
      const choice = stage?.choices.find((c) => c.id === choiceId);
      if (!choice) return NextResponse.json({ error: "Choice not found" }, { status: 404 });

      if (room.sharedResources) {
        const d = choice.resourceDelta;
        room.sharedResources.budget = Math.max(0, Math.min(100, room.sharedResources.budget + (d.budget ?? 0)));
        room.sharedResources.morale = Math.max(0, Math.min(100, room.sharedResources.morale + (d.morale ?? 0)));
        room.sharedResources.trust = Math.max(0, Math.min(100, room.sharedResources.trust + (d.trust ?? 0)));
        room.sharedResources.sustainability = Math.max(0, Math.min(100, room.sharedResources.sustainability + (d.sustainability ?? 0)));
        room.sharedResources.time = Math.max(0, Math.min(100, room.sharedResources.time + (d.time ?? 0)));
      }
      const pts = reasoning.length >= 20 ? 30 : 20;
      if (participant) {
        participant.score += pts;
        participant.contributions += 1;
      }
      const team = room.teams.find((t) => t.id === participant?.teamId);
      if (team) {
        team.score += pts;
        team.stageIndex += 1;
        team.submissionStatus = "submitted";
        team.latestSubmission = `${choice.label}${reasoning ? ` — "${reasoning}"` : ""}`;
      }
      room.events.push({
        id: generateId("ev"),
        type: "choice",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Chose "${choice.label}". ${choice.consequenceText}`,
        payload: { reasoning },
        timestamp: now,
      });

      if (choice.nextStageId) {
        room.currentStageId = choice.nextStageId;
      } else {
        room.status = "completed";
        room.endedAt = now;
        room.currentStageId = null;
      }
      break;
    }

    case "roll_dice": {
      if (!game?.boardGame) return NextResponse.json({ error: "Not a board game session" }, { status: 400 });
      if (!participant) return NextResponse.json({ error: "Join the session first" }, { status: 403 });
      const dice = Math.floor(Math.random() * 4) + 1; // 1-4 keeps 18-space board well paced
      const maxSpace = game.boardGame.spaces.length - 1;
      const nextPos = Math.min(maxSpace, (participant.position ?? 0) + dice);
      participant.position = nextPos;
      participant.contributions += 1;
      room.lastDiceRoll = dice;
      const landed = game.boardGame.spaces[nextPos];

      let card = null;
      if (landed.type !== "start" && landed.type !== "finish") {
        const matching = game.boardGame.cards.filter((c) => c.type === landed.type);
        const pool = matching.length ? matching : game.boardGame.cards;
        card = pool[Math.floor(Math.random() * pool.length)];
      }
      room.activeCard = card;

      room.events.push({
        id: generateId("ev"),
        type: "dice_roll",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Rolled a ${dice} and moved to "${landed.label}" (Space ${nextPos}).`,
        timestamp: now,
      });

      if (nextPos >= maxSpace) {
        participant.score += 35;
        room.status = "completed";
        room.endedAt = now;
        room.events.push({
          id: generateId("ev"),
          type: "system",
          actorId: auth.userId,
          actorName: auth.fullName,
          message: `🎉 ${auth.fullName} reached Finish on the Career Journey board!`,
          timestamp: now,
        });
      }
      break;
    }

    case "answer_card": {
      if (!room.activeCard || !participant) {
        return NextResponse.json({ error: "No active card" }, { status: 400 });
      }
      const optionId = String(body.optionId || "");
      const opt = room.activeCard.options.find((o) => o.id === optionId);
      if (!opt) return NextResponse.json({ error: "Option not found" }, { status: 404 });
      const bonus = typeof body.justification === "string" && body.justification.trim().length >= 15 ? 8 : 0;
      const earned = opt.points + bonus;
      participant.score += earned;
      const team = room.teams.find((t) => t.id === participant.teamId);
      if (team) team.score += earned;

      room.events.push({
        id: generateId("ev"),
        type: "card_draw",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Answered "${room.activeCard.title}": ${opt.outcome} (+${earned} pts${bonus ? " incl. reasoning bonus" : ""})`,
        timestamp: now,
      });
      room.activeCard = null;

      // Advance turn
      const idx = room.participants.findIndex((p) => p.userId === auth.userId);
      const next = room.participants[(idx + 1) % room.participants.length];
      room.currentTurnUserId = next?.userId ?? auth.userId;
      break;
    }

    case "add_observation": {
      if (!isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const note = String(body.note || "").trim().slice(0, 800);
      if (!note) return NextResponse.json({ error: "Observation note required" }, { status: 400 });
      room.observationNotes.unshift({
        id: generateId("obs"),
        facilitatorName: auth.fullName,
        note,
        teamId: typeof body.teamId === "string" ? body.teamId : undefined,
        timestamp: now,
      });
      room.events.push({
        id: generateId("ev"),
        type: "observation",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Facilitator note added.`,
        timestamp: now,
      });
      break;
    }

    case "intervene": {
      if (!isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const alertText = String(body.message || "").trim().slice(0, 400);
      if (!alertText) return NextResponse.json({ error: "Intervention message required" }, { status: 400 });
      room.events.push({
        id: generateId("ev"),
        type: "intervention",
        actorId: auth.userId,
        actorName: auth.fullName,
        message: `Facilitator Prompt: ${alertText}`,
        timestamp: now,
      });
      break;
    }

    default:
      return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  }

  room.updatedAt = now;
  if (!(await updateRoom(room, revision))) {
    return NextResponse.json({ error: "Room changed. Refresh and try again." }, { status: 409 });
  }
  return NextResponse.json({ session: room });
}
