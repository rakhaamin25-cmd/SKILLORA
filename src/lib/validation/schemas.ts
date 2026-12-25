import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  role: z.enum(["student", "facilitator", "institution"]).default("student"),
  institutionCode: z.string().max(24).optional(),
});

export const createSessionSchema = z.object({
  gameSlug: z.string().min(1),
  title: z.string().min(3).max(120),
  mode: z.enum(["individual", "multiplayer"]).default("multiplayer"),
  maxParticipants: z.number().int().min(1).max(30).default(6),
  durationMinutes: z.number().int().min(5).max(120).default(30),
  teamCount: z.number().int().min(0).max(6).optional(),
});

export const joinSessionSchema = z.object({
  roomCode: z.string().trim().min(4).max(10),
  assignedRole: z.string().max(60).optional(),
});

export const roleplayTurnSchema = z.object({
  gameSlug: z.string().min(1),
  jobRole: z.string().min(2).max(100).default("Product Designer Intern"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
  messages: z.array(
    z.object({
      sender: z.enum(["user", "character", "system"]),
      senderName: z.string(),
      content: z.string().max(3000),
      timestamp: z.string(),
    })
  ),
  userMessage: z.string().trim().min(2, "Please enter a response").max(2000),
});

export const createMissionSchema = z.object({
  title: z.string().min(3).max(100),
  subtitle: z.string().min(5).max(160),
  description: z.string().min(15).max(1200),
  category: z.string().min(2).max(40),
  gameplayType: z.enum(["scenario", "roleplay", "board_game", "quiz"]).default("scenario"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
  mode: z.enum(["individual", "multiplayer", "both"]).default("both"),
  durationMinutes: z.number().int().min(5).max(120).default(20),
  maxPlayers: z.number().int().min(1).max(20).default(6),
  skills: z.array(z.string()).min(1).max(6),
  learningObjectives: z.array(z.string()).min(1).max(6),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  stages: z.array(z.any()).optional(),
  rubric: z.array(z.any()).optional(),
  coverImageUrl: z.string().max(3000000).optional(),
  xpPerCorrect: z.number().int().min(0).max(1000).optional(),
  roleplayConfig: z.object({
    role: z.string().min(2).max(100),
    opening: z.string().min(5).max(600),
    prompts: z.array(z.string().min(5).max(500)).min(1).max(30),
  }).optional(),
  quizQuestions: z.array(z.object({
    id: z.string().min(1),
    prompt: z.string().min(5).max(500),
    options: z.array(z.string().min(1).max(300)).min(2).max(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().min(3).max(600),
    seconds: z.number().int().min(5).max(120),
    imageUrl: z.string().max(3000000).optional(),
    type: z.enum(["multiple_choice", "true_false", "multiple_select", "matching", "ordering", "scenario"]).optional(),
    correctIndices: z.array(z.number().int().min(0).max(3)).optional(),
    matchPrompts: z.array(z.string().min(1).max(300)).optional(),
    correctOrder: z.array(z.number().int().min(0).max(3)).optional(),
  })).max(100).optional(),
});

export const createGoalSchema = z.object({
  title: z.string().min(3).max(120),
  targetSkill: z.string().min(2),
  targetScore: z.number().int().min(50).max(100).default(85),
  dueDate: z.string().min(8),
  recommendedGameSlug: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const evaluationReviewSchema = z.object({
  evaluationId: z.string().min(1),
  facilitatorFeedback: z.string().min(5).max(2000),
  overallScore: z.number().min(0).max(100).optional(),
  approvedByFacilitator: z.boolean().default(true),
});

// Simple in-memory rate limiter for sensitive API endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests = 45, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}
