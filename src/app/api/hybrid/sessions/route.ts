import { NextResponse } from "next/server";
import {
  createHybridSession,
  getHybridSession,
  getScenarioOrDefault,
  listHybridSessions,
  updateHybridSession,
} from "@/lib/store/hybrid-sessions";
import {
  BOARD_SKILLS,
  findBoardCardByCode,
  type BoardSkill,
  type TeamSubmission,
} from "@/lib/data/board-cards";
import { generateId } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const session = getHybridSession(code);
    if (!session) return NextResponse.json({ error: `Sesi ${code} tidak ditemukan.` }, { status: 404 });
    return NextResponse.json({ session });
  }
  return NextResponse.json({ sessions: listHybridSessions() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "create_session") {
      const created = createHybridSession({
        sessionCode: body.sessionCode,
        className: String(body.className || "Kelas Hybrid SKILLORA"),
        courseName: String(body.courseName || "Pengembangan Soft Skills"),
        scenarioMode: body.scenarioMode === "multi" ? "multi" : "uniform",
        defaultScenarioId: String(body.defaultScenarioId || "mission-01"),
        durationMinutes: Number(body.durationMinutes || 30),
      });
      return NextResponse.json({ session: created }, { status: 201 });
    }

    const sessionCode = String(body.sessionCode || "SKL-402").toUpperCase();
    const now = new Date().toISOString();

    const updated = updateHybridSession(sessionCode, (session) => {
      switch (action) {
        case "join_team": {
          const teamId = String(body.teamId || generateId("team"));
          const teamName = String(body.teamName || "Kelompok Baru").trim();
          const existing = session.teams.find((t) => t.teamId === teamId || t.teamName.toLowerCase() === teamName.toLowerCase());
          const scenario = getScenarioOrDefault(body.scenarioId || session.defaultScenarioId);
          if (existing) {
            existing.members = Array.isArray(body.members) ? body.members : existing.members;
            existing.updatedAt = now;
          } else {
            session.teams.push({
              teamId,
              teamName,
              members: Array.isArray(body.members) ? body.members : [{ name: teamName, role: "Leader" }],
              assignedScenarioId: scenario.id,
              remainingBudget: scenario.initialBudget,
              points: 0,
              adaptationBonusTotal: 0,
              stage: "reading_scenario",
              activeCardCode: scenario.code,
              activeCardLabel: `Skenario: ${scenario.title}`,
              skillScores: { communication: 0, collaboration: 0, leadership: 0, problem_solving: 0, creativity: 0 },
              skillCounts: { communication: 0, collaboration: 0, leadership: 0, problem_solving: 0, creativity: 0 },
              hasAnomaly: false,
              updatedAt: now,
            });
            session.activityLogs.unshift({
              id: generateId("log"),
              teamId,
              teamName,
              type: "join",
              cardCode: scenario.code,
              message: `${teamName} bergabung ke sesi ${session.sessionCode} (${scenario.title}).`,
              timestamp: now,
            });
          }
          break;
        }

        case "scan_card": {
          const teamId = String(body.teamId || "");
          const teamName = String(body.teamName || "Kelompok");
          const cardCode = String(body.cardCode || "").toUpperCase();
          const found = findBoardCardByCode(cardCode);
          let team = session.teams.find((t) => t.teamId === teamId);
          if (!team) {
            const sc = getScenarioOrDefault(session.defaultScenarioId);
            team = {
              teamId: teamId || generateId("team"),
              teamName,
              members: [{ name: teamName, role: "Leader" }],
              assignedScenarioId: sc.id,
              remainingBudget: sc.initialBudget,
              points: 0,
              adaptationBonusTotal: 0,
              stage: "reading_scenario",
              skillScores: { communication: 0, collaboration: 0, leadership: 0, problem_solving: 0, creativity: 0 },
              skillCounts: { communication: 0, collaboration: 0, leadership: 0, problem_solving: 0, creativity: 0 },
              hasAnomaly: false,
              updatedAt: now,
            };
            session.teams.push(team);
          }

          team.lastScanAt = String(body.scannedAt || now);
          team.activeCardCode = cardCode;
          team.updatedAt = now;

          if (found?.type === "scenario") {
            team.assignedScenarioId = found.card.id;
            team.remainingBudget = found.card.initialBudget;
            team.stage = "reading_scenario";
            team.activeCardLabel = `Skenario: ${found.card.title}`;
          } else if (found?.type === "challenge") {
            team.stage = "working_challenge";
            team.activeCardLabel = `Challenge: ${found.card.skill.replace("_", " ")}`;
          } else if (found?.type === "surprise") {
            team.stage = "surprise_active";
            team.activeSurpriseCode = found.card.code;
            team.activeCardLabel = `Surprise: ${found.card.title}`;
            if (typeof found.card.budgetPercentDelta === "number") {
              team.remainingBudget = Math.max(0, Math.round(team.remainingBudget * (1 + found.card.budgetPercentDelta / 100)));
            }
            team.remainingBudget = Math.max(0, team.remainingBudget + found.card.budgetDelta);
            team.adaptationBonusTotal += found.card.adaptationBonusPoints;
            team.points += found.card.adaptationBonusPoints;
          }

          session.activityLogs.unshift({
            id: generateId("log"),
            teamId: team.teamId,
            teamName: team.teamName,
            type: found?.type === "surprise" ? "surprise" : "scan_qr",
            cardCode,
            message: `Scan QR ${found?.type.toUpperCase() ?? "KARTU"} ${cardCode}${found ? ` — ${found.card.title}` : ""}.`,
            timestamp: now,
          });
          break;
        }

        case "submit_answer": {
          const sub = body.submission as TeamSubmission;
          if (!sub?.teamId || !sub?.cardCode) break;
          const scannedMs = new Date(sub.scannedAt).getTime();
          const submittedMs = new Date(sub.submittedAt || now).getTime();
          const durationSeconds = Number.isFinite(scannedMs)
            ? Math.max(1, Math.round((submittedMs - scannedMs) / 1000))
            : Math.max(1, sub.durationSeconds || 120);
          const isAnomaly = durationSeconds < 60;

          const finalized: TeamSubmission = {
            ...sub,
            submittedAt: sub.submittedAt || now,
            durationSeconds,
            isAnomaly,
          };

          session.submissions.unshift(finalized);
          const team = session.teams.find((t) => t.teamId === sub.teamId);
          if (team) {
            team.stage = "submitted";
            team.activeCardCode = sub.cardCode;
            team.activeCardLabel = "Submitted! Menunggu";
            team.points += 35;
            if (isAnomaly) team.hasAnomaly = true;
            team.updatedAt = now;
          }

          session.activityLogs.unshift({
            id: generateId("log"),
            teamId: sub.teamId,
            teamName: sub.teamName,
            type: "submit",
            cardCode: sub.cardCode,
            durationSeconds,
            isAnomaly,
            message: `Submit ${sub.cardCode} (Scan→Submit: ${durationSeconds} dtk${isAnomaly ? " ⚠️ ANOMALI < 60 dtk" : ""}).`,
            timestamp: now,
          });
          break;
        }

        case "grade_submission": {
          const teamId = String(body.teamId || "");
          const cardCode = String(body.cardCode || "");
          const scores = body.scores as Record<BoardSkill, number>;
          const adaptationBonus = Math.max(0, Number(body.adaptationBonus || 0));
          const feedback = String(body.feedback || "").trim();

          const sub = session.submissions.find((s) => s.teamId === teamId && s.cardCode === cardCode);
          if (sub && scores) {
            sub.grading = {
              scores: {
                communication: Math.max(1, Math.min(5, Number(scores.communication || 3))),
                collaboration: Math.max(1, Math.min(5, Number(scores.collaboration || 3))),
                leadership: Math.max(1, Math.min(5, Number(scores.leadership || 3))),
                problem_solving: Math.max(1, Math.min(5, Number(scores.problem_solving || 3))),
                creativity: Math.max(1, Math.min(5, Number(scores.creativity || 3))),
              },
              adaptationBonus,
              feedback,
            };

            const team = session.teams.find((t) => t.teamId === teamId);
            if (team) {
              team.stage = "graded";
              team.activeCardLabel = `Dinilai (${cardCode})`;
              const rubricPts = Object.values(sub.grading.scores).reduce((sum, v) => sum + v * 6, 0);
              team.points += rubricPts + adaptationBonus;
              team.adaptationBonusTotal += adaptationBonus;
              for (const sk of BOARD_SKILLS) {
                const pct = sub.grading.scores[sk] * 20;
                const c = team.skillCounts[sk] ?? 0;
                team.skillScores[sk] = Math.round(((team.skillScores[sk] ?? 0) * c + pct) / (c + 1));
                team.skillCounts[sk] = c + 1;
              }
              team.hasAnomaly = false;
              team.updatedAt = now;
            }

            session.activityLogs.unshift({
              id: generateId("log"),
              teamId,
              teamName: sub.teamName,
              type: "grade",
              cardCode,
              message: `Nilai rubrik & feedback ${cardCode} dikirim ke ${sub.teamName} (Bonus +${adaptationBonus}).`,
              timestamp: now,
            });
          }
          break;
        }

        case "timer_control": {
          const op = String(body.op || "");
          if (op === "start") {
            session.masterRunning = true;
            session.masterLastTickAt = now;
          } else if (op === "pause") {
            session.masterRunning = false;
            session.masterLastTickAt = undefined;
          } else if (op === "add") {
            const delta = Number(body.seconds || 300);
            session.masterRemainingSeconds = Math.max(0, session.masterRemainingSeconds + delta);
            session.masterDurationSeconds = Math.max(session.masterDurationSeconds, session.masterRemainingSeconds);
            if (session.masterRunning) session.masterLastTickAt = now;
          } else if (op === "reset") {
            session.masterRunning = false;
            session.masterLastTickAt = undefined;
            session.masterRemainingSeconds = session.masterDurationSeconds;
          }
          session.activityLogs.unshift({
            id: generateId("log"),
            teamId: "system",
            teamName: "Pengajar",
            type: "timer",
            message: `Master Timer: ${op === "start" ? "Dimulai" : op === "pause" ? "Dijeda" : op === "add" ? "+5 menit ditambahkan" : "Direset"}.`,
            timestamp: now,
          });
          break;
        }

        default:
          break;
      }

      if (session.activityLogs.length > 80) {
        session.activityLogs = session.activityLogs.slice(0, 80);
      }
    });

    if (!updated) {
      return NextResponse.json({ error: `Sesi ${sessionCode} tidak ditemukan.` }, { status: 404 });
    }
    return NextResponse.json({ session: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memproses aksi sesi hybrid." }, { status: 500 });
  }
}
