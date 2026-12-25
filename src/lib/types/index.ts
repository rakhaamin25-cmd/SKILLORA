export type UserRole = "student" | "facilitator" | "institution" | "super_admin";

export type GameplayType = "scenario" | "roleplay" | "board_game" | "quiz";

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  seconds: number;
  imageUrl?: string;
  type?: "multiple_choice" | "true_false" | "multiple_select" | "matching" | "ordering" | "scenario";
  correctIndices?: number[];
  matchPrompts?: string[];
  correctOrder?: number[];
  /** Primary competency tested by this question */
  competency?: EvaluationDimension;
  /** Optional multi-competency weights (e.g. { Communication: 0.6, Leadership: 0.4 }) */
  competencyWeights?: Partial<Record<EvaluationDimension, number>>;
  /** Graded competency impact scores (0-100) per option index for partial-credit differentiation */
  optionImpacts?: Partial<Record<EvaluationDimension, number>>[];
}

export type QuizAnswer = number | number[];

export interface QuizTimingRecord {
  /** Seconds taken to answer this question */
  elapsedSeconds: number;
  /** Total time allowed for this question */
  limitSeconds: number;
}

export type GameDifficulty = "beginner" | "intermediate" | "advanced";

export type GameMode = "individual" | "multiplayer" | "both";

export type SessionStatus = "waiting" | "active" | "paused" | "completed" | "cancelled";

export type EvaluationDimension =
  | "Decision Quality"
  | "Critical Thinking"
  | "Communication"
  | "Collaboration"
  | "Leadership"
  | "Problem Solving"
  | "Adaptability"
  | "Creativity"
  | "Reflection";

export type SkillKey =
  | "communication"
  | "collaboration"
  | "leadership"
  | "critical_thinking"
  | "problem_solving"
  | "creativity"
  | "decision_making"
  | "adaptability"
  | "emotional_awareness"
  | "professional_readiness";

export interface UserAccount {
  id: string;
  email: string;
  passwordHash?: string; // server-side only, stripped before sending to client
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  institutionId?: string;
  institutionName?: string;
  title?: string;
  bio?: string;
  xp: number;
  streakDays: number;
  favoriteGameSlugs: string[];
  status: "active" | "suspended";
  consentAnalytics: boolean;
  consentWellbeing: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser extends Omit<UserAccount, "passwordHash"> {}

export interface Institution {
  id: string;
  name: string;
  type: "university" | "high_school" | "vocational" | "corporate_academy";
  city: string;
  country: string;
  code: string;
  plan: "starter" | "campus" | "enterprise";
  activeStudents: number;
  activeFacilitators: number;
  programs: InstitutionProgram[];
  createdAt: string;
}

export interface InstitutionProgram {
  id: string;
  name: string;
  department: string;
  cohort: string;
  enrolledCount: number;
  completionRate: number;
  averageSkillScore: number;
  status: "active" | "planned" | "completed";
}

// =============================================================================
// SCENARIO ENGINE TYPES
// =============================================================================

export interface ResourceDelta {
  budget?: number;
  morale?: number;
  trust?: number;
  sustainability?: number;
  time?: number;
  score?: number;
}

export interface ScenarioChoice {
  id: string;
  label: string;
  description: string;
  consequenceText: string;
  nextStageId: string | null; // null means end of scenario
  resourceDelta: ResourceDelta;
  skillImpacts: Partial<Record<EvaluationDimension, number>>;
  requiresReasoning: boolean;
  reasoningPrompt?: string;
}

export interface RandomEvent {
  id: string;
  title: string;
  description: string;
  impactLabel: string;
  resourceDelta: ResourceDelta;
  triggerStageIndex: number;
}

export interface ScenarioStage {
  id: string;
  title: string;
  situation: string;
  stakeholderNote?: string;
  imageAccent?: string;
  choices: ScenarioChoice[];
}

export interface ScenarioDefinition {
  introBrief: string;
  roleTitle: string;
  initialResources: {
    budget: number;
    morale: number;
    trust: number;
    sustainability: number;
    time: number;
  };
  resourceLabels: {
    budget: string;
    morale: string;
    trust: string;
    sustainability: string;
    time: string;
  };
  stages: ScenarioStage[];
  randomEvents: RandomEvent[];
}

// =============================================================================
// ROLEPLAY SIMULATION TYPES
// =============================================================================

export interface RoleplayCharacter {
  name: string;
  role: string;
  avatarEmoji: string;
  personality: string;
  objectives: string[];
  openingMessage: string;
  contextBrief: string;
  suggestedRoles: string[];
  difficultyPrompts: Record<GameDifficulty, string>;
  evaluationFocus: EvaluationDimension[];
  fallbackQuestions: {
    triggerKeywords: string[];
    reply: string;
    coachingTip: string;
    dimensionBoost: EvaluationDimension;
  }[];
  closingPrompt: string;
  practicePrompts?: string[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "character" | "system";
  senderName: string;
  content: string;
  timestamp: string;
  coachingNote?: string;
}

// =============================================================================
// VIRTUAL BOARD GAME TYPES
// =============================================================================

export type BoardSpaceType =
  | "start"
  | "skill_challenge"
  | "team_mission"
  | "surprise_event"
  | "career_decision"
  | "finish";

export interface BoardSpace {
  index: number;
  label: string;
  type: BoardSpaceType;
  description: string;
  icon: string;
  color: string;
}

export interface BoardCard {
  id: string;
  type: "skill_challenge" | "team_mission" | "surprise_event" | "career_decision";
  title: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    outcome: string;
    points: number;
    skill: EvaluationDimension;
  }[];
  requiresJustification?: boolean;
}

export interface BoardGameDefinition {
  spaces: BoardSpace[];
  cards: BoardCard[];
  maxTurns: number;
  winCondition: string;
}

// =============================================================================
// GAME & MISSION CATALOG
// =============================================================================

export interface RubricCriterion {
  id: string;
  dimension: EvaluationDimension;
  indicator: string;
  weight: number; // percentage summing to 100
  maxScore: number;
  descriptions: {
    developing: string;
    proficient: string;
    exemplary: string;
  };
}

export interface GameItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  gameplayType: GameplayType;
  difficulty: GameDifficulty;
  mode: GameMode;
  durationMinutes: number;
  minPlayers: number;
  maxPlayers: number;
  skills: string[];
  learningObjectives: string[];
  instructions: string[];
  accentGradient: string;
  iconName: string;
  playsCount: number;
  averageRating: number;
  status: "published" | "draft" | "archived";
  createdBy: string;
  scenario?: ScenarioDefinition;
  roleplay?: RoleplayCharacter;
  boardGame?: BoardGameDefinition;
  quizQuestions?: QuizQuestion[];
  coverImageUrl?: string;
  xpPerCorrect?: number;
  rubric: RubricCriterion[];
  updatedAt: string;
}

// =============================================================================
// MULTIPLAYER & SESSION TYPES
// =============================================================================

export interface SessionParticipant {
  userId: string;
  fullName: string;
  role: UserRole;
  assignedRole?: string;
  teamId?: string;
  isReady: boolean;
  isConnected: boolean;
  score: number;
  contributions: number;
  position?: number; // board game position
  tokenColor?: string;
  avatarEmoji?: string;
  joinedAt: string;
}

export interface SessionTeam {
  id: string;
  name: string;
  color: string;
  score: number;
  stageIndex: number;
  submissionStatus: "pending" | "submitted" | "reviewed";
  latestSubmission?: string;
}

export interface SessionEvent {
  id: string;
  type: "system" | "choice" | "dice_roll" | "card_draw" | "team_submission" | "chat" | "observation" | "intervention";
  actorId: string;
  actorName: string;
  message: string;
  payload?: Record<string, unknown>;
  timestamp: string;
}

export interface GameSession {
  id: string;
  roomCode: string;
  gameId: string;
  gameSlug: string;
  gameTitle: string;
  gameplayType: GameplayType;
  hostId: string;
  hostName: string;
  title: string;
  mode: "individual" | "multiplayer";
  status: SessionStatus;
  maxParticipants: number;
  durationMinutes: number;
  startedAt?: string;
  endedAt?: string;
  endsAt?: string;
  currentTurnUserId?: string;
  activeCard?: BoardCard | null;
  lastDiceRoll?: number | null;
  currentStageId?: string | null;
  sharedResources?: {
    budget: number;
    morale: number;
    trust: number;
    sustainability: number;
    time: number;
  };
  participants: SessionParticipant[];
  teams: SessionTeam[];
  events: SessionEvent[];
  observationNotes: {
    id: string;
    facilitatorName: string;
    note: string;
    teamId?: string;
    timestamp: string;
  }[];
  createdAt: string;
  updatedAt: string;
  quizAnswers?: Record<string, Record<string, QuizAnswer>>;
}

// =============================================================================
// EVALUATION, SKILLS & HISTORY
// =============================================================================

export interface DimensionScore {
  dimension: EvaluationDimension;
  score: number; // 0-100
  level: "Developing" | "Proficient" | "Strong" | "Exemplary";
  evidence: string;
  /** Objective score component (choices / quiz accuracy weighted per option) */
  objectiveScore?: number;
  /** Written reasoning rubric score component for this dimension */
  reasoningScore?: number;
  /** How many decision nodes / questions directly measured this competency */
  observedCount?: number;
  /** Actionable feedback specific to this competency */
  specificFeedback?: string;
}

export interface ReasoningRubricBreakdown {
  clarity: number; // Kejelasan Argumen (0-100)
  impactAnalysis: number; // Analisis Dampak (0-100)
  riskMitigation: number; // Mitigasi Risiko (0-100)
  average: number; // Weighted average of the 3 indicators
  objectiveWeight: number; // e.g. 0.55
  reasoningWeight: number; // e.g. 0.45
  wordCount: number;
  notes: string[];
}

export interface QuizEvaluationMetrics {
  correct: number;
  incorrect: number;
  accuracy: number;
  basePoints: number;
  timeBonus: number;
  streakBonus: number;
  totalPoints: number;
  maxStreak: number;
  avgResponseSeconds?: number;
}

export interface EvaluationRecord {
  id: string;
  sessionId?: string;
  userId: string;
  userName: string;
  gameSlug: string;
  gameTitle: string;
  gameplayType: GameplayType;
  overallScore: number; // 0-100
  xpEarned: number;
  dimensions: DimensionScore[];
  strengths: string[];
  developmentAreas: string[];
  recommendations: string[];
  reasoningSamples: string[];
  reasoningRubric?: ReasoningRubricBreakdown;
  quizMetrics?: QuizEvaluationMetrics;
  evaluatorType: "rule_based" | "ai_assisted" | "facilitator_reviewed";
  facilitatorFeedback?: string;
  approvedByFacilitator: boolean;
  aiSummary?: string;
  completedAt: string;
}

export interface SkillProfileSnapshot {
  userId: string;
  skills: Record<SkillKey, number>;
  history: {
    date: string;
    communication: number;
    collaboration: number;
    leadership: number;
    critical_thinking: number;
    problem_solving: number;
    decision_making: number;
  }[];
}

export interface DevelopmentGoal {
  id: string;
  userId: string;
  title: string;
  targetSkill: SkillKey;
  recommendedGameSlug?: string;
  targetScore: number;
  currentScore: number;
  dueDate: string;
  status: "in_progress" | "completed";
  notes?: string;
  createdAt: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "simulation" | "collaboration" | "assessment" | "streak" | "mastery";
  xpBonus: number;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number; // 0-100
}

// =============================================================================
// ASSESSMENTS & PRIVATE WELLBEING
// =============================================================================

export type AssessmentCategory = "cognitive" | "soft_skills" | "self_awareness" | "wellbeing";

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  subLabel?: string;
  type: "likert" | "choice" | "reflection" | "mood";
  dimension: string;
  options?: { value: string; label: string; score: number }[];
}

export interface AssessmentDefinition {
  id: string;
  slug: string;
  title: string;
  category: AssessmentCategory;
  description: string;
  transparencyNotice: string;
  durationMinutes: number;
  isPrivate: boolean;
  questions: AssessmentQuestion[];
}

export interface AssessmentSubmission {
  id: string;
  userId: string;
  assessmentId: string;
  assessmentSlug: string;
  category: AssessmentCategory;
  isPrivate: boolean;
  overallScore?: number;
  dimensionScores: Record<string, number>;
  reflectionText?: string;
  moodLevel?: string;
  stressLevel?: number;
  summary: string;
  submittedAt: string;
}

// =============================================================================
// ADMIN, SUBSCRIPTIONS & AUDIT LOGS
// =============================================================================

export interface SubscriptionRecord {
  id: string;
  institutionId: string;
  institutionName: string;
  plan: "starter" | "campus" | "enterprise";
  seats: number;
  usedSeats: number;
  monthlyPriceUsd: number;
  status: "active" | "trial" | "past_due";
  renewalDate: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "invite";
  read: boolean;
  href?: string;
  createdAt: string;
}
