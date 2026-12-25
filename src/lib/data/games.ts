import type { GameItem } from "@/lib/types";
import { createDefaultRubric } from "./rubrics";
import { arenaQuizBank, quizBank } from "./quiz-banks";
import { localizeDemoGame } from "./localized-games";
import { addDemoPractice } from "./demo-practice";

const BASE_GAMES: GameItem[] = [
  {
    id: "game_sustainable_campus",
    slug: "sustainable-campus",
    title: "Sustainable Campus",
    subtitle: "Balance budget, student morale, trust, and environmental impact.",
    description:
      "Lead a student-faculty taskforce to reduce single-use waste and energy consumption across your university campus. Every policy choice triggers realistic stakeholder reactions, resource trade-offs, and unexpected operational disruptions.",
    category: "Sustainability",
    gameplayType: "scenario",
    difficulty: "intermediate",
    mode: "both",
    durationMinutes: 20,
    minPlayers: 1,
    maxPlayers: 6,
    skills: ["Problem Solving", "Creativity", "Collaboration", "Decision Making"],
    learningObjectives: [
      "Evaluate competing stakeholder priorities across students, vendors, and leadership.",
      "Justify resource allocation decisions with measurable reasoning.",
      "Adapt implementation plans when unexpected supply or budget shocks arise.",
    ],
    instructions: [
      "Monitor your 5 live campus indicators: Budget, Morale, Trust, Sustainability, and Time.",
      "At each stage, pick a strategic action and explain your reasoning in writing.",
      "Respond thoughtfully to unexpected events—your rationale counts directly in the evaluation rubric.",
      "Complete the mission to unlock your competency breakdown and personalized recommendations.",
    ],
    accentGradient: "from-[#2FA884] to-[#176850]",
    iconName: "Leaf",
    playsCount: 1284,
    averageRating: 4.9,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-01T08:00:00Z",
    rubric: createDefaultRubric(["Problem Solving", "Creativity", "Collaboration", "Decision Quality"]),
    scenario: {
      roleTitle: "Campus Sustainability Taskforce Lead",
      introBrief:
        "Your university rector challenged your team to cut campus plastic waste by 45% and lower peak electricity usage within one semester—without alienating busy students or overloading local canteen vendors.",
      initialResources: {
        budget: 75,
        morale: 70,
        trust: 68,
        sustainability: 38,
        time: 100,
      },
      resourceLabels: {
        budget: "Budget",
        morale: "Morale",
        trust: "Trust",
        sustainability: "Green Index",
        time: "Timeline",
      },
      randomEvents: [
        {
          id: "evt_vendor_strike",
          title: "Surprise Event: Vendor Packaging Shortage",
          description:
            "The regional supplier of biodegradable containers faces a 2-week shipping delay. Canteen owners are worried about losing lunch revenue.",
          impactLabel: "Budget -8, Morale -6, Timeline -8",
          resourceDelta: { budget: -8, morale: -6, time: -8 },
          triggerStageIndex: 1,
        },
        {
          id: "evt_viral_reel",
          title: "Surprise Event: Student Video Goes Viral",
          description:
            "A student club shares a behind-the-scenes reel showing overflowing recycling bins mixed together. Campus social media erupts asking for accountability.",
          impactLabel: "Trust -10, Sustainability -5",
          resourceDelta: { trust: -10, sustainability: -5 },
          triggerStageIndex: 2,
        },
      ],
      stages: [
        {
          id: "sc_stage_1",
          title: "Stage 1: Launch Strategy",
          situation:
            "Day 1 of your campaign. Canteen vendors say reusable containers cost too much upfront, while student activists demand an immediate plastic ban starting Monday.",
          stakeholderNote: "Canteen Association: 'If costs jump suddenly, we have to raise meal prices by 20%.'",
          choices: [
            {
              id: "sc_1_a",
              label: "Enforce an immediate campus-wide single-use plastic ban",
              description: "Send a bold policy memo banning disposable cups and containers starting next week.",
              consequenceText:
                "Environmental metrics improve sharply right away, yet unprepared vendors panic and student satisfaction dips due to higher meal prices and long queues.",
              nextStageId: "sc_stage_2_tension",
              resourceDelta: { budget: -5, morale: -16, trust: -12, sustainability: 24, time: -10 },
              skillImpacts: { "Decision Quality": 62, "Collaboration": 48, "Problem Solving": 60 },
              requiresReasoning: true,
              reasoningPrompt: "Why did you prioritize immediate impact over vendor transition time, and how would you mitigate pushback?",
            },
            {
              id: "sc_1_b",
              label: "Co-design a 30-day deposit-return container pilot",
              description: "Partner with 3 popular canteens and student volunteers to subsidize washable containers with a small refundable deposit.",
              consequenceText:
                "Vendors feel respected and co-own the workflow. You spend more budget upfront, but trust grows and students quickly adopt the habit.",
              nextStageId: "sc_stage_2_pilot",
              resourceDelta: { budget: -18, morale: 10, trust: 14, sustainability: 18, time: -15 },
              skillImpacts: { "Collaboration": 92, "Problem Solving": 88, "Creativity": 84, "Decision Quality": 86 },
              requiresReasoning: true,
              reasoningPrompt: "What makes this pilot scalable, and how will you measure success before expanding campus-wide?",
            },
            {
              id: "sc_1_c",
              label: "Run a creative BYO (Bring Your Own) tumbler & bowl festival",
              description: "Launch discounts, stamp cards, and peer ambassador challenges without formal mandates yet.",
              consequenceText:
                "Energy and morale soar on campus, though adoption drops sharply during exam weeks unless paired with operational infrastructure.",
              nextStageId: "sc_stage_2_pilot",
              resourceDelta: { budget: -10, morale: 16, trust: 8, sustainability: 12, time: -12 },
              skillImpacts: { "Creativity": 90, "Communication": 86, "Problem Solving": 70 },
              requiresReasoning: true,
              reasoningPrompt: "How will you sustain behavior change once the initial festival excitement fades?",
            },
          ],
        },
        {
          id: "sc_stage_2_tension",
          title: "Stage 2: Managing Stakeholder Pushback",
          situation:
            "After the sudden ban, two popular stalls threatened to leave campus and student forums are criticizing the taskforce for not listening.",
          stakeholderNote: "Dean of Students: 'Please restore stability before Friday's board briefing.'",
          choices: [
            {
              id: "sc_2t_a",
              label: "Host an open town hall and create a hardship micro-grant",
              description: "Acknowledge the rollout gap openly, co-write revised deadlines, and fund vendor starter kits.",
              consequenceText:
                "Your humility earns back significant trust. Vendors agree to stay, and student volunteers offer to run wash stations.",
              nextStageId: "sc_stage_3",
              resourceDelta: { budget: -16, morale: 14, trust: 18, sustainability: 4, time: -15 },
              skillImpacts: { "Leadership": 88, "Collaboration": 86, "Adaptability": 88 },
              requiresReasoning: true,
              reasoningPrompt: "What accountability commitment will you communicate so stakeholders know their voice matters?",
            },
            {
              id: "sc_2t_b",
              label: "Double down on fines for non-compliant stalls",
              description: "Enforce strict compliance rules to preserve policy credibility.",
              consequenceText:
                "Compliance holds superficially, yet morale plunges and vendors find loopholes off-campus.",
              nextStageId: "sc_stage_3",
              resourceDelta: { budget: 6, morale: -18, trust: -16, sustainability: 6, time: -10 },
              skillImpacts: { "Decision Quality": 45, "Collaboration": 38, "Leadership": 44 },
              requiresReasoning: true,
              reasoningPrompt: "What long-term cultural risk comes with enforcing compliance through penalties alone?",
            },
          ],
        },
        {
          id: "sc_stage_2_pilot",
          title: "Stage 2: Scaling & Infrastructure",
          situation:
            "Your initial rollout shows strong promise, and now the Facilities Director offers one major funding slot before the end of the semester.",
          stakeholderNote: "Facilities Director: 'We can fund ONE flagship upgrade right now—choose carefully.'",
          choices: [
            {
              id: "sc_2p_a",
              label: "Install smart sorting hubs + transparent waste dashboard",
              description: "Place color-coded stations with QR-free digital signage tracking weekly recycling purity by faculty.",
              consequenceText:
                "Sorting contamination drops by 52%, and friendly faculty rivalry turns sustainability into a shared campus habit.",
              nextStageId: "sc_stage_3",
              resourceDelta: { budget: -15, morale: 10, trust: 14, sustainability: 20, time: -15 },
              skillImpacts: { "Creativity": 88, "Problem Solving": 90, "Decision Quality": 86 },
              requiresReasoning: true,
              reasoningPrompt: "Why does data visibility help shift everyday student habits more than posters alone?",
            },
            {
              id: "sc_2p_b",
              label: "Install refill water fountains and solar bench chargers",
              description: "Upgrade high-traffic walkways with free cold-water refill points and shaded solar study hubs.",
              consequenceText:
                "Students immediately love the visible comfort upgrade, cutting bottled-water purchases across campus.",
              nextStageId: "sc_stage_3",
              resourceDelta: { budget: -20, morale: 18, trust: 12, sustainability: 18, time: -18 },
              skillImpacts: { "Problem Solving": 84, "Collaboration": 80, "Creativity": 86 },
              requiresReasoning: true,
              reasoningPrompt: "How would you ensure maintenance teams can keep these fountains running smoothly next year?",
            },
          ],
        },
        {
          id: "sc_stage_3",
          title: "Stage 3: Executive Briefing & Continuity",
          situation:
            "Semester finale: You must recommend how the university sustains momentum after your taskforce graduates next term.",
          stakeholderNote: "Rector's Office: 'Great pilots die after one semester. How do we make this permanent?'",
          choices: [
            {
              id: "sc_3_a",
              label: "Establish a paid student-staff green council with public KPIs",
              description: "Institutionalize governance, transparent quarterly reporting, and vendor feedback loops.",
              consequenceText:
                "The Rector approves multi-year funding. Your campus achieves lasting cultural and operational impact.",
              nextStageId: null,
              resourceDelta: { budget: -10, morale: 10, trust: 16, sustainability: 18, time: -10 },
              skillImpacts: { "Leadership": 94, "Decision Quality": 92, "Collaboration": 90, "Problem Solving": 88 },
              requiresReasoning: true,
              reasoningPrompt: "Summarize the single most important leadership lesson from balancing sustainability with stakeholder trust.",
            },
            {
              id: "sc_3_b",
              label: "Hand over a concise playbook to the student union",
              description: "Pass all digital templates and campaign assets to next year's volunteer union leaders.",
              consequenceText:
                "Costs stay low and student ownership remains lively, though faculty accountability needs ongoing reinforcement.",
              nextStageId: null,
              resourceDelta: { budget: 0, morale: 8, trust: 6, sustainability: 8, time: -5 },
              skillImpacts: { "Collaboration": 78, "Creativity": 76, "Decision Quality": 70 },
              requiresReasoning: true,
              reasoningPrompt: "What risk does a purely volunteer handover face, and how can you reduce turnover loss?",
            },
          ],
        },
      ],
    },
  },
  {
    id: "game_workplace_conflict",
    slug: "workplace-conflict",
    title: "Workplace Conflict",
    subtitle: "Resolve tense cross-functional friction without breaking team trust.",
    description:
      "You are the interim Project Lead one week before a major product release. Engineering says Marketing overpromised features, while Marketing blames Engineering for poor communication. De-escalate emotion and rebuild accountability.",
    category: "Workplace & HR",
    gameplayType: "scenario",
    difficulty: "intermediate",
    mode: "both",
    durationMinutes: 25,
    minPlayers: 1,
    maxPlayers: 4,
    skills: ["Communication", "Leadership", "Emotional Awareness", "Collaboration"],
    learningObjectives: [
      "Separate personal defensiveness from factual delivery constraints.",
      "Facilitate psychologically safe conversations under deadline pressure.",
      "Translate conflict into clear, shared ownership agreements.",
    ],
    instructions: [
      "Read both emotional subtext and operational stakes in each message.",
      "Select an intervention and draft the rationale behind your leadership tone.",
      "Watch how Trust, Morale, and Timeline shift in real time.",
    ],
    accentGradient: "from-[#7E6AE0] to-[#321652]",
    iconName: "Briefcase",
    playsCount: 1540,
    averageRating: 4.8,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-03T10:00:00Z",
    rubric: createDefaultRubric(["Communication", "Leadership", "Collaboration", "Reflection"]),
    scenario: {
      roleTitle: "Interim Product Delivery Lead",
      introBrief:
        "Two high-performing teams stopped speaking constructively in Slack after a heated sprint review. Your VP asked you to restore alignment before the customer launch webinar in 7 days.",
      initialResources: {
        budget: 80,
        morale: 48,
        trust: 45,
        sustainability: 60,
        time: 100,
      },
      resourceLabels: {
        budget: "Scope Fit",
        morale: "Team Morale",
        trust: "Cross-Team Trust",
        sustainability: "Alignment",
        time: "Launch Window",
      },
      randomEvents: [
        {
          id: "evt_exec_cc",
          title: "Surprise Event: Heated Email Forwarded to VP",
          description:
            "A frustrated engineer CC'd the VP on a thread exposing unresolved QA bugs. The VP now expects an immediate status update by 4 PM.",
          impactLabel: "Trust -8, Launch Window -12",
          resourceDelta: { trust: -8, time: -12 },
          triggerStageIndex: 1,
        },
      ],
      stages: [
        {
          id: "wc_stage_1",
          title: "Stage 1: First Response",
          situation:
            "Monday morning: Marketing Lead Hana messages publicly that Engineering 'always blocks customer excitement,' while Tech Lead Dimas replies that Marketing 'never reads specs.'",
          stakeholderNote: "Slack channel has 18 silent teammates watching how you respond.",
          choices: [
            {
              id: "wc_1_a",
              label: "Move the discussion offline with brief 1-on-1 empathy check-ins first",
              description: "Acknowledge urgency calmly in public, then hear Hana and Dimas separately before a structured joint session.",
              consequenceText:
                "Emotions cool quickly. Both leads share real underlying fears—Hana fears losing a key client; Dimas fears shipping unstable code.",
              nextStageId: "wc_stage_2",
              resourceDelta: { morale: 14, trust: 16, sustainability: 14, time: -10 },
              skillImpacts: { "Communication": 92, "Leadership": 90, "Collaboration": 88 },
              requiresReasoning: true,
              reasoningPrompt: "How will you phrase your public Slack message so neither team feels blamed?",
            },
            {
              id: "wc_1_b",
              label: "Call an immediate all-hands meeting to debate it out",
              description: "Put everyone in one room immediately and resolve differences transparently.",
              consequenceText:
                "Junior teammates feel uncomfortable watching leaders argue. Positions harden before common ground is built.",
              nextStageId: "wc_stage_2",
              resourceDelta: { morale: -10, trust: -8, sustainability: -6, time: -6 },
              skillImpacts: { "Communication": 58, "Leadership": 52, "Collaboration": 50 },
              requiresReasoning: true,
              reasoningPrompt: "What ground rules would have made a group session safer and more productive?",
            },
            {
              id: "wc_1_c",
              label: "Take over the launch plan yourself to stop the arguing",
              description: "Assign tasks directly to both teams and bypass further debate to hit the deadline.",
              consequenceText:
                "You gain short-term speed, yet resentment simmers and both teams stop flagging risks proactively.",
              nextStageId: "wc_stage_2",
              resourceDelta: { morale: -14, trust: -12, sustainability: -8, time: 6 },
              skillImpacts: { "Leadership": 48, "Collaboration": 40, "Decision Quality": 55 },
              requiresReasoning: true,
              reasoningPrompt: "Why might top-down rescue hurt team maturity in future sprints?",
            },
          ],
        },
        {
          id: "wc_stage_2",
          title: "Stage 2: Scoping the Launch Trade-Off",
          situation:
            "Now in the joint alignment session: 3 promised features are ready, 1 flagship feature needs 5 extra days of QA to be reliable.",
          stakeholderNote: "Customer Webinar is booked for next Tuesday with 400 registrants.",
          choices: [
            {
              id: "wc_2_a",
              label: "Launch 3 core features live + demo the 4th as Early Access Beta",
              description: "Protect reliability while letting Marketing build excitement with a transparent two-week roadmap.",
              consequenceText:
                "Both leads see their top priority respected. QA morale lifts and Marketing gains a credible storytelling hook.",
              nextStageId: "wc_stage_3",
              resourceDelta: { budget: 12, morale: 16, trust: 18, sustainability: 18, time: -10 },
              skillImpacts: { "Problem Solving": 92, "Collaboration": 94, "Communication": 90 },
              requiresReasoning: true,
              reasoningPrompt: "How will you frame the Early Access Beta so customers perceive transparency as strength?",
            },
            {
              id: "wc_2_b",
              label: "Force weekend overtime to ship all 4 features on Tuesday",
              description: "Commit the engineering team to crunch hours so Marketing keeps every original slide.",
              consequenceText:
                "Features ship barely in time, but burnout spikes and two critical post-launch bugs disrupt the webinar.",
              nextStageId: "wc_stage_3",
              resourceDelta: { budget: 8, morale: -20, trust: -12, sustainability: -14, time: -8 },
              skillImpacts: { "Leadership": 44, "Decision Quality": 50, "Collaboration": 42 },
              requiresReasoning: true,
              reasoningPrompt: "How do you weigh short-term promises against sustainable team performance?",
            },
          ],
        },
        {
          id: "wc_stage_3",
          title: "Stage 3: Preventing Repeat Friction",
          situation:
            "The launch succeeds! Before closing the sprint, decide how to prevent this clash from returning next quarter.",
          choices: [
            {
              id: "wc_3_a",
              label: "Institute a shared Launch Readiness Checklist & bi-weekly sync",
              description: "Co-author a simple go/no-go gate where Marketing and Engineering sign off together 14 days pre-launch.",
              consequenceText:
                "Psychological safety and predictability climb sharply. Both teams nominate each other for peer recognition.",
              nextStageId: null,
              resourceDelta: { morale: 12, trust: 16, sustainability: 20, time: -5 },
              skillImpacts: { "Leadership": 94, "Collaboration": 92, "Reflection": 90 },
              requiresReasoning: true,
              reasoningPrompt: "Reflect briefly: what communication habit will you personally keep using in future conflicts?",
            },
            {
              id: "wc_3_b",
              label: "Send a brief thank-you email and move on to the next project",
              description: "Celebrate the launch quickly without adding extra process overhead.",
              consequenceText:
                "Immediate relief feels good, yet root misalignment remains unaddressed for the next release.",
              nextStageId: null,
              resourceDelta: { morale: 6, trust: -4, sustainability: -6, time: 0 },
              skillImpacts: { "Reflection": 58, "Leadership": 60 },
              requiresReasoning: true,
              reasoningPrompt: "Which early warning signal could you track next time even without heavy meetings?",
            },
          ],
        },
      ],
    },
  },
  {
    id: "game_job_interview",
    slug: "job-interview",
    title: "Job Interview",
    subtitle: "Realistic roleplay with an adaptive HR Recruiter & live coaching.",
    description:
      "Prepare for real workplace interviews in a conversational simulation with Maya, a senior talent partner. Choose your target role and difficulty, respond naturally, handle follow-up probes, and receive structured feedback on clarity, relevance, and STAR storytelling.",
    category: "Career Readiness",
    gameplayType: "roleplay",
    difficulty: "beginner",
    mode: "individual",
    durationMinutes: 15,
    minPlayers: 1,
    maxPlayers: 1,
    skills: ["Communication", "Professional Readiness", "Critical Thinking", "Adaptability"],
    learningObjectives: [
      "Structure behavioral answers using Situation, Action, and Result.",
      "Demonstrate self-awareness when asked about mistakes or conflicts.",
      "Ask thoughtful follow-up questions that reflect genuine role preparation.",
    ],
    instructions: [
      "Select your target job role and interview difficulty before beginning.",
      "Reply in complete, realistic sentences just like a live video interview.",
      "Complete at least 3–5 exchanges so Maya can probe your reasoning and examples.",
      "Click 'Finish & Evaluate' to generate your rubric evaluation and AI/rule-based coaching report.",
    ],
    accentGradient: "from-[#9A8CF5] to-[#EC89B0]",
    iconName: "MessageSquareHeart",
    playsCount: 2310,
    averageRating: 4.9,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-05T09:30:00Z",
    rubric: createDefaultRubric(["Communication", "Critical Thinking", "Reflection", "Decision Quality"]),
    roleplay: {
      name: "Maya Kusuma",
      role: "Senior Talent Partner",
      avatarEmoji: "👩‍💼",
      personality: "Warm yet observant, values concrete examples, ownership, and calm clarity over buzzwords.",
      objectives: [
        "Assess how clearly the candidate connects experience to the role.",
        "Probe real-world problem solving and teamwork habits.",
        "Evaluate honesty, growth mindset, and professional composure.",
      ],
      suggestedRoles: [
        "Product Designer Intern",
        "Junior Software Engineer",
        "Management Trainee",
        "Digital Marketing Specialist",
        "Data Analyst Associate",
      ],
      contextBrief:
        "You are interviewing for a competitive early-career role at a growing digital product company. Respond with authentic examples from projects, student organizations, or internships.",
      openingMessage:
        "Hi there! Welcome—I'm Maya from the Talent team. Thanks for making time today. To kick things off, could you introduce yourself briefly and share what excites you most about this role?",
      difficultyPrompts: {
        beginner: "Keep follow-ups encouraging and gently guide the candidate toward concrete examples.",
        intermediate: "Ask balanced behavioral follow-ups probing personal contribution vs. team effort.",
        advanced: "Challenge vague statements politely and ask about trade-offs, measurable impact, and difficult feedback.",
      },
      evaluationFocus: ["Communication", "Critical Thinking", "Reflection", "Decision Quality"],
      closingPrompt:
        "Before we wrap up, what is one thoughtful question you'd like to ask me about the team or what success looks like in the first 90 days?",
      fallbackQuestions: [
        {
          triggerKeywords: ["team", "project", "collaborat", "group", "lead", "student"],
          reply:
            "That sounds like a meaningful experience. Zooming in on your specific role—what was one moment where teammates disagreed on direction, and what action did you personally take to move forward?",
          coachingTip: "Use 'I' statements alongside 'we' so the recruiter clearly sees your individual contribution.",
          dimensionBoost: "Communication",
        },
        {
          triggerKeywords: ["mistake", "fail", "difficult", "challeng", "stress", "conflict", "deadline"],
          reply:
            "I appreciate your honesty there. When you look back at that pressure point, what measurable result happened afterward, and what habit did you change because of it?",
          coachingTip: "Pair challenges with a clear takeaway and changed behavior to show growth mindset.",
          dimensionBoost: "Reflection",
        },
        {
          triggerKeywords: ["data", "design", "user", "research", "code", "build", "customer", "metric", "result"],
          reply:
            "Great—you're thinking about outcomes. Suppose two weeks before launch, a stakeholder asked you to cut your core quality check to go faster. How would you prioritize and communicate that trade-off?",
          coachingTip: "Mention impact, risk, and offering an alternative option rather than only saying 'yes' or 'no'.",
          dimensionBoost: "Decision Quality",
        },
        {
          triggerKeywords: ["passion", "learn", "grow", "career", "role", "excited", "interest"],
          reply:
            "It's clear you're motivated to learn. Can you share a concrete recent example where you had to pick up an unfamiliar skill quickly to deliver a real result?",
          coachingTip: "Anchor motivation in evidence—name the specific skill, action taken, and outcome.",
          dimensionBoost: "Critical Thinking",
        },
      ],
    },
  },
  {
    id: "game_business_startup",
    slug: "business-startup",
    title: "Business Startup",
    subtitle: "Steer a student-founded digital venture from MVP to sustainable growth.",
    description:
      "You and your co-founders have 12 weeks of runway left. Decide how to validate pricing, respond to a competitor copying your MVP, and balance investor growth targets with product quality.",
    category: "Entrepreneurship",
    gameplayType: "scenario",
    difficulty: "advanced",
    mode: "both",
    durationMinutes: 30,
    minPlayers: 1,
    maxPlayers: 6,
    skills: ["Decision Making", "Critical Thinking", "Creativity", "Leadership"],
    learningObjectives: [
      "Distinguish vanity metrics from true customer retention.",
      "Make disciplined capital allocation trade-offs under runway pressure.",
      "Align co-founders when vision and revenue goals diverge.",
    ],
    instructions: [
      "Watch your Runway (Budget), Team Morale, Investor Trust, and Product Fit.",
      "Write concise evidence-based rationales for each strategic pivot.",
      "React calmly to sudden competitor moves and market feedback.",
    ],
    accentGradient: "from-[#E5A13B] to-[#C67A19]",
    iconName: "Rocket",
    playsCount: 892,
    averageRating: 4.8,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-06T12:00:00Z",
    rubric: createDefaultRubric(["Decision Quality", "Critical Thinking", "Creativity", "Leadership"]),
    scenario: {
      roleTitle: "Startup Co-Founder & CEO",
      introBrief:
        "Your micro-learning startup has 1,400 waitlist signups, 2 paying schools, and 3 months of cash left. Investors want faster growth; your product lead says onboarding is still leaky.",
      initialResources: {
        budget: 60,
        morale: 75,
        trust: 62,
        sustainability: 45,
        time: 100,
      },
      resourceLabels: {
        budget: "Runway",
        morale: "Team Morale",
        trust: "Investor Trust",
        sustainability: "Product Fit",
        time: "Time Left",
      },
      randomEvents: [
        {
          id: "evt_copycat",
          title: "Surprise Event: Big Rival Announces Free Clone",
          description:
            "An established edtech player launches a free tier mirroring your headline feature right before your demo day.",
          impactLabel: "Investor Trust -10, Runway -5",
          resourceDelta: { trust: -10, budget: -5 },
          triggerStageIndex: 1,
        },
      ],
      stages: [
        {
          id: "bs_stage_1",
          title: "Stage 1: Where to Spend Your Next 4 Weeks?",
          situation:
            "Your bank balance lets you make ONE major bet this month while keeping the team afloat.",
          choices: [
            {
              id: "bs_1_a",
              label: "Interview 25 churned users and rebuild onboarding before spending on ads",
              description: "Pause paid marketing to solve why 70% of trial users drop off in week 1.",
              consequenceText:
                "Retention doubles! You miss flashy top-line numbers briefly, yet word-of-mouth referrals strengthen.",
              nextStageId: "bs_stage_2",
              resourceDelta: { budget: -8, morale: 10, trust: 6, sustainability: 24, time: -20 },
              skillImpacts: { "Critical Thinking": 94, "Decision Quality": 92, "Problem Solving": 90 },
              requiresReasoning: true,
              reasoningPrompt: "Why is fixing retention more capital-efficient than buying new leads right now?",
            },
            {
              id: "bs_1_b",
              label: "Spend aggressively on influencer ads to double signups for demo day",
              description: "Capture immediate attention so the pitch deck looks impressive to investors.",
              consequenceText:
                "Signups surge temporarily, yet churn stays high and cash runway drops faster than expected.",
              nextStageId: "bs_stage_2",
              resourceDelta: { budget: -25, morale: -6, trust: 10, sustainability: -8, time: -15 },
              skillImpacts: { "Decision Quality": 48, "Critical Thinking": 45, "Creativity": 68 },
              requiresReasoning: true,
              reasoningPrompt: "What questions might savvy investors ask when they inspect retention behind your signup chart?",
            },
            {
              id: "bs_1_c",
              label: "Close 3 paid pilot contracts via custom B2B workshops",
              description: "Sell hands-on implementation directly to universities to extend runway quickly.",
              consequenceText:
                "Fresh revenue relieves panic and deepens insight, though customization slows roadmap speed.",
              nextStageId: "bs_stage_2",
              resourceDelta: { budget: 18, morale: 6, trust: 16, sustainability: 14, time: -22 },
              skillImpacts: { "Leadership": 86, "Decision Quality": 88, "Creativity": 82 },
              requiresReasoning: true,
              reasoningPrompt: "How will you avoid becoming a custom agency while capturing B2B pilot revenue?",
            },
          ],
        },
        {
          id: "bs_stage_2",
          title: "Stage 2: Strategic Differentiation",
          situation:
            "Your competitor just undercut you on price with a free basic tier. Your co-founders look to you for the narrative pivot.",
          choices: [
            {
              id: "bs_2_a",
              label: "Differentiate on measurable outcomes, rubrics & facilitator coaching",
              description: "Double down on depth and real-life competency tracking the free clone cannot copy quickly.",
              consequenceText:
                "Universities recognize the ROI difference immediately. Two institutional renewals sign at full value.",
              nextStageId: null,
              resourceDelta: { budget: 14, morale: 14, trust: 18, sustainability: 20, time: -15 },
              skillImpacts: { "Creativity": 90, "Critical Thinking": 92, "Leadership": 90, "Decision Quality": 92 },
              requiresReasoning: true,
              reasoningPrompt: "Explain your moat in two sentences—why won't customers leave for the free alternative?",
            },
            {
              id: "bs_2_b",
              label: "Match the free tier immediately to keep market share",
              description: "Drop paywalls completely and hope ad sponsorships appear later.",
              consequenceText:
                "Users stay curious, but unit economics collapse and investor confidence drops steeply.",
              nextStageId: null,
              resourceDelta: { budget: -22, morale: -12, trust: -16, sustainability: -6, time: -10 },
              skillImpacts: { "Decision Quality": 42, "Critical Thinking": 46 },
              requiresReasoning: true,
              reasoningPrompt: "What alternative monetization test could protect your runway without starting a price war?",
            },
          ],
        },
      ],
    },
  },
  {
    id: "game_crisis_management",
    slug: "crisis-management",
    title: "Crisis Management",
    subtitle: "Coordinate under pressure during a live campus exam platform outage.",
    description:
      "Built for real-time multiplayer teams: 3,200 students are locked out of their midterm portal 40 minutes before submission. Coordinate engineering triage, student communications, and leadership transparency.",
    category: "Crisis Management",
    gameplayType: "scenario",
    difficulty: "advanced",
    mode: "multiplayer",
    durationMinutes: 30,
    minPlayers: 2,
    maxPlayers: 8,
    skills: ["Leadership", "Adaptability", "Problem Solving", "Collaboration"],
    learningObjectives: [
      "Assign clear incident roles and maintain calm cross-team updates.",
      "Prevent misinformation through timely, honest stakeholder messaging.",
      "Stabilize service first and conduct blameless root-cause reflection.",
    ],
    instructions: [
      "Create or join a multiplayer room and assign Incident Commander, Comms Lead, and Ops Analyst roles.",
      "Discuss trade-offs using the live team chat before locking in choices.",
      "Track live trust, morale, and timeline while adapting to escalation alerts.",
    ],
    accentGradient: "from-[#DC5473] to-[#98283B]",
    iconName: "ShieldAlert",
    playsCount: 734,
    averageRating: 4.9,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-07T14:00:00Z",
    rubric: createDefaultRubric(["Leadership", "Adaptability", "Problem Solving", "Collaboration"]),
    scenario: {
      roleTitle: "Incident Response Commander",
      introBrief:
        "9:20 AM: Campus LMS servers spike to 100% CPU during peak midterm week. Rumors spread on social media that submitted answers are lost. Act fast—and accurately.",
      initialResources: {
        budget: 70,
        morale: 60,
        trust: 50,
        sustainability: 55,
        time: 100,
      },
      resourceLabels: {
        budget: "Capacity",
        morale: "Team Calm",
        trust: "Public Trust",
        sustainability: "Stability",
        time: "Response Clock",
      },
      randomEvents: [
        {
          id: "evt_rumor",
          title: "Surprise Event: False Screenshot Spreads",
          description:
            "A rumor claims 'ALL exams auto-failed' and gets reshared 900 times across campus group chats.",
          impactLabel: "Public Trust -12, Team Calm -6",
          resourceDelta: { trust: -12, morale: -6 },
          triggerStageIndex: 1,
        },
      ],
      stages: [
        {
          id: "cm_stage_1",
          title: "Stage 1: First 15 Minutes",
          situation:
            "Logs are noisy and root cause is only 60% confirmed. Students are panicking and faculty deans are calling nonstop.",
          choices: [
            {
              id: "cm_1_a",
              label: "Publish an honest holding update + pause exam timers automatically",
              description: "Tell students what is confirmed, commit to a 20-minute update cadence, and freeze penalties.",
              consequenceText:
                "Anxiety drops dramatically. Engineers gain focused breathing room to locate the database lock.",
              nextStageId: "cm_stage_2",
              resourceDelta: { morale: 14, trust: 20, sustainability: 12, time: -15 },
              skillImpacts: { "Leadership": 92, "Communication": 94, "Adaptability": 90 },
              requiresReasoning: true,
              reasoningPrompt: "Why is admitting uncertainty openly often safer than waiting for 100% certainty during a crisis?",
            },
            {
              id: "cm_1_b",
              label: "Stay silent until engineering guarantees a permanent fix",
              description: "Avoid speaking publicly so no inaccurate claim gets published.",
              consequenceText:
                "Silence feeds panic. Rumors fill the vacuum and helpdesk lines collapse.",
              nextStageId: "cm_stage_2",
              resourceDelta: { morale: -10, trust: -18, sustainability: -5, time: -10 },
              skillImpacts: { "Communication": 42, "Leadership": 46, "Adaptability": 50 },
              requiresReasoning: true,
              reasoningPrompt: "How quickly should an incident team communicate even if recovery steps are still underway?",
            },
          ],
        },
        {
          id: "cm_stage_2",
          title: "Stage 2: Recovery & Post-Incident Learning",
          situation:
            "The bottleneck is isolated: read-replicas can restore access in 10 minutes with temporary read-only delays. How do you close out the incident?",
          choices: [
            {
              id: "cm_2_a",
              label: "Staggered recovery + fair retake window + blameless post-mortem",
              description: "Bring faculties back in waves, publish verified safety confirmation for saved answers, and audit root causes together.",
              consequenceText:
                "Zero data is lost, campus trust ends HIGHER than before the outage, and architecture resilience improves permanently.",
              nextStageId: null,
              resourceDelta: { budget: -5, morale: 16, trust: 22, sustainability: 24, time: -12 },
              skillImpacts: { "Problem Solving": 94, "Leadership": 92, "Collaboration": 92, "Adaptability": 90 },
              requiresReasoning: true,
              reasoningPrompt: "What makes a blameless post-mortem more effective than searching for who caused the bug?",
            },
            {
              id: "cm_2_b",
              label: "Reopen everyone simultaneously to finish exams quickly",
              description: "Skip staggered recovery and let all 3,200 students reconnect immediately.",
              consequenceText:
                "Traffic slams the database a second time, extending downtime and exhausting the team.",
              nextStageId: null,
              resourceDelta: { budget: -15, morale: -16, trust: -16, sustainability: -18, time: -20 },
              skillImpacts: { "Problem Solving": 45, "Adaptability": 48, "Decision Quality": 40 },
              requiresReasoning: true,
              reasoningPrompt: "How would you stress-test failover plans before the next high-stakes exam period?",
            },
          ],
        },
      ],
    },
  },
  {
    id: "game_career_journey",
    slug: "career-journey",
    title: "Career Journey",
    subtitle: "Interactive digital board game across real-world career milestones.",
    description:
      "Roll the digital dice, move your token along an 18-space career path, and unlock digital Skill Challenge, Team Mission, Surprise Event, and Career Decision cards. Compete or collaborate in real time—100% digital!",
    category: "Career Readiness",
    gameplayType: "board_game",
    difficulty: "beginner",
    mode: "both",
    durationMinutes: 25,
    minPlayers: 1,
    maxPlayers: 6,
    skills: ["Professional Readiness", "Collaboration", "Decision Making", "Adaptability"],
    learningObjectives: [
      "Respond thoughtfully to common early-career crossroads.",
      "Practice articulating trade-offs between salary, growth, and values.",
      "Build collaborative instincts through Team Mission cards.",
    ],
    instructions: [
      "Roll the digital dice to move your token around the virtual Career Journey board.",
      "Every space triggers a digital card: Skill Challenge, Team Mission, Surprise Event, or Career Decision.",
      "Choose your response and add optional reasoning to earn bonus competency points.",
      "Reach the Finish space to view your Career Readiness evaluation!",
    ],
    accentGradient: "from-[#321652] to-[#7E6AE0]",
    iconName: "Dice5",
    playsCount: 1876,
    averageRating: 4.9,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-08T16:00:00Z",
    rubric: createDefaultRubric(["Decision Quality", "Collaboration", "Adaptability", "Reflection"]),
    boardGame: {
      maxTurns: 12,
      winCondition: "Reach Finish (Space 17) with the highest Competency Score grounded in thoughtful decisions.",
      spaces: [
        { index: 0, label: "Start", type: "start", description: "Launch your career journey!", icon: "Flag", color: "#7E6AE0" },
        { index: 1, label: "Skill Lab", type: "skill_challenge", description: "First workplace challenge", icon: "Zap", color: "#2FA884" },
        { index: 2, label: "Team Huddle", type: "team_mission", description: "Solve together with peers", icon: "Users", color: "#7E6AE0" },
        { index: 3, label: "Career Fork", type: "career_decision", description: "Choose your growth path", icon: "GitBranch", color: "#E5A13B" },
        { index: 4, label: "Plot Twist", type: "surprise_event", description: "Adapt to the unexpected", icon: "Sparkles", color: "#DC5473" },
        { index: 5, label: "Skill Lab", type: "skill_challenge", description: "Stakeholder communication", icon: "Zap", color: "#2FA884" },
        { index: 6, label: "Team Sprint", type: "team_mission", description: "Cross-role collaboration", icon: "Users", color: "#7E6AE0" },
        { index: 7, label: "Career Fork", type: "career_decision", description: "Mentorship vs. autonomy", icon: "GitBranch", color: "#E5A13B" },
        { index: 8, label: "Plot Twist", type: "surprise_event", description: "Shifting market trend", icon: "Sparkles", color: "#DC5473" },
        { index: 9, label: "Skill Lab", type: "skill_challenge", description: "Feedback & resilience", icon: "Zap", color: "#2FA884" },
        { index: 10, label: "Team Pitch", type: "team_mission", description: "Align on shared pitch", icon: "Users", color: "#7E6AE0" },
        { index: 11, label: "Career Fork", type: "career_decision", description: "Values under pressure", icon: "GitBranch", color: "#E5A13B" },
        { index: 12, label: "Plot Twist", type: "surprise_event", description: "New leadership role", icon: "Sparkles", color: "#DC5473" },
        { index: 13, label: "Skill Lab", type: "skill_challenge", description: "Ethical prioritization", icon: "Zap", color: "#2FA884" },
        { index: 14, label: "Team Retro", type: "team_mission", description: "Reflect as a squad", icon: "Users", color: "#7E6AE0" },
        { index: 15, label: "Career Fork", type: "career_decision", description: "Offer negotiation", icon: "GitBranch", color: "#E5A13B" },
        { index: 16, label: "Plot Twist", type: "surprise_event", description: "Stretch assignment", icon: "Sparkles", color: "#DC5473" },
        { index: 17, label: "Finish!", type: "finish", description: "Career Ready Milestone", icon: "Trophy", color: "#2FA884" },
      ],
      cards: [
        {
          id: "card_sc_1",
          type: "skill_challenge",
          title: "Unfair Credit in a Meeting",
          prompt: "A senior colleague accidentally presents your data analysis without mentioning your contribution. How do you respond?",
          requiresJustification: true,
          options: [
            {
              id: "opt_a",
              label: "Follow up calmly afterward to clarify ownership & offer next steps",
              outcome: "Professional poise earns respect and future visibility.",
              points: 25,
              skill: "Communication",
            },
            {
              id: "opt_b",
              label: "Call them out sharply in front of executives",
              outcome: "People remember your frustration more than your work.",
              points: 8,
              skill: "Emotional Awareness" as unknown as "Communication",
            },
            {
              id: "opt_c",
              label: "Say nothing and build resentment privately",
              outcome: "The pattern repeats on the next project.",
              points: 10,
              skill: "Adaptability",
            },
          ],
        },
        {
          id: "card_tm_1",
          type: "team_mission",
          title: "Two Teammates Go Silent",
          prompt: "Two days before a group presentation, two teammates haven't delivered their slides. What's your team move?",
          requiresJustification: true,
          options: [
            {
              id: "opt_a",
              label: "Check in empathetically, simplify scope, and pair-finish tonight",
              outcome: "One teammate had a family issue; collaboration saves the deck.",
              points: 28,
              skill: "Collaboration",
            },
            {
              id: "opt_b",
              label: "Redo all their slides secretly overnight",
              outcome: "The deck finishes, but you burn out and miss root issues.",
              points: 15,
              skill: "Problem Solving",
            },
          ],
        },
        {
          id: "card_cd_1",
          type: "career_decision",
          title: "Two Job Offers Arrive",
          prompt: "Offer A pays 20% more with routine tasks. Offer B has strong mentorship, growth projects, and clear learning scope.",
          requiresJustification: true,
          options: [
            {
              id: "opt_a",
              label: "Choose based on 2-year skill compounding & negotiate fair baseline pay",
              outcome: "Strong strategic clarity! You align short-term needs with long-term growth.",
              points: 26,
              skill: "Decision Quality",
            },
            {
              id: "opt_b",
              label: "Pick Offer A purely for the headline salary without checking culture",
              outcome: "Pay feels good briefly, yet learning plateaus quickly.",
              points: 14,
              skill: "Reflection",
            },
          ],
        },
        {
          id: "card_se_1",
          type: "surprise_event",
          title: "Scope Doubles Mid-Sprint",
          prompt: "AI automation reshapes your team's workflow overnight. Instead of fearing change, how do you adapt?",
          requiresJustification: true,
          options: [
            {
              id: "opt_a",
              label: "Pilot the new tool, document what works, and share learnings with the team",
              outcome: "You become the go-to innovator on your team!",
              points: 27,
              skill: "Adaptability",
            },
            {
              id: "opt_b",
              label: "Ignore the new workflow and keep doing everything manually",
              outcome: "Delivery falls behind more adaptable peers.",
              points: 9,
              skill: "Creativity",
            },
          ],
        },
        {
          id: "card_sc_2",
          type: "skill_challenge",
          title: "Constructive Critique",
          prompt: "Your manager gives blunt feedback that your stakeholder update was 'too detailed and missed the decision needed.'",
          options: [
            {
              id: "opt_a",
              label: "Ask for one concrete example and revise with an executive summary first",
              outcome: "Your next update gets praised across departments.",
              points: 26,
              skill: "Reflection",
            },
            {
              id: "opt_b",
              label: "Defend every slide because you worked hard on the research",
              outcome: "The core message still gets lost.",
              points: 10,
              skill: "Communication",
            },
          ],
        },
        {
          id: "card_cd_2",
          type: "career_decision",
          title: "Stretch Assignment Invitation",
          prompt: "You're invited to co-lead a cross-department innovation project outside your comfort zone.",
          options: [
            {
              id: "opt_a",
              label: "Accept with clear boundaries & negotiate reprioritizing one existing task",
              outcome: "Smart leadership! You stretch without burning out.",
              points: 28,
              skill: "Leadership",
            },
            {
              id: "opt_b",
              label: "Say yes to everything and silently drop quality elsewhere",
              outcome: "Overcommitment hurts reliability across both teams.",
              points: 11,
              skill: "Decision Quality",
            },
          ],
        },
      ],
    },
  },
];

export const DEMO_GAMES: GameItem[] = [
  ...BASE_GAMES.map((game) => ({
    ...addDemoPractice(localizeDemoGame(game), quizBank(game.slug)),
    quizQuestions: quizBank(game.slug),
  })),
  {
    id: "game_quiz_battle_arena",
    slug: "quiz-battle-arena",
    title: "Quiz Battle Arena",
    subtitle: "Duel keputusan cepat lintas 8 kompetensi dengan bonus waktu & streak.",
    description:
      "Tantangan kuis interaktif berwaktu yang menguji Communication, Problem Solving, Leadership, Critical Thinking, Creativity, Collaboration, Adaptability, dan Reflection secara terpisah.",
    category: "Soft Skills Arena",
    gameplayType: "quiz",
    difficulty: "intermediate",
    mode: "both",
    durationMinutes: 6,
    minPlayers: 1,
    maxPlayers: 20,
    skills: ["Problem Solving", "Communication", "Leadership", "Critical Thinking", "Collaboration", "Creativity"],
    learningObjectives: [
      "Merespons dilema dunia nyata secara cepat dan akurat di bawah tekanan waktu.",
      "Memahami keunggulan dan area pengembangan tiap kompetensi secara terpisah.",
      "Menjaga konsistensi keputusan melalui bonus streak.",
    ],
    instructions: [
      "Jawab setiap situasi sebelum penghitung waktu melingkar habis.",
      "Jawaban benar yang cepat memberi Time Bonus tambahan.",
      "Jawab benar berturut-turut untuk membangun Streak Bonus konsistensi.",
      "Lihat profil kompetensi multi-dimensi dan feedback spesifik di akhir sesi.",
    ],
    accentGradient: "from-[#7E6AE0] via-[#B984E3] to-[#F28AB2]",
    iconName: "Sparkles",
    playsCount: 1620,
    averageRating: 4.9,
    status: "published",
    createdBy: "usr_admin",
    updatedAt: "2026-12-20T09:00:00Z",
    xpPerCorrect: 20,
    quizQuestions: arenaQuizBank(),
    rubric: [
      { id: "qba_ps", dimension: "Problem Solving", indicator: "Mengurai masalah dan memilih langkah berbasis data.", weight: 20, maxScore: 100, descriptions: { developing: "Solusi masih reaktif.", proficient: "Mampu memetakan akar masalah.", exemplary: "Solusi terukur & efektif." } },
      { id: "qba_cm", dimension: "Communication", indicator: "Menyampaikan klarifikasi dan mendengar pihak terkait.", weight: 20, maxScore: 100, descriptions: { developing: "Pesan kurang empatik.", proficient: "Komunikasi cukup jelas.", exemplary: "Komunikasi tegas & empatik." } },
      { id: "qba_ld", dimension: "Leadership", indicator: "Menetapkan prioritas dan tanggung jawab tim.", weight: 15, maxScore: 100, descriptions: { developing: "Arah tim belum jelas.", proficient: "Koordinasi berjalan baik.", exemplary: "Kepemimpinan tenang & adil." } },
      { id: "qba_ct", dimension: "Critical Thinking", indicator: "Memeriksa bukti dan asumsi sebelum memutuskan.", weight: 15, maxScore: 100, descriptions: { developing: "Cenderung ikut asumsi.", proficient: "Menguji sebagian data.", exemplary: "Analisis objektif & tajam." } },
      { id: "qba_cl", dimension: "Collaboration", indicator: "Membangun inklusi dan kesepakatan bersama.", weight: 15, maxScore: 100, descriptions: { developing: "Kurang melibatkan tim.", proficient: "Terbuka terhadap masukan.", exemplary: "Mendorong sinergi kuat." } },
      { id: "qba_cr", dimension: "Creativity", indicator: "Merancang alternatif segar sesuai batasan.", weight: 15, maxScore: 100, descriptions: { developing: "Ide masih konvensional.", proficient: "Mampu memberi variasi ide.", exemplary: "Inovatif & realistis." } },
    ],
  },
];

export function getGameBySlug(slug: string, customGames: GameItem[] = []): GameItem | undefined {
  const all = [...DEMO_GAMES, ...customGames];
  return all.find((g) => g.slug === slug);
}
