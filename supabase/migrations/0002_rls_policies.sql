-- ============================================================================
-- SKILLORA — Migration 0002: Role-Based Row Level Security (RLS) Policies
-- Ensures strict privacy for wellbeing data and proper RBAC isolation.
-- ============================================================================

-- Helper functions
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'super_admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_facilitator_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('facilitator', 'super_admin')
  );
$$;

-- Enable RLS across all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institution_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenario_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenario_choices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenario_consequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_rubrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.development_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.development_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- USERS & PROFILES
CREATE POLICY users_read_self_or_admin ON public.users
  FOR SELECT USING (id = auth.uid() OR public.is_admin() OR public.current_user_role() IN ('facilitator', 'institution'));
CREATE POLICY users_update_admin ON public.users
  FOR UPDATE USING (public.is_admin());

CREATE POLICY profiles_read_self_or_staff ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin() OR public.current_user_role() IN ('facilitator', 'institution'));
CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin());

-- PUBLIC CATALOG (Games, Categories, Skills, Assessments)
CREATE POLICY game_categories_read_all ON public.game_categories FOR SELECT USING (TRUE);
CREATE POLICY skill_categories_read_all ON public.skill_categories FOR SELECT USING (TRUE);

CREATE POLICY games_read_published_or_staff ON public.games
  FOR SELECT USING (status = 'published' OR created_by = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY games_manage_staff ON public.games
  FOR ALL USING (public.is_facilitator_or_admin());

CREATE POLICY missions_manage_owner_or_admin ON public.missions
  FOR ALL USING (created_by = auth.uid() OR public.is_admin());

CREATE POLICY scenarios_read_all ON public.scenarios FOR SELECT USING (TRUE);
CREATE POLICY scenarios_manage_staff ON public.scenarios FOR ALL USING (public.is_facilitator_or_admin());
CREATE POLICY stages_read_all ON public.scenario_stages FOR SELECT USING (TRUE);
CREATE POLICY choices_read_all ON public.scenario_choices FOR SELECT USING (TRUE);
CREATE POLICY consequences_read_all ON public.scenario_consequences FOR SELECT USING (TRUE);

-- INSTITUTIONS
CREATE POLICY institutions_read_member_or_admin ON public.institutions
  FOR SELECT USING (
    public.is_admin() OR
    EXISTS (SELECT 1 FROM public.institution_members im WHERE im.institution_id = id AND im.user_id = auth.uid())
  );
CREATE POLICY institutions_admin_write ON public.institutions
  FOR ALL USING (public.is_admin());

-- MULTIPLAYER SESSIONS & EVENTS
CREATE POLICY sessions_select_participants_or_host ON public.game_sessions
  FOR SELECT USING (
    host_id = auth.uid()
    OR public.is_facilitator_or_admin()
    OR EXISTS (SELECT 1 FROM public.session_participants sp WHERE sp.session_id = id AND sp.user_id = auth.uid())
  );
CREATE POLICY sessions_insert_authenticated ON public.game_sessions
  FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY sessions_update_host_or_staff ON public.game_sessions
  FOR UPDATE USING (host_id = auth.uid() OR public.is_facilitator_or_admin());

CREATE POLICY participants_select_in_session ON public.session_participants
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_facilitator_or_admin()
    OR EXISTS (SELECT 1 FROM public.session_participants sp2 WHERE sp2.session_id = session_id AND sp2.user_id = auth.uid())
  );
CREATE POLICY participants_insert_self ON public.session_participants
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY participants_update_self_or_staff ON public.session_participants
  FOR UPDATE USING (user_id = auth.uid() OR public.is_facilitator_or_admin());

CREATE POLICY teams_select_in_session ON public.teams FOR SELECT USING (
  public.is_facilitator_or_admin() OR
  EXISTS (SELECT 1 FROM public.session_participants sp WHERE sp.session_id = session_id AND sp.user_id = auth.uid())
);
CREATE POLICY events_select_in_session ON public.game_events FOR SELECT USING (
  public.is_facilitator_or_admin() OR
  EXISTS (SELECT 1 FROM public.session_participants sp WHERE sp.session_id = session_id AND sp.user_id = auth.uid())
);

-- SUBMISSIONS & EVALUATIONS
CREATE POLICY submissions_read_owner_or_staff ON public.submissions
  FOR SELECT USING (user_id = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY submissions_insert_owner ON public.submissions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY evaluations_read_owner_or_staff ON public.evaluations
  FOR SELECT USING (user_id = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY evaluations_write_staff ON public.evaluations
  FOR ALL USING (public.is_facilitator_or_admin());

-- SKILL PROFILES, GOALS, ACHIEVEMENTS
CREATE POLICY skill_profiles_owner_or_staff ON public.skill_profiles
  FOR SELECT USING (user_id = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY skill_progress_owner_or_staff ON public.skill_progress
  FOR SELECT USING (user_id = auth.uid() OR public.is_facilitator_or_admin());
CREATE POLICY dev_plans_owner ON public.development_plans FOR ALL USING (user_id = auth.uid());
CREATE POLICY dev_goals_owner ON public.development_goals FOR ALL USING (user_id = auth.uid());
CREATE POLICY achievements_owner_or_staff ON public.achievements
  FOR SELECT USING (user_id = auth.uid() OR public.is_facilitator_or_admin());

-- ASSESSMENTS — STRICT PRIVACY FOR WELLBEING & SELF-AWARENESS
CREATE POLICY assessments_read_all ON public.assessments FOR SELECT USING (TRUE);
CREATE POLICY assessment_questions_read_all ON public.assessment_questions FOR SELECT USING (TRUE);

-- IMPORTANT: Private wellbeing check-ins and personal reflections are readable ONLY by the owning user!
-- Neither facilitators, institutions, nor super_admins may read private wellbeing rows directly.
CREATE POLICY assessment_results_strict_privacy ON public.assessment_results
  FOR SELECT USING (
    user_id = auth.uid()
    OR (is_private = FALSE AND category NOT IN ('wellbeing', 'self_awareness') AND public.is_facilitator_or_admin())
  );
CREATE POLICY assessment_results_insert_self ON public.assessment_results
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- AI CONVERSATIONS (Owner + assigned facilitator review)
CREATE POLICY ai_conversations_owner_or_staff ON public.ai_conversations
  FOR ALL USING (user_id = auth.uid() OR public.is_facilitator_or_admin());

-- NOTIFICATIONS
CREATE POLICY notifications_owner ON public.notifications FOR ALL USING (user_id = auth.uid());

-- AUDIT LOGS (Super Admin only)
CREATE POLICY audit_logs_admin_only ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY audit_logs_insert_authenticated ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
