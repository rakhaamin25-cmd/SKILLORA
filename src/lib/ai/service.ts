import type { ChatMessage, GameDifficulty, RoleplayCharacter } from "@/lib/types";

export interface RoleplayResponse {
  reply: string;
  coachingNote: string;
  providerUsed: "openai" | "gemini" | "fallback";
  dimensionSignals: {
    clarity: number;
    relevance: number;
    structure: number;
    professionalism: number;
  };
}

function scoreUserTurn(text: string): RoleplayResponse["dimensionSignals"] {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();
  const hasStarSignal =
    /(situation|task|action|result|when i|i decided|i led|i built|outcome|impact|percent|%|team|improved|learned|situasi|tugas|tindakan|hasil|dampak|tim|belajar|saya)/i.test(
      lower
    );
  const clarity = Math.max(45, Math.min(96, 58 + (words >= 18 ? 20 : words >= 8 ? 10 : 0) + (text.includes(".") ? 10 : 0)));
  const relevance = Math.max(48, Math.min(96, 60 + (hasStarSignal ? 24 : 6)));
  const structure = Math.max(45, Math.min(95, 55 + (words >= 28 ? 24 : words >= 14 ? 14 : 0) + (text.includes(",") ? 8 : 0)));
  const professionalism = Math.max(55, Math.min(97, 74 + (/(thank|appreciate|collaborat|stakeholder|respect|feedback|growth|terima kasih|kolaborasi|menghargai|umpan balik|tim)/i.test(lower) ? 18 : 6)));
  return { clarity, relevance, structure, professionalism };
}

function runFallbackRoleplay(
  character: RoleplayCharacter,
  userMessage: string,
  turnCount: number
): RoleplayResponse {
  const lower = userMessage.toLowerCase();
  const signals = scoreUserTurn(userMessage);

  if (character.practicePrompts?.length) {
    const reply = character.practicePrompts[turnCount - 1] ?? character.closingPrompt;
    const branch = character.fallbackQuestions.find((item) =>
      item.triggerKeywords.some((keyword) => lower.includes(keyword.toLowerCase())));
    return {
      reply: branch && turnCount % 2 === 0 && turnCount <= character.practicePrompts.length
        ? `${branch.reply}\n\n${reply}` : reply,
      coachingNote: branch?.coachingTip ?? "Jelaskan situasi, tindakanmu, dan hasil yang dapat diamati.",
      providerUsed: "fallback", dimensionSignals: signals,
    };
  }

  if (turnCount >= 4) {
    return {
      reply: character.closingPrompt,
      coachingNote:
        "Great wrap-up stage! Ask a specific question about team goals, feedback cycles, or success metrics rather than generic perks.",
      providerUsed: "fallback",
      dimensionSignals: signals,
    };
  }

  for (const branch of character.fallbackQuestions) {
    if (branch.triggerKeywords.some((kw) => lower.includes(kw))) {
      return {
        reply: branch.reply,
        coachingNote: branch.coachingTip,
        providerUsed: "fallback",
        dimensionSignals: signals,
      };
    }
  }

  const genericFollowUps = [
    {
      reply:
        "Thanks for sharing that! Could you walk me through a concrete moment where you faced a tight deadline or unclear goal—what steps did you take and what changed as a result?",
      coachingNote: "Anchor your response with a brief Situation → Action → Result example to stand out.",
    },
    {
      reply:
        "Interesting perspective. How would you handle receiving tough constructive feedback from a teammate or manager during your first month?",
      coachingNote: "Show openness, curiosity, and one practical action you take after receiving feedback.",
    },
    {
      reply:
        "I'd love to dig one level deeper: what metric or feedback tells you that your work actually succeeded for users or stakeholders?",
      coachingNote: "Mention tangible outcomes, user satisfaction, or team efficiency improvements.",
    },
  ];
  const pick = genericFollowUps[turnCount % genericFollowUps.length];
  return {
    reply: pick.reply,
    coachingNote: pick.coachingNote,
    providerUsed: "fallback",
    dimensionSignals: signals,
  };
}

export async function generateRoleplayTurn(params: {
  character: RoleplayCharacter;
  jobRole: string;
  difficulty: GameDifficulty;
  history: ChatMessage[];
  userMessage: string;
}): Promise<RoleplayResponse> {
  const { character, jobRole, difficulty, history, userMessage } = params;
  const userTurns = history.filter((m) => m.sender === "user").length;
  const provider = (process.env.AI_PROVIDER || "fallback").toLowerCase();
  const signals = scoreUserTurn(userMessage);

  // Attempt OpenAI if explicitly configured
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are ${character.name}, ${character.role}. Personality: ${character.personality}. Interviewing candidate for: ${jobRole}. Difficulty: ${difficulty}. Guidance: ${character.difficultyPrompts[difficulty]}. Reply strictly as JSON: {"reply": "natural follow-up question under 65 words", "coachingNote": "concise practical tip under 30 words"}.`,
            },
            ...history.slice(-8).map((m) => ({
              role: m.sender === "user" ? "user" : "assistant",
              content: m.content,
            })),
            { role: "user", content: userMessage },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
        if (parsed.reply) {
          return {
            reply: String(parsed.reply),
            coachingNote: String(parsed.coachingNote || "Keep connecting your actions to measurable impact."),
            providerUsed: "openai",
            dimensionSignals: signals,
          };
        }
      }
    } catch {
      // Gracefully fall through to rule-based fallback
    }
  }

  // Attempt Gemini API if explicitly configured
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const promptText = `You are ${character.name} (${character.role}). Candidate role: ${jobRole}. Difficulty: ${difficulty}. Recent conversation:\n${history
        .slice(-6)
        .map((m) => `${m.senderName}: ${m.content}`)
        .join("\n")}\nCandidate: ${userMessage}\nRespond ONLY in valid JSON: {"reply": "...", "coachingNote": "..."}.`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const cleaned = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        if (parsed.reply) {
          return {
            reply: String(parsed.reply),
            coachingNote: String(parsed.coachingNote || "Aim for clear context, action, and outcome."),
            providerUsed: "gemini",
            dimensionSignals: signals,
          };
        }
      }
    } catch {
      // Gracefully fall through to rule-based fallback
    }
  }

  return runFallbackRoleplay(character, userMessage, userTurns);
}

export async function generateEvaluationFeedback(params: {
  userName: string;
  gameTitle: string;
  overallScore: number;
  reasoningSamples: string[];
}): Promise<{ summary: string; providerUsed: "openai" | "gemini" | "fallback" }> {
  const { userName, gameTitle, overallScore, reasoningSamples } = params;
  const provider = (process.env.AI_PROVIDER || "fallback").toLowerCase();

  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: `Write a supportive, practical 2-sentence facilitator feedback draft for ${userName} who scored ${overallScore}/100 in "${gameTitle}". Their reasoning samples: ${reasoningSamples.join(" | ").slice(0, 600)}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const summary = data.choices?.[0]?.message?.content?.trim();
        if (summary) return { summary, providerUsed: "openai" };
      }
    } catch {
      // Fall through
    }
  }

  const tone =
    overallScore >= 85
      ? "demonstrated strong strategic judgment and thoughtful stakeholder balance"
      : overallScore >= 70
      ? "showed solid foundational reasoning with clear room to deepen trade-off articulation"
      : "engaged actively with the simulation and can grow rapidly by outlining stakeholder impact before deciding";

  return {
    summary: `${userName} ${tone} in ${gameTitle} (${overallScore}/100). Recommended next step: review decision trade-offs with a facilitator and apply those lessons in a multiplayer simulation.`,
    providerUsed: "fallback",
  };
}
