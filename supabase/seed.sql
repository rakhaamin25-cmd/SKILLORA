-- ============================================================================
-- SKILLORA — Seed Data (Demo / Preview Environment)
-- Note: Clearly labeled demo accounts for initial local setup.
-- ============================================================================

INSERT INTO public.institutions (id, name, type, city, country, join_code, plan)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'Universitas Nusantara Digital', 'university', 'Jakarta', 'Indonesia', 'UND2026', 'campus'),
  ('22222222-2222-4222-8222-222222222222', 'Institut Teknologi Harapan', 'university', 'Bandung', 'Indonesia', 'ITH2026', 'enterprise'),
  ('33333333-3333-4333-8333-333333333333', 'SMA Cendekia Bangsa', 'high_school', 'Surabaya', 'Indonesia', 'SCB2026', 'starter')
ON CONFLICT (join_code) DO NOTHING;

INSERT INTO public.skill_categories (key, name, description)
VALUES
  ('communication', 'Communication', 'Clear verbal and written expression adapted to stakeholders.'),
  ('collaboration', 'Collaboration', 'Effective teamwork, shared ownership, and inclusive dialogue.'),
  ('leadership', 'Leadership', 'Guiding teams with vision, empathy, and accountability.'),
  ('critical_thinking', 'Critical Thinking', 'Evaluating evidence, assumptions, and trade-offs objectively.'),
  ('problem_solving', 'Problem Solving', 'Structuring complex challenges into practical solutions.'),
  ('creativity', 'Creativity', 'Generating novel, context-aware ideas under constraints.'),
  ('decision_making', 'Decision Making', 'Weighing short-term impacts and long-term consequences.'),
  ('adaptability', 'Adaptability', 'Staying calm and pivoting strategies during unexpected events.'),
  ('emotional_awareness', 'Emotional Awareness', 'Recognizing emotional dynamics and practicing empathy.'),
  ('professional_readiness', 'Professional Readiness', 'Demonstrating workplace etiquette and career preparedness.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.game_categories (slug, name, description, icon_name)
VALUES
  ('sustainability', 'Sustainability', 'Campus and community impact simulations.', 'Leaf'),
  ('workplace', 'Workplace & HR', 'Interpersonal conflict, leadership, and team culture.', 'Briefcase'),
  ('career', 'Career Readiness', 'Interviews, career mapping, and professional growth.', 'Compass'),
  ('entrepreneurship', 'Entrepreneurship', 'Startup strategy, trade-offs, and market pivots.', 'Rocket'),
  ('crisis', 'Crisis Management', 'High-pressure collaborative decision simulations.', 'ShieldAlert')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.users (id, email, role, status)
VALUES
  ('aaaa0001-0000-4000-8000-000000000001', 'student@skillora.demo', 'student', 'active'),
  ('aaaa0002-0000-4000-8000-000000000002', 'facilitator@skillora.demo', 'facilitator', 'active'),
  ('aaaa0003-0000-4000-8000-000000000003', 'institution@skillora.demo', 'institution', 'active'),
  ('aaaa0004-0000-4000-8000-000000000004', 'admin@skillora.demo', 'super_admin', 'active')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.profiles (id, full_name, title, bio, xp, streak_days, consent_analytics, consent_wellbeing)
VALUES
  ('aaaa0001-0000-4000-8000-000000000001', 'Alya Pratama', 'Computer Science Student', 'Aspiring product designer practicing leadership and stakeholder communication.', 1420, 7, TRUE, TRUE),
  ('aaaa0002-0000-4000-8000-000000000002', 'Dr. Raka Wijaya', 'Lead Career Facilitator', 'Coaching university cohorts through simulation-based competency workshops.', 3200, 14, TRUE, FALSE),
  ('aaaa0003-0000-4000-8000-000000000003', 'Siti Rahma', 'Director of Student Development', 'Overseeing campus-wide career readiness programs and analytics.', 1850, 5, TRUE, FALSE),
  ('aaaa0004-0000-4000-8000-000000000004', 'Bima Santoso', 'Platform Super Admin', 'Managing SKILLORA platform governance, content quality, and security.', 4100, 21, TRUE, FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.institution_members (institution_id, user_id, member_role, program_name, cohort)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'aaaa0001-0000-4000-8000-000000000001', 'student', 'Digital Career Readiness', '2026-A'),
  ('11111111-1111-4111-8111-111111111111', 'aaaa0002-0000-4000-8000-000000000002', 'facilitator', 'Digital Career Readiness', '2026-A'),
  ('11111111-1111-4111-8111-111111111111', 'aaaa0003-0000-4000-8000-000000000003', 'institution', 'Administration', '2026')
ON CONFLICT (institution_id, user_id) DO NOTHING;

-- Seed 6 Core SKILLORA Digital Simulation Games
INSERT INTO public.games (slug, title, subtitle, description, gameplay_type, difficulty, mode, duration_minutes, min_players, max_players, skills, learning_objectives, instructions, accent_gradient, status)
VALUES
  ('sustainable-campus', 'Sustainable Campus', 'Redesign campus operations under real budget & stakeholder constraints.', 'Lead a campus sustainability taskforce through multi-stage trade-offs balancing budget, student morale, trust, and environmental impact.', 'scenario', 'intermediate', 'both', 20, 1, 6, ARRAY['Problem Solving','Creativity','Collaboration'], ARRAY['Evaluate competing stakeholder priorities','Justify resource allocation decisions','Adapt plans after unexpected disruptions'], ARRAY['Review initial campus resources','Select a strategic action at each stage','Provide clear written reasoning for every choice','React to surprise events and review your rubric evaluation'], 'from-[#259B78] to-[#176850]', 'published'),
  ('workplace-conflict', 'Workplace Conflict', 'Navigate cross-team friction with empathy and accountable leadership.', 'Step in as Project Lead during a tense product launch where Engineering and Marketing disagree on scope, deadlines, and ownership.', 'scenario', 'intermediate', 'both', 25, 1, 4, ARRAY['Communication','Leadership','Emotional Awareness'], ARRAY['De-escalate high-emotion discussions','Build fair accountability agreements','Communicate trade-offs transparently'], ARRAY['Read stakeholder perspectives carefully','Choose an intervention strategy','Explain your reasoning to document leadership judgment','Inspect consequence impacts on team morale and trust'], 'from-[#7041C5] to-[#44227F]', 'published'),
  ('job-interview', 'Job Interview', 'Interactive roleplay simulation with an AI-ready HR Recruiter.', 'Practice answering behavioral and situational questions from a realistic recruiter who follows up on your answers and evaluates clarity, relevance, and structure.', 'roleplay', 'beginner', 'individual', 15, 1, 1, ARRAY['Communication','Professional Readiness','Critical Thinking'], ARRAY['Structure answers using context, action, and impact','Respond calmly to follow-up probes','Articulate career motivation clearly'], ARRAY['Choose your target job role and difficulty','Converse with Maya, the HR Recruiter','Answer at least 3-5 turns with specific examples','End the interview to receive rubric-based feedback'], 'from-[#8E5BF0] to-[#5B32A8]', 'published'),
  ('business-startup', 'Business Startup', 'Take an early-stage digital venture from prototype to sustainable traction.', 'Steer a student-founded edtech startup across funding constraints, product pivots, pricing experiments, and co-founder alignment.', 'scenario', 'advanced', 'both', 30, 1, 6, ARRAY['Decision Making','Critical Thinking','Creativity'], ARRAY['Balance burn rate against customer value','Validate assumptions before scaling','Handle co-founder and investor pressure'], ARRAY['Track budget, trust, morale, and momentum','Make irreversible strategic choices each quarter','Defend your reasoning against investor scrutiny','Review your multi-dimension leadership score'], 'from-[#E8A33B] to-[#C67A19]', 'published'),
  ('crisis-management', 'Crisis Management', 'Coordinate a live response when a major campus platform outage strikes.', 'Collaborate in real time with assigned team roles to diagnose root causes, calm stakeholders, prevent misinformation, and restore service trust.', 'scenario', 'advanced', 'multiplayer', 30, 2, 8, ARRAY['Leadership','Adaptability','Problem Solving'], ARRAY['Coordinate under tight time pressure','Communicate accurately during uncertainty','Prioritize recovery actions with limited resources'], ARRAY['Form a team and assign crisis roles','Discuss and submit coordinated team decisions','Adapt when new escalation alerts trigger','Review facilitator feedback and team contributions'], 'from-[#D9485F] to-[#98283B]', 'published'),
  ('career-journey', 'Career Journey', 'Multiplayer virtual board game through real-world career milestones.', 'Roll the digital dice, advance your token across 18 career spaces, draw Skill Challenge, Team Mission, Surprise Event, and Career Decision cards.', 'board_game', 'beginner', 'both', 25, 1, 6, ARRAY['Professional Readiness','Collaboration','Decision Making'], ARRAY['Practice rapid decision-making across career scenarios','Learn from peer perspectives in team missions','Reflect on long-term career values'], ARRAY['Roll the digital dice to advance your token','Draw the digital card matching your landed space','Choose your response and add optional justification','Earn competency points and reach Finish first with strong judgment'], 'from-[#44227F] to-[#7041C5]', 'published')
ON CONFLICT (slug) DO NOTHING;

-- Seed Assessments
INSERT INTO public.assessments (slug, title, category, description, transparency_notice, duration_minutes, is_private)
VALUES
  ('cognitive-reasoning-check', 'Cognitive Reasoning Check', 'cognitive', 'Non-clinical practice covering logical, numerical, verbal, and pattern reasoning.', 'Important: This is a developmental learning activity, NOT a clinically valid IQ test. Formal IQ assessments require validated instruments administered by qualified professionals.', 12, FALSE),
  ('soft-skills-inventory', 'Soft Skills Readiness Profile', 'soft_skills', 'Self-reflection across communication, collaboration, leadership, critical thinking, problem solving, and adaptability.', 'Results help tailor recommended simulations and track growth over time—never as a permanent label of your potential.', 8, FALSE),
  ('self-awareness-reflection', 'Self-Awareness & Career Goals', 'self_awareness', 'Guided prompts to identify core strengths, growth edges, and personal development goals.', 'Personal reflections are private to your account and separated from institutional performance dashboards.', 10, TRUE),
  ('wellbeing-check-in', 'Optional Wellbeing Check-in', 'wellbeing', 'Voluntary mood check-in, self-reported stress level, and personal reflection with supportive resources.', 'STRICT PRIVACY: This check-in is completely voluntary, does NOT diagnose mental health conditions, and is NEVER exposed to facilitators or institutions.', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;
