import type { AssessmentDefinition } from "@/lib/types";

export const ASSESSMENTS: AssessmentDefinition[] = [
  {
    id: "asm_cognitive",
    slug: "cognitive-reasoning-check",
    title: "Cognitive Reasoning Check",
    category: "cognitive",
    description:
      "Explore practical logical, numerical, verbal, and pattern reasoning through workplace-inspired micro-problems.",
    transparencyNotice:
      "Transparency Notice: This is an educational practice check, NOT a clinically valid IQ test. Formal IQ assessments require validated instruments administered by qualified psychologists.",
    durationMinutes: 12,
    isPrivate: false,
    questions: [
      {
        id: "cog_1",
        type: "choice",
        dimension: "Logical Reasoning",
        prompt:
          "All project proposals that pass Security Review move to Pilot. Team B's proposal is not in Pilot yet. Which conclusion is strictly valid?",
        options: [
          { value: "a", label: "Team B's proposal failed Security Review", score: 40 },
          { value: "b", label: "Team B's proposal has not passed Security Review yet (or is still awaiting review)", score: 100 },
          { value: "c", label: "Team B submitted late", score: 30 },
          { value: "d", label: "Security Review is canceled", score: 20 },
        ],
      },
      {
        id: "cog_2",
        type: "choice",
        dimension: "Numerical Reasoning",
        prompt:
          "A student startup reduces monthly churn from 20% to 12% across 500 active users. How many MORE users are retained after one month?",
        options: [
          { value: "a", label: "20 users", score: 40 },
          { value: "b", label: "40 users", score: 100 },
          { value: "c", label: "60 users", score: 50 },
          { value: "d", label: "80 users", score: 30 },
        ],
      },
      {
        id: "cog_3",
        type: "choice",
        dimension: "Verbal Reasoning",
        prompt:
          "Read: 'While remote collaboration expands talent reach, unclear written norms increase rework.' Which action best addresses the stated risk?",
        options: [
          { value: "a", label: "Ban remote work immediately", score: 30 },
          { value: "b", label: "Create concise shared documentation & decision-log templates", score: 100 },
          { value: "c", label: "Hire more people to redo tasks", score: 20 },
          { value: "d", label: "Eliminate all meetings without replacing clarity", score: 40 },
        ],
      },
      {
        id: "cog_4",
        type: "choice",
        dimension: "Pattern Recognition",
        prompt:
          "Weekly simulation completion trend: 12 → 18 → 27 → 39 → ? Which next number best continues the growing increment pattern (+6, +9, +12, ...)?",
        options: [
          { value: "a", label: "48", score: 40 },
          { value: "b", label: "51", score: 50 },
          { value: "c", label: "54", score: 100 },
          { value: "d", label: "60", score: 35 },
        ],
      },
    ],
  },
  {
    id: "asm_soft_skills",
    slug: "soft-skills-inventory",
    title: "Soft Skills Readiness Profile",
    category: "soft_skills",
    description:
      "Evaluate your current confidence and habits across six workplace competencies to personalize your recommended simulations.",
    transparencyNotice:
      "Transparency Notice: Scores reflect your current self-reported habits to guide growth plans—never a permanent judgment of your capability.",
    durationMinutes: 8,
    isPrivate: false,
    questions: [
      { id: "ss_1", type: "likert", dimension: "Communication", prompt: "I adapt my explanation clearly when speaking with technical and non-technical audiences." },
      { id: "ss_2", type: "likert", dimension: "Collaboration", prompt: "I actively invite quieter teammates to share ideas before finalizing a group decision." },
      { id: "ss_3", type: "likert", dimension: "Leadership", prompt: "I take ownership when plans slip rather than shifting blame to others." },
      { id: "ss_4", type: "likert", dimension: "Critical Thinking", prompt: "I pause to check assumptions and evidence before choosing an appealing option." },
      { id: "ss_5", type: "likert", dimension: "Problem Solving", prompt: "I break messy, unfamiliar problems into small testable experiments." },
      { id: "ss_6", type: "likert", dimension: "Adaptability", prompt: "When priorities shift unexpectedly, I re-focus calmly on what can be controlled next." },
    ],
  },
  {
    id: "asm_self_awareness",
    slug: "self-awareness-reflection",
    title: "Self-Awareness & Career Goals",
    category: "self_awareness",
    description:
      "Identify your core strengths, honest growth edges, and a meaningful skill milestone for the next 30 days.",
    transparencyNotice:
      "Private Reflection: Your written answers are visible only to you and are excluded from institutional performance rankings.",
    durationMinutes: 10,
    isPrivate: true,
    questions: [
      {
        id: "sa_1",
        type: "reflection",
        dimension: "Strength Identification",
        prompt: "Describe one recent moment where a team or peer relied on your strength. What exactly did you do?",
      },
      {
        id: "sa_2",
        type: "reflection",
        dimension: "Development Area",
        prompt: "Which real-life workplace situation still makes you hesitate or feel underprepared?",
      },
      {
        id: "sa_3",
        type: "reflection",
        dimension: "Personal Goal",
        prompt: "What one concrete habit will you practice across your next 3 SKILLORA simulations?",
      },
    ],
  },
  {
    id: "asm_wellbeing",
    slug: "wellbeing-check-in",
    title: "Optional Wellbeing Check-in",
    category: "wellbeing",
    description:
      "A voluntary, private pause to check in with your energy, stress level, and personal reflection alongside supportive resources.",
    transparencyNotice:
      "STRICT PRIVACY: This check-in is completely voluntary, does NOT diagnose mental health conditions, and is strictly separated from facilitator and institutional reports.",
    durationMinutes: 5,
    isPrivate: true,
    questions: [
      {
        id: "wb_mood",
        type: "mood",
        dimension: "Current Mood",
        prompt: "How are you feeling overall today?",
        options: [
          { value: "energized", label: "Energized & Focused", score: 5 },
          { value: "steady", label: "Calm & Steady", score: 4 },
          { value: "tired", label: "A Bit Tired", score: 3 },
          { value: "overwhelmed", label: "Stressed / Overwhelmed", score: 2 },
        ],
      },
      {
        id: "wb_stress",
        type: "likert",
        dimension: "Workload Pressure",
        prompt: "My current study/project workload feels manageable right now (1 = Very Overwhelmed, 5 = Very Manageable).",
      },
      {
        id: "wb_note",
        type: "reflection",
        dimension: "Personal Reflection",
        prompt: "Optional: Write a quick note to yourself about what would support your energy this week.",
      },
    ],
  },
];

export const WELLBEING_RESOURCES = [
  {
    title: "2-Minute Box Breathing Reset",
    description: "Inhale 4s · Hold 4s · Exhale 4s · Hold 4s before high-pressure meetings or interviews.",
    category: "Quick Reset",
  },
  {
    title: "Workload Triage Matrix",
    description: "Separate urgent-and-important tasks from noisy obligations; share blockers early with teammates.",
    category: "Study Balance",
  },
  {
    title: "Campus Counseling & Peer Support",
    description: "If stress persists for weeks, reach out to your university counseling center or a trusted mentor—seeking support is a strength.",
    category: "Support Network",
  },
];
