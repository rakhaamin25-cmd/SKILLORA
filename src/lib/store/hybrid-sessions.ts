import fs from "fs";
import path from "path";
import {
  SCENARIO_CARDS,
  type BoardSkill,
  type ScenarioCard,
  type TeamSubmission,
} from "@/lib/data/board-cards";
import { generateId } from "@/lib/utils";

export type TeamStage =
  | "setup"
  | "reading_scenario"
  | "working_challenge"
  | "surprise_active"
  | "submitted"
  | "graded";

export interface TeamMemberInfo {
  name: string;
  role: "Leader" | "Notulen" | "Presenter" | "Analis" | "Anggota";
}

export interface HybridTeamState {
  teamId: string;
  teamName: string;
  members: TeamMemberInfo[];
  assignedScenarioId: string;
  remainingBudget: number;
  points: number;
  adaptationBonusTotal: number;
  stage: TeamStage;
  activeCardCode?: string;
  activeCardLabel?: string;
  activeSurpriseCode?: string;
  skillScores: Record<BoardSkill, number>; // 0 - 100 average
  skillCounts: Record<BoardSkill, number>;
  lastScanAt?: string;
  hasAnomaly: boolean;
  updatedAt: string;
}

export interface HybridActivityLog {
  id: string;
  teamId: string;
  teamName: string;
  type: "join" | "scan_qr" | "surprise" | "submit" | "grade" | "timer";
  cardCode?: string;
  message: string;
  isAnomaly?: boolean;
  durationSeconds?: number;
  timestamp: string;
}

export interface HybridClassroomSession {
  sessionCode: string; // e.g. "SKL-402"
  className: string;
  courseName: string;
  scenarioMode: "uniform" | "multi";
  defaultScenarioId: string;
  masterDurationSeconds: number;
  masterRemainingSeconds: number;
  masterRunning: boolean;
  masterLastTickAt?: string;
  teams: HybridTeamState[];
  submissions: TeamSubmission[];
  activityLogs: HybridActivityLog[];
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const HYBRID_STORE_PATH = path.join(DATA_DIR, "hybrid-sessions.json");

function buildDefaultSeed(): Record<string, HybridClassroomSession> {
  const now = Date.now();
  const iso = (offsetSec: number) => new Date(now + offsetSec * 1000).toISOString();

  const demo: HybridClassroomSession = {
    sessionCode: "SKL-402",
    className: "Kelas A - Kewirausahaan & Soft Skills",
    courseName: "Simulasi Problem Solving Kampus",
    scenarioMode: "multi",
    defaultScenarioId: "mission-01",
    masterDurationSeconds: 1800,
    masterRemainingSeconds: 1695, // 28:15
    masterRunning: false,
    teams: [
      {
        teamId: "team-garuda",
        teamName: "Tim Garuda",
        members: [
          { name: "Budi Santoso", role: "Leader" },
          { name: "Siti Aminah", role: "Notulen" },
          { name: "Rian Saputra", role: "Presenter" },
        ],
        assignedScenarioId: "mission-01",
        remainingBudget: 350_000,
        points: 145,
        adaptationBonusTotal: 15,
        stage: "working_challenge",
        activeCardCode: "CHG-LEAD-01",
        activeCardLabel: "Challenge: Leadership",
        skillScores: { communication: 82, collaboration: 86, leadership: 78, problem_solving: 88, creativity: 74 },
        skillCounts: { communication: 1, collaboration: 1, leadership: 1, problem_solving: 1, creativity: 1 },
        lastScanAt: iso(-165),
        hasAnomaly: false,
        updatedAt: iso(-60),
      },
      {
        teamId: "team-elang",
        teamName: "Tim Elang",
        members: [
          { name: "Alya Pratama", role: "Leader" },
          { name: "Dina Lestari", role: "Analis" },
          { name: "Fajar Nugroho", role: "Presenter" },
        ],
        assignedScenarioId: "mission-01",
        remainingBudget: 250_000,
        points: 120,
        adaptationBonusTotal: 15,
        stage: "submitted",
        activeCardCode: "CHG-COMM-01",
        activeCardLabel: "Submitted! Menunggu",
        activeSurpriseCode: "SUR-01",
        skillScores: { communication: 76, collaboration: 72, leadership: 70, problem_solving: 80, creativity: 75 },
        skillCounts: { communication: 1, collaboration: 1, leadership: 0, problem_solving: 1, creativity: 0 },
        lastScanAt: iso(-42),
        hasAnomaly: true,
        updatedAt: iso(-10),
      },
      {
        teamId: "team-rajawali",
        teamName: "Tim Rajawali",
        members: [
          { name: "Nadia Kusuma", role: "Leader" },
          { name: "Rafi Hidayat", role: "Notulen" },
        ],
        assignedScenarioId: "mission-02",
        remainingBudget: 600_000,
        points: 105,
        adaptationBonusTotal: 0,
        stage: "surprise_active",
        activeCardCode: "SUR-01",
        activeCardLabel: "Surprise Card: -20%",
        activeSurpriseCode: "SUR-01",
        skillScores: { communication: 72, collaboration: 74, leadership: 80, problem_solving: 82, creativity: 78 },
        skillCounts: { communication: 1, collaboration: 0, leadership: 1, problem_solving: 1, creativity: 0 },
        lastScanAt: iso(-190),
        hasAnomaly: false,
        updatedAt: iso(-45),
      },
    ],
    submissions: [
      {
        teamId: "team-elang",
        teamName: "Tim Elang",
        cardCode: "CHG-COMM-01",
        skill: "communication",
        scannedAt: iso(-120),
        submittedAt: iso(-78),
        durationSeconds: 42,
        isAnomaly: true,
        answer: {
          rootCause: "Tenant kantin khawatir biaya kemasan ramah lingkungan menaikkan harga jual makanan mahasiswa.",
          solution: "Sampaikan pesan klarifikasi singkat selama 1 menit yang menawarkan program pilot 30 hari dengan subsidi deposit tumbler.",
          estimatedBudget: 150_000,
        },
      },
    ],
    activityLogs: [
      {
        id: "log-1",
        teamId: "team-elang",
        teamName: "Tim Elang",
        type: "submit",
        cardCode: "CHG-COMM-01",
        message: "Submit jawaban CHG-COMM-01 (selisih Scan→Submit: 00:42 — ⚠️ Anomali < 60 dtk)",
        durationSeconds: 42,
        isAnomaly: true,
        timestamp: iso(-78),
      },
      {
        id: "log-2",
        teamId: "team-elang",
        teamName: "Tim Elang",
        type: "scan_qr",
        cardCode: "CHG-COMM-01",
        message: "Scan QR Challenge Card CHG-COMM-01 (Communication)",
        timestamp: iso(-120),
      },
      {
        id: "log-3",
        teamId: "team-rajawali",
        teamName: "Tim Rajawali",
        type: "surprise",
        cardCode: "SUR-01",
        message: "Terkena Surprise Card SUR-01 — anggaran disesuaikan otomatis!",
        timestamp: iso(-150),
      },
      {
        id: "log-4",
        teamId: "team-garuda",
        teamName: "Tim Garuda",
        type: "scan_qr",
        cardCode: "CHG-LEAD-01",
        message: "Scan QR Challenge Card CHG-LEAD-01 (Leadership)",
        timestamp: iso(-165),
      },
    ],
    createdAt: iso(-1800),
    updatedAt: iso(-10),
  };

  return { [demo.sessionCode]: demo };
}

let memorySessions: Record<string, HybridClassroomSession> | null = null;

function readAll(): Record<string, HybridClassroomSession> {
  if (memorySessions) return memorySessions;
  try {
    if (fs.existsSync(HYBRID_STORE_PATH)) {
      memorySessions = JSON.parse(fs.readFileSync(HYBRID_STORE_PATH, "utf-8"));
      return memorySessions!;
    }
  } catch {
    // Re-seed if unreadable
  }
  const seeded = buildDefaultSeed();
  writeAll(seeded);
  return seeded;
}

function writeAll(sessions: Record<string, HybridClassroomSession>) {
  memorySessions = sessions;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(HYBRID_STORE_PATH, JSON.stringify(sessions, null, 2), "utf-8");
  } catch {
    // Keep memory copy if filesystem read-only
  }
}

export function getLiveMasterRemaining(session: HybridClassroomSession): number {
  if (!session.masterRunning || !session.masterLastTickAt) {
    return session.masterRemainingSeconds;
  }
  const elapsed = Math.floor((Date.now() - new Date(session.masterLastTickAt).getTime()) / 1000);
  return Math.max(0, session.masterRemainingSeconds - Math.max(0, elapsed));
}

export function listHybridSessions(): HybridClassroomSession[] {
  const all = readAll();
  return Object.values(all).map((s) => ({
    ...s,
    masterRemainingSeconds: getLiveMasterRemaining(s),
  }));
}

export function getHybridSession(sessionCode: string): HybridClassroomSession | null {
  const all = readAll();
  const s = all[sessionCode.trim().toUpperCase()];
  if (!s) return null;
  return { ...s, masterRemainingSeconds: getLiveMasterRemaining(s) };
}

export function createHybridSession(params: {
  sessionCode?: string;
  className: string;
  courseName: string;
  scenarioMode: "uniform" | "multi";
  defaultScenarioId: string;
  durationMinutes: number;
}): HybridClassroomSession {
  const all = readAll();
  const rawCode = (params.sessionCode || `SKL-${Math.floor(100 + Math.random() * 899)}`).trim().toUpperCase();
  const code = all[rawCode] ? `${rawCode}-${Math.floor(10 + Math.random() * 89)}` : rawCode;
  const seconds = Math.max(60, Math.round(params.durationMinutes * 60));
  const now = new Date().toISOString();

  const created: HybridClassroomSession = {
    sessionCode: code,
    className: params.className.trim(),
    courseName: params.courseName.trim(),
    scenarioMode: params.scenarioMode,
    defaultScenarioId: params.defaultScenarioId,
    masterDurationSeconds: seconds,
    masterRemainingSeconds: seconds,
    masterRunning: false,
    teams: [],
    submissions: [],
    activityLogs: [
      {
        id: generateId("log"),
        teamId: "system",
        teamName: "Pengajar",
        type: "timer",
        message: `Sesi ${code} dibuat (${params.durationMinutes} menit, mode ${params.scenarioMode === "multi" ? "Multi-Skenario" : "Seragam"}).`,
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  all[code] = created;
  writeAll(all);
  return created;
}

export function updateHybridSession(
  sessionCode: string,
  mutator: (session: HybridClassroomSession) => void
): HybridClassroomSession | null {
  const all = readAll();
  const key = sessionCode.trim().toUpperCase();
  const target = all[key];
  if (!target) return null;
  target.masterRemainingSeconds = getLiveMasterRemaining(target);
  mutator(target);
  target.updatedAt = new Date().toISOString();
  writeAll(all);
  return { ...target };
}

export function getScenarioOrDefault(id?: string): ScenarioCard {
  return SCENARIO_CARDS.find((s) => s.id === id || s.code === id) ?? SCENARIO_CARDS[0];
}
