import fs from "fs";
import path from "path";
import type {
  AchievementBadge,
  AssessmentSubmission,
  AuditLog,
  DevelopmentGoal,
  EvaluationRecord,
  GameItem,
  GameSession,
  Institution,
  NotificationItem,
  SkillKey,
  SkillProfileSnapshot,
  SubscriptionRecord,
  UserAccount,
} from "@/lib/types";
import { hashPassword } from "@/lib/auth/session";
import { DEMO_GAMES } from "@/lib/data/games";
import { generateId } from "@/lib/utils";

export interface SkilloraStore {
  users: UserAccount[];
  institutions: Institution[];
  customGames: GameItem[];
  sessions: GameSession[];
  evaluations: EvaluationRecord[];
  skillProfiles: SkillProfileSnapshot[];
  goals: DevelopmentGoal[];
  assessmentResults: AssessmentSubmission[];
  subscriptions: SubscriptionRecord[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  achievements: Record<string, AchievementBadge[]>;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "skillora-store.json");

function createInitialAchievements(gamesCompleted: number, streakDays: number): AchievementBadge[] {
  return [
    {
      id: "ach_first_sim",
      title: "First Simulation",
      description: "Complete your first real-life simulation on SKILLORA.",
      icon: "Rocket",
      category: "simulation",
      xpBonus: 100,
      unlocked: gamesCompleted >= 1,
      unlockedAt: gamesCompleted >= 1 ? "2026-12-02T10:00:00Z" : undefined,
      progress: gamesCompleted >= 1 ? 100 : 0,
    },
    {
      id: "ach_team_catalyst",
      title: "Team Catalyst",
      description: "Join or host a collaborative multiplayer room.",
      icon: "Users",
      category: "collaboration",
      xpBonus: 150,
      unlocked: true,
      unlockedAt: "2026-12-06T14:20:00Z",
      progress: 100,
    },
    {
      id: "ach_thoughtful_reasoner",
      title: "Thoughtful Reasoner",
      description: "Write 5+ detailed decision rationales in scenarios.",
      icon: "Brain",
      category: "mastery",
      xpBonus: 200,
      unlocked: true,
      unlockedAt: "2026-12-09T09:15:00Z",
      progress: 100,
    },
    {
      id: "ach_streak_7",
      title: "7-Day Momentum",
      description: "Practice career readiness skills 7 days in a row.",
      icon: "Flame",
      category: "streak",
      xpBonus: 180,
      unlocked: streakDays >= 7,
      unlockedAt: streakDays >= 7 ? "2026-12-12T08:00:00Z" : undefined,
      progress: Math.min(100, Math.round((streakDays / 7) * 100)),
    },
    {
      id: "ach_reflective_leader",
      title: "Reflective Leader",
      description: "Complete the Soft Skills Readiness Profile assessment.",
      icon: "Compass",
      category: "assessment",
      xpBonus: 120,
      unlocked: true,
      unlockedAt: "2026-12-10T11:30:00Z",
      progress: 100,
    },
    {
      id: "ach_board_master",
      title: "Career Navigator",
      description: "Reach Finish on the Career Journey digital board game.",
      icon: "Trophy",
      category: "simulation",
      xpBonus: 250,
      unlocked: false,
      progress: 45,
    },
  ];
}

function buildSeedStore(): SkilloraStore {
  const demoPassHash = hashPassword("Skillora2026!");
  const now = new Date().toISOString();

  const users: UserAccount[] = [
    {
      id: "usr_student",
      email: "student@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Alya Pratama",
      role: "student",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      title: "Computer Science Student",
      bio: "Aspiring product designer practicing communication, leadership, and real-world decision making.",
      xp: 1420,
      streakDays: 7,
      favoriteGameSlugs: ["sustainable-campus", "job-interview", "career-journey"],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: true,
      createdAt: "2026-10-01T08:00:00Z",
      updatedAt: now,
    },
    {
      id: "usr_student_2",
      email: "nadia@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Nadia Kusuma",
      role: "student",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      title: "Industrial Engineering Student",
      bio: "Focused on operations strategy and cross-functional collaboration.",
      xp: 1180,
      streakDays: 4,
      favoriteGameSlugs: ["workplace-conflict", "crisis-management"],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: "2026-10-08T08:00:00Z",
      updatedAt: now,
    },
    {
      id: "usr_student_3",
      email: "rafi@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Rafi Hidayat",
      role: "student",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      title: "Business Management Student",
      bio: "Building startup strategy and customer discovery habits.",
      xp: 980,
      streakDays: 3,
      favoriteGameSlugs: ["business-startup"],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: "2026-10-12T08:00:00Z",
      updatedAt: now,
    },
    {
      id: "usr_facilitator",
      email: "facilitator@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Dr. Raka Wijaya",
      role: "facilitator",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      title: "Lead Career Facilitator",
      bio: "Mentoring cohorts through simulation-based competency workshops and live debriefs.",
      xp: 3200,
      streakDays: 14,
      favoriteGameSlugs: ["crisis-management", "workplace-conflict"],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: "2026-09-15T08:00:00Z",
      updatedAt: now,
    },
    {
      id: "usr_institution",
      email: "institution@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Siti Rahma",
      role: "institution",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      title: "Director of Student Development",
      bio: "Tracking campus-wide career readiness participation and program outcomes.",
      xp: 1850,
      streakDays: 5,
      favoriteGameSlugs: [],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: "2026-09-01T08:00:00Z",
      updatedAt: now,
    },
    {
      id: "usr_admin",
      email: "admin@skillora.demo",
      passwordHash: demoPassHash,
      fullName: "Bima Santoso",
      role: "super_admin",
      title: "Platform Super Admin",
      bio: "Overseeing SKILLORA governance, scenario quality, subscriptions, and security.",
      xp: 4100,
      streakDays: 21,
      favoriteGameSlugs: [],
      status: "active",
      consentAnalytics: true,
      consentWellbeing: false,
      createdAt: "2026-08-15T08:00:00Z",
      updatedAt: now,
    },
  ];

  const institutions: Institution[] = [
    {
      id: "inst_und",
      name: "Universitas Nusantara Digital",
      type: "university",
      city: "Jakarta",
      country: "Indonesia",
      code: "UND2026",
      plan: "campus",
      activeStudents: 482,
      activeFacilitators: 18,
      createdAt: "2026-09-01T08:00:00Z",
      programs: [
        {
          id: "prog_1",
          name: "Career Readiness Lab",
          department: "Student Affairs",
          cohort: "2026-A",
          enrolledCount: 210,
          completionRate: 84,
          averageSkillScore: 79,
          status: "active",
        },
        {
          id: "prog_2",
          name: "Leadership & Conflict Studio",
          department: "Business & Management",
          cohort: "2026-B",
          enrolledCount: 152,
          completionRate: 76,
          averageSkillScore: 81,
          status: "active",
        },
        {
          id: "prog_3",
          name: "Green Innovation Sprint",
          department: "Engineering",
          cohort: "2026-A",
          enrolledCount: 120,
          completionRate: 91,
          averageSkillScore: 85,
          status: "active",
        },
      ],
    },
    {
      id: "inst_ith",
      name: "Institut Teknologi Harapan",
      type: "university",
      city: "Bandung",
      country: "Indonesia",
      code: "ITH2026",
      plan: "enterprise",
      activeStudents: 740,
      activeFacilitators: 26,
      createdAt: "2026-08-10T08:00:00Z",
      programs: [
        {
          id: "prog_4",
          name: "Tech Venture Bootcamp",
          department: "Informatics",
          cohort: "2026-Q4",
          enrolledCount: 310,
          completionRate: 88,
          averageSkillScore: 82,
          status: "active",
        },
      ],
    },
    {
      id: "inst_scb",
      name: "SMA Cendekia Bangsa",
      type: "high_school",
      city: "Surabaya",
      country: "Indonesia",
      code: "SCB2026",
      plan: "starter",
      activeStudents: 195,
      activeFacilitators: 8,
      createdAt: "2026-10-05T08:00:00Z",
      programs: [
        {
          id: "prog_5",
          name: "Future Skills Exploration",
          department: "Grade 12 Guidance",
          cohort: "2026",
          enrolledCount: 195,
          completionRate: 72,
          averageSkillScore: 74,
          status: "active",
        },
      ],
    },
  ];

  const sessions: GameSession[] = [
    {
      id: "sess_demo_career",
      roomCode: "CRJ202",
      gameId: "game_career_journey",
      gameSlug: "career-journey",
      gameTitle: "Career Journey",
      gameplayType: "board_game",
      hostId: "usr_facilitator",
      hostName: "Dr. Raka Wijaya",
      title: "Career Readiness Workshop — Group A",
      mode: "multiplayer",
      status: "waiting",
      maxParticipants: 6,
      durationMinutes: 25,
      currentTurnUserId: "usr_student",
      activeCard: null,
      lastDiceRoll: null,
      participants: [
        {
          userId: "usr_student",
          fullName: "Alya Pratama",
          role: "student",
          assignedRole: "Product Strategist",
          teamId: "team_alpha",
          isReady: true,
          isConnected: true,
          score: 48,
          contributions: 2,
          position: 2,
          tokenColor: "#7E6AE0",
          joinedAt: "2026-12-19T03:00:00Z",
        },
        {
          userId: "usr_student_2",
          fullName: "Nadia Kusuma",
          role: "student",
          assignedRole: "Operations Lead",
          teamId: "team_alpha",
          isReady: true,
          isConnected: true,
          score: 40,
          contributions: 1,
          position: 1,
          tokenColor: "#2FA884",
          joinedAt: "2026-12-19T03:02:00Z",
        },
        {
          userId: "usr_student_3",
          fullName: "Rafi Hidayat",
          role: "student",
          assignedRole: "Growth Analyst",
          teamId: "team_beta",
          isReady: false,
          isConnected: true,
          score: 26,
          contributions: 1,
          position: 0,
          tokenColor: "#E5A13B",
          joinedAt: "2026-12-19T03:05:00Z",
        },
      ],
      teams: [
        { id: "team_alpha", name: "Team Nova", color: "#7E6AE0", score: 88, stageIndex: 1, submissionStatus: "submitted", latestSubmission: "Prioritized stakeholder listening before drafting rollout milestones." },
        { id: "team_beta", name: "Team Horizon", color: "#2FA884", score: 26, stageIndex: 0, submissionStatus: "pending" },
      ],
      events: [
        { id: "ev_1", type: "system", actorId: "usr_facilitator", actorName: "Dr. Raka Wijaya", message: "Room CRJ202 opened for Cohort 2026-A.", timestamp: "2026-12-19T02:58:00Z" },
        { id: "ev_2", type: "chat", actorId: "usr_student", actorName: "Alya Pratama", message: "Ready to kick off! Excited for the career decision cards.", timestamp: "2026-12-19T03:06:00Z" },
      ],
      observationNotes: [
        { id: "obs_1", facilitatorName: "Dr. Raka Wijaya", note: "Team Nova quickly clarified roles before discussing the first card.", teamId: "team_alpha", timestamp: "2026-12-19T03:08:00Z" },
      ],
      createdAt: "2026-12-19T02:58:00Z",
      updatedAt: now,
    },
    {
      id: "sess_demo_crisis",
      roomCode: "CRS901",
      gameId: "game_crisis_management",
      gameSlug: "crisis-management",
      gameTitle: "Crisis Management",
      gameplayType: "scenario",
      hostId: "usr_facilitator",
      hostName: "Dr. Raka Wijaya",
      title: "Live Incident Lab — Exam Outage",
      mode: "multiplayer",
      status: "active",
      maxParticipants: 8,
      durationMinutes: 30,
      startedAt: "2026-12-19T04:15:00Z",
      endsAt: "2026-12-19T05:45:00Z",
      currentStageId: "cm_stage_1",
      sharedResources: { budget: 70, morale: 60, trust: 50, sustainability: 55, time: 85 },
      participants: [
        {
          userId: "usr_student",
          fullName: "Alya Pratama",
          role: "student",
          assignedRole: "Comms Lead",
          teamId: "team_resp_a",
          isReady: true,
          isConnected: true,
          score: 82,
          contributions: 3,
          tokenColor: "#7E6AE0",
          joinedAt: "2026-12-19T04:10:00Z",
        },
        {
          userId: "usr_student_2",
          fullName: "Nadia Kusuma",
          role: "student",
          assignedRole: "Incident Commander",
          teamId: "team_resp_a",
          isReady: true,
          isConnected: true,
          score: 85,
          contributions: 3,
          tokenColor: "#2FA884",
          joinedAt: "2026-12-19T04:11:00Z",
        },
      ],
      teams: [
        { id: "team_resp_a", name: "Response Squad A", color: "#DC5473", score: 167, stageIndex: 1, submissionStatus: "submitted", latestSubmission: "Issued transparent holding note and paused exam timers while engineering isolates read-replica lag." },
      ],
      events: [
        { id: "ev_c1", type: "system", actorId: "usr_facilitator", actorName: "Dr. Raka Wijaya", message: "Simulation started: Midterm LMS outage alert triggered.", timestamp: "2026-12-19T04:15:00Z" },
        { id: "ev_c2", type: "team_submission", actorId: "usr_student", actorName: "Alya Pratama", message: "Submitted holding message draft emphasizing calm transparency and next update time.", timestamp: "2026-12-19T04:22:00Z" },
      ],
      observationNotes: [],
      createdAt: "2026-12-19T04:08:00Z",
      updatedAt: now,
    },
  ];

  const evaluations: EvaluationRecord[] = [
    {
      id: "eval_seed_1",
      userId: "usr_student",
      userName: "Alya Pratama",
      gameSlug: "sustainable-campus",
      gameTitle: "Sustainable Campus",
      gameplayType: "scenario",
      overallScore: 86,
      xpEarned: 280,
      dimensions: [
        { dimension: "Problem Solving", score: 88, level: "Exemplary", evidence: "Co-designed pilot addressing vendor cost barrier directly." },
        { dimension: "Creativity", score: 84, level: "Strong", evidence: "Proposed faculty recycling dashboard turning compliance into engagement." },
        { dimension: "Collaboration", score: 90, level: "Exemplary", evidence: "Brought canteen vendors and student reps into co-ownership early." },
        { dimension: "Decision Quality", score: 82, level: "Strong", evidence: "Balanced budget runway against trust and measurable sustainability KPIs." },
      ],
      strengths: ["Collaboration (90/100 — Exemplary)", "Problem Solving (88/100 — Exemplary)"],
      developmentAreas: ["Deepen Decision Quality by explicitly modeling downside maintenance cost."],
      recommendations: ["Try Workplace Conflict to apply collaborative instincts under emotional pressure."],
      reasoningSamples: [
        "A 30-day pilot respects vendor margins while letting students test the deposit workflow before full rollout.",
      ],
      evaluatorType: "facilitator_reviewed",
      facilitatorFeedback: "Excellent stakeholder empathy! Your written rationale clearly weighed vendor survival alongside campus green targets.",
      approvedByFacilitator: true,
      aiSummary: "Alya showed strong systems thinking and inclusive rollout planning during Sustainable Campus.",
      completedAt: "2026-12-14T10:30:00Z",
    },
    {
      id: "eval_seed_2",
      userId: "usr_student",
      userName: "Alya Pratama",
      gameSlug: "job-interview",
      gameTitle: "Job Interview",
      gameplayType: "roleplay",
      overallScore: 78,
      xpEarned: 245,
      dimensions: [
        { dimension: "Communication", score: 82, level: "Strong", evidence: "Clear, polite tone with concise summaries." },
        { dimension: "Critical Thinking", score: 77, level: "Strong", evidence: "Addressed follow-up priority trade-offs logically." },
        { dimension: "Reflection", score: 75, level: "Proficient", evidence: "Described project lesson clearly; quantify outcome next time." },
        { dimension: "Decision Quality", score: 78, level: "Strong", evidence: "Proposed reasonable quality-vs-speed compromise." },
      ],
      strengths: ["Communication (82/100 — Strong)"],
      developmentAreas: ["Strengthen Reflection by adding measurable outcomes to STAR answers."],
      recommendations: ["Replay Job Interview at Advanced difficulty focusing on metrics and impact."],
      reasoningSamples: [
        "When our deadline slipped, I aligned the team on core user flows first and documented risks for our mentor.",
      ],
      evaluatorType: "ai_assisted",
      approvedByFacilitator: false,
      aiSummary: "Confident, structured interview presence. Adding specific numbers to project results will lift impact significantly.",
      completedAt: "2026-12-17T15:10:00Z",
    },
    {
      id: "eval_seed_3",
      userId: "usr_student_2",
      userName: "Nadia Kusuma",
      gameSlug: "workplace-conflict",
      gameTitle: "Workplace Conflict",
      gameplayType: "scenario",
      overallScore: 81,
      xpEarned: 260,
      dimensions: [
        { dimension: "Communication", score: 84, level: "Strong", evidence: "Moved public tension to calm 1-on-1 alignment." },
        { dimension: "Leadership", score: 80, level: "Strong", evidence: "Facilitated fair scope trade-off." },
        { dimension: "Collaboration", score: 82, level: "Strong", evidence: "Kept both teams accountable without blame." },
        { dimension: "Reflection", score: 78, level: "Strong", evidence: "Identified preventive checklist habit." },
      ],
      strengths: ["Communication (84/100 — Strong)"],
      developmentAreas: ["Practice framing Executive Beta updates proactively."],
      recommendations: ["Try Crisis Management in multiplayer mode."],
      reasoningSamples: ["De-escalating privately protects psychological safety for junior teammates watching the thread."],
      evaluatorType: "ai_assisted",
      approvedByFacilitator: false,
      aiSummary: "Calm conflict mediation demonstrating awareness of team dynamics.",
      completedAt: "2026-12-16T11:45:00Z",
    },
  ];

  const skillProfiles: SkillProfileSnapshot[] = [
    {
      userId: "usr_student",
      skills: {
        communication: 82,
        collaboration: 88,
        leadership: 74,
        critical_thinking: 79,
        problem_solving: 85,
        creativity: 81,
        decision_making: 80,
        adaptability: 76,
        emotional_awareness: 78,
        professional_readiness: 83,
      },
      history: [
        { date: "Sep", communication: 64, collaboration: 68, leadership: 58, critical_thinking: 62, problem_solving: 66, decision_making: 61 },
        { date: "Oct", communication: 70, collaboration: 74, leadership: 63, critical_thinking: 69, problem_solving: 72, decision_making: 68 },
        { date: "Nov", communication: 76, collaboration: 81, leadership: 69, critical_thinking: 74, problem_solving: 79, decision_making: 74 },
        { date: "Dec", communication: 82, collaboration: 88, leadership: 74, critical_thinking: 79, problem_solving: 85, decision_making: 80 },
      ],
    },
  ];

  const goals: DevelopmentGoal[] = [
    {
      id: "goal_1",
      userId: "usr_student",
      title: "Master STAR stories with measurable metrics",
      targetSkill: "communication",
      recommendedGameSlug: "job-interview",
      targetScore: 90,
      currentScore: 82,
      dueDate: "2027-01-15",
      status: "in_progress",
      notes: "Complete 2 interviews at Intermediate & Advanced difficulty.",
      createdAt: "2026-12-01T09:00:00Z",
    },
    {
      id: "goal_2",
      userId: "usr_student",
      title: "Lead a high-pressure multiplayer crisis response",
      targetSkill: "leadership",
      recommendedGameSlug: "crisis-management",
      targetScore: 85,
      currentScore: 74,
      dueDate: "2027-01-30",
      status: "in_progress",
      notes: "Volunteer as Incident Commander in cohort session.",
      createdAt: "2026-12-10T09:00:00Z",
    },
  ];

  const assessmentResults: AssessmentSubmission[] = [
    {
      id: "asr_seed_1",
      userId: "usr_student",
      assessmentId: "asm_soft_skills",
      assessmentSlug: "soft-skills-inventory",
      category: "soft_skills",
      isPrivate: false,
      overallScore: 80,
      dimensionScores: {
        Communication: 80,
        Collaboration: 88,
        Leadership: 72,
        "Critical Thinking": 78,
        "Problem Solving": 84,
        Adaptability: 78,
      },
      summary: "Strong collaborative foundation; focus next on confident leadership under ambiguity.",
      submittedAt: "2026-12-10T11:30:00Z",
    },
  ];

  const subscriptions: SubscriptionRecord[] = [
    {
      id: "sub_1",
      institutionId: "inst_und",
      institutionName: "Universitas Nusantara Digital",
      plan: "campus",
      seats: 600,
      usedSeats: 500,
      monthlyPriceUsd: 790,
      status: "active",
      renewalDate: "2027-09-01",
    },
    {
      id: "sub_2",
      institutionId: "inst_ith",
      institutionName: "Institut Teknologi Harapan",
      plan: "enterprise",
      seats: 1200,
      usedSeats: 766,
      monthlyPriceUsd: 1650,
      status: "active",
      renewalDate: "2027-08-10",
    },
    {
      id: "sub_3",
      institutionId: "inst_scb",
      institutionName: "SMA Cendekia Bangsa",
      plan: "starter",
      seats: 250,
      usedSeats: 203,
      monthlyPriceUsd: 290,
      status: "trial",
      renewalDate: "2027-01-15",
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: "aud_1",
      actorId: "usr_admin",
      actorName: "Bima Santoso",
      actorRole: "super_admin",
      action: "GAME_PUBLISHED",
      targetType: "game",
      targetId: "career-journey",
      details: "Published digital virtual board game Career Journey v1.2",
      timestamp: "2026-12-08T16:00:00Z",
    },
    {
      id: "aud_2",
      actorId: "usr_facilitator",
      actorName: "Dr. Raka Wijaya",
      actorRole: "facilitator",
      action: "EVALUATION_APPROVED",
      targetType: "evaluation",
      targetId: "eval_seed_1",
      details: "Reviewed and approved Sustainable Campus evaluation for Alya Pratama",
      timestamp: "2026-12-14T11:05:00Z",
    },
    {
      id: "aud_3",
      actorId: "usr_facilitator",
      actorName: "Dr. Raka Wijaya",
      actorRole: "facilitator",
      action: "SESSION_CREATED",
      targetType: "session",
      targetId: "CRJ202",
      details: "Created multiplayer lobby Career Readiness Workshop — Group A",
      timestamp: "2026-12-19T02:58:00Z",
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: "notif_1",
      userId: "usr_student",
      title: "Multiplayer Room Ready",
      message: "Dr. Raka Wijaya invited Cohort 2026-A to join Career Journey (Room CRJ202).",
      type: "invite",
      read: false,
      href: "/multiplayer/sess_demo_career",
      createdAt: "2026-12-19T03:00:00Z",
    },
    {
      id: "notif_2",
      userId: "usr_student",
      title: "Evaluation Reviewed",
      message: "Your Sustainable Campus reflection received facilitator feedback (86/100).",
      type: "success",
      read: false,
      href: "/history",
      createdAt: "2026-12-14T11:05:00Z",
    },
  ];

  return {
    users,
    institutions,
    customGames: [],
    sessions,
    evaluations,
    skillProfiles,
    goals,
    assessmentResults,
    subscriptions,
    auditLogs,
    notifications,
    achievements: {
      usr_student: createInitialAchievements(2, 7),
    },
  };
}

let memoryStore: SkilloraStore | null = null;

export function readStore(): SkilloraStore {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      memoryStore = JSON.parse(raw) as SkilloraStore;
      return memoryStore;
    }
  } catch {
    // Re-seed if file unreadable
  }
  const seeded = buildSeedStore();
  writeStore(seeded);
  return seeded;
}

export function writeStore(store: SkilloraStore): void {
  memoryStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Serverless read-only fallback keeps memoryStore active
  }
}

export function getAllGames(store?: SkilloraStore): GameItem[] {
  const s = store ?? readStore();
  const all = [...DEMO_GAMES, ...s.customGames];
  const seen = new Set<string>();
  return all.filter((g) => {
    const key = g.slug.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getOrCreateSkillProfile(store: SkilloraStore, userId: string): SkillProfileSnapshot {
  let profile = store.skillProfiles.find((p) => p.userId === userId);
  if (!profile) {
    profile = {
      userId,
      skills: {
        communication: 68,
        collaboration: 70,
        leadership: 62,
        critical_thinking: 66,
        problem_solving: 68,
        creativity: 65,
        decision_making: 64,
        adaptability: 67,
        emotional_awareness: 66,
        professional_readiness: 65,
      },
      history: [
        { date: "Start", communication: 68, collaboration: 70, leadership: 62, critical_thinking: 66, problem_solving: 68, decision_making: 64 },
      ],
    };
    store.skillProfiles.push(profile);
  }
  return profile;
}

export function applyEvaluationToSkillProfile(
  store: SkilloraStore,
  userId: string,
  evaluation: EvaluationRecord
): void {
  const profile = getOrCreateSkillProfile(store, userId);
  const mapDimensionToSkill: Record<string, SkillKey> = {
    "Decision Quality": "decision_making",
    "Critical Thinking": "critical_thinking",
    Communication: "communication",
    Collaboration: "collaboration",
    Leadership: "leadership",
    "Problem Solving": "problem_solving",
    Adaptability: "adaptability",
    Creativity: "creativity",
    Reflection: "emotional_awareness",
  };

  for (const dim of evaluation.dimensions) {
    const key = mapDimensionToSkill[dim.dimension];
    if (key) {
      const prev = profile.skills[key] ?? 65;
      profile.skills[key] = Math.round(prev * 0.65 + dim.score * 0.35);
    }
  }
  profile.skills.professional_readiness = Math.round(
    (profile.skills.communication + profile.skills.collaboration + profile.skills.decision_making + profile.skills.adaptability) / 4
  );

  const label = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date());
  profile.history.push({
    date: label,
    communication: profile.skills.communication,
    collaboration: profile.skills.collaboration,
    leadership: profile.skills.leadership,
    critical_thinking: profile.skills.critical_thinking,
    problem_solving: profile.skills.problem_solving,
    decision_making: profile.skills.decision_making,
  });
  if (profile.history.length > 10) {
    profile.history = profile.history.slice(-10);
  }
}

export function logAudit(
  store: SkilloraStore,
  params: Omit<AuditLog, "id" | "timestamp">
): void {
  store.auditLogs.unshift({
    id: generateId("aud"),
    ...params,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 200) {
    store.auditLogs = store.auditLogs.slice(0, 200);
  }
}
