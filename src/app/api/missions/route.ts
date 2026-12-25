import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { logAudit, readStore, writeStore } from "@/lib/store/db";
import { readGameCatalog, saveGameToCatalog } from "@/lib/repositories/game-catalog";
import { DEMO_GAMES } from "@/lib/data/games";
import { validQuizQuestions } from "@/lib/quiz/engine";
import { createMissionSchema } from "@/lib/validation/schemas";
import { createDefaultRubric } from "@/lib/data/rubrics";
import { generateId, slugify } from "@/lib/utils";
import type { EvaluationDimension, GameItem, ScenarioStage } from "@/lib/types";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const games = await readGameCatalog();
  return NextResponse.json({
    missions: games.filter((game) => !DEMO_GAMES.some((builtin) => builtin.slug === game.slug)),
    allGamesCount: games.length,
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "facilitator" && session.role !== "super_admin") {
    return NextResponse.json({ error: "Only facilitators and admins can create missions." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createMissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid mission data" }, { status: 400 });
    }
    if (parsed.data.gameplayType === "quiz" && !validQuizQuestions(parsed.data.quizQuestions ?? [])) {
      return NextResponse.json({ error: "Periksa pilihan dan kunci jawaban setiap soal." }, { status: 400 });
    }
    if (parsed.data.gameplayType === "roleplay" && !parsed.data.roleplayConfig) {
      return NextResponse.json({ error: "Lengkapi konfigurasi roleplay." }, { status: 400 });
    }

    const store = readStore();
    const games = await readGameCatalog(store);
    const baseSlug = slugify(parsed.data.title) || "custom-mission";
    const slug = games.some((g) => g.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const customStages: ScenarioStage[] =
      Array.isArray(parsed.data.stages) && parsed.data.stages.length > 0
        ? (parsed.data.stages as ScenarioStage[])
        : [
            {
              id: `${slug}_s1`,
              title: "Stage 1: Opening Decision",
              situation: parsed.data.description,
              choices: [
                {
                  id: `${slug}_c1`,
                  label: "Align stakeholders through open listening first",
                  description: "Map expectations and risks before committing resources.",
                  consequenceText: "Trust climbs and you uncover a critical hidden constraint.",
                  nextStageId: null,
                  resourceDelta: { trust: 14, morale: 10, budget: -6, sustainability: 10, time: -10 },
                  skillImpacts: { Collaboration: 88, Communication: 86, "Decision Quality": 84 },
                  requiresReasoning: true,
                  reasoningPrompt: "Explain why stakeholder alignment mattered in this context.",
                },
                {
                  id: `${slug}_c2`,
                  label: "Execute immediately to maximize speed",
                  description: "Commit directly to the fastest visible action.",
                  consequenceText: "Momentum spikes briefly, yet preventable friction slows follow-through.",
                  nextStageId: null,
                  resourceDelta: { trust: -6, morale: -4, budget: -12, sustainability: 6, time: -5 },
                  skillImpacts: { "Decision Quality": 62, Adaptability: 70 },
                  requiresReasoning: true,
                  reasoningPrompt: "What risk did you accept by skipping stakeholder consultation?",
                },
              ],
            },
          ];

    const rubricDims: EvaluationDimension[] = ["Decision Quality", "Communication", "Collaboration", "Problem Solving"];
    const missionGame: GameItem = {
      id: generateId("game"),
      slug,
      title: parsed.data.title.trim(),
      subtitle: parsed.data.subtitle.trim(),
      description: parsed.data.description.trim(),
      category: parsed.data.category,
      gameplayType: parsed.data.gameplayType,
      difficulty: parsed.data.difficulty,
      mode: parsed.data.mode,
      durationMinutes: parsed.data.durationMinutes,
      minPlayers: 1,
      maxPlayers: parsed.data.maxPlayers,
      skills: parsed.data.skills,
      learningObjectives: parsed.data.learningObjectives,
      instructions: [
        "Review the mission briefing carefully.",
        "Evaluate each choice and submit thoughtful written reasoning.",
        "Review your competency rubric report upon completion.",
      ],
      accentGradient: "from-[#7E6AE0] to-[#321652]",
      iconName: "Sparkles",
      playsCount: 0,
      averageRating: 5.0,
      status: parsed.data.status,
      createdBy: session.userId,
      updatedAt: new Date().toISOString(),
      rubric:
        Array.isArray(parsed.data.rubric) && parsed.data.rubric.length > 0
          ? parsed.data.rubric
          : createDefaultRubric(rubricDims),
      scenario:
        parsed.data.gameplayType === "scenario"
          ? {
              roleTitle: "Mission Lead",
              introBrief: parsed.data.description,
              initialResources: { budget: 75, morale: 70, trust: 70, sustainability: 60, time: 100 },
              resourceLabels: { budget: "Budget", morale: "Morale", trust: "Trust", sustainability: "Impact", time: "Time" },
              randomEvents: [],
              stages: customStages,
            }
          : undefined,
      roleplay: parsed.data.gameplayType === "roleplay"
        ? {
            ...DEMO_GAMES.find((game) => game.roleplay)!.roleplay!,
            contextBrief: parsed.data.description,
            role: parsed.data.roleplayConfig!.role,
            openingMessage: parsed.data.roleplayConfig!.opening,
            practicePrompts: parsed.data.roleplayConfig!.prompts,
            suggestedRoles: [parsed.data.roleplayConfig!.role],
            closingPrompt: "Terima kasih. Apa pelajaran utama yang kamu ambil?",
            fallbackQuestions: [],
          }
        : undefined,
      boardGame: parsed.data.gameplayType === "board_game"
        ? structuredClone(DEMO_GAMES.find((game) => game.boardGame)!.boardGame!)
        : undefined,
      quizQuestions: parsed.data.gameplayType === "quiz" ? parsed.data.quizQuestions : undefined,
      coverImageUrl: parsed.data.coverImageUrl,
      xpPerCorrect: parsed.data.xpPerCorrect,
    };

    const savedRemotely = await saveGameToCatalog(missionGame);
    if (!savedRemotely) store.customGames.unshift(missionGame);
    logAudit(store, {
      actorId: session.userId,
      actorName: session.fullName,
      actorRole: session.role,
      action: missionGame.status === "published" ? "MISSION_PUBLISHED" : "MISSION_DRAFT_SAVED",
      targetType: "mission",
      targetId: missionGame.slug,
      details: `Saved mission "${missionGame.title}" as ${missionGame.status}`,
    });
    writeStore(store);

    return NextResponse.json({ mission: missionGame }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save mission" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "facilitator" && session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const store = readStore();
  const mission = (await readGameCatalog(store)).find((g) => g.id === body.id &&
    !DEMO_GAMES.some((builtin) => builtin.slug === g.slug));
  if (!mission) return NextResponse.json({ error: "Mission not found" }, { status: 404 });

  if (body.action === "update") {
    const parsed = createMissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid mission" }, { status: 400 });
    }
    const data = parsed.data;
    if (data.gameplayType !== mission.gameplayType) {
      return NextResponse.json({ error: "Gameplay type cannot be changed during editing" }, { status: 400 });
    }
    if (data.gameplayType === "quiz" && !validQuizQuestions(data.quizQuestions ?? [])) {
      return NextResponse.json({ error: "Periksa pilihan dan kunci jawaban setiap soal." }, { status: 400 });
    }
    if (data.gameplayType === "roleplay" && !data.roleplayConfig) {
      return NextResponse.json({ error: "Lengkapi konfigurasi roleplay." }, { status: 400 });
    }
    Object.assign(mission, {
      title: data.title.trim(), subtitle: data.subtitle.trim(), description: data.description.trim(),
      category: data.category, difficulty: data.difficulty, mode: data.mode,
      durationMinutes: data.durationMinutes, maxPlayers: data.maxPlayers, skills: data.skills,
      learningObjectives: data.learningObjectives, status: data.status,
      coverImageUrl: data.coverImageUrl, xpPerCorrect: data.xpPerCorrect,
      updatedAt: new Date().toISOString(),
    });
    if (mission.scenario) {
      mission.scenario.introBrief = data.description;
      if (data.stages?.length) mission.scenario.stages = data.stages as ScenarioStage[];
    }
    if (mission.roleplay && data.roleplayConfig) Object.assign(mission.roleplay, {
      contextBrief: data.description, role: data.roleplayConfig.role,
      openingMessage: data.roleplayConfig.opening, practicePrompts: data.roleplayConfig.prompts,
      suggestedRoles: [data.roleplayConfig.role], fallbackQuestions: [],
    });
    if (mission.gameplayType === "quiz") {
      mission.quizQuestions = data.quizQuestions;
    }
    if (!(await saveGameToCatalog(mission))) writeStore(store);
    return NextResponse.json({ mission });
  }

  if (body.action === "duplicate") {
    const copy: GameItem = {
      ...JSON.parse(JSON.stringify(mission)),
      id: generateId("game"),
      slug: `${mission.slug}-copy-${Date.now().toString(36).slice(-3)}`,
      title: `${mission.title} (Copy)`,
      status: "draft",
      playsCount: 0,
      updatedAt: new Date().toISOString(),
    };
    const savedRemotely = await saveGameToCatalog(copy);
    if (!savedRemotely) store.customGames.unshift(copy);
    writeStore(store);
    return NextResponse.json({ mission: copy });
  }

  if (body.status && ["draft", "published", "archived"].includes(body.status)) {
    mission.status = body.status;
    mission.updatedAt = new Date().toISOString();
    if (!(await saveGameToCatalog(mission))) writeStore(store);
  }
  return NextResponse.json({ mission });
}
