-- =============================================
-- PWNotes — Migration 002: Row Level Security
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skill_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE machine_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE writeups ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE machine_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- Helper: evita recursión infinita en políticas de team_members.
-- SECURITY DEFINER ejecuta con privilegios del owner, saltándose RLS.
CREATE OR REPLACE FUNCTION public.is_team_member(p_team_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.team_members
    WHERE team_id = p_team_id AND user_id = p_user_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- =============================================
-- PROFILES
-- =============================================
CREATE POLICY "Perfiles visibles para usuarios autenticados"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Usuarios editan solo su perfil"
  ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE POLICY "Usuarios crean su propio perfil"
  ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- =============================================
-- SKILL_CATEGORIES
-- =============================================
CREATE POLICY "Categorías visibles para todos"
  ON skill_categories FOR SELECT TO authenticated USING (true);

-- =============================================
-- USER_SKILL_LEVELS
-- =============================================
CREATE POLICY "Ver mis propios niveles"
  ON user_skill_levels FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Gestionar mis propios niveles"
  ON user_skill_levels FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- TEAMS
-- =============================================
CREATE POLICY "Ver equipos donde soy miembro"
  ON teams FOR SELECT TO authenticated
  USING (public.is_team_member(id, auth.uid()) OR owner_id = auth.uid());

CREATE POLICY "Crear equipos"
  ON teams FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Solo el owner puede editar el equipo"
  ON teams FOR UPDATE TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "Solo el owner puede borrar el equipo"
  ON teams FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- =============================================
-- TEAM_MEMBERS
-- =============================================
CREATE POLICY "Ver miembros de mis equipos"
  ON team_members FOR SELECT TO authenticated
  USING (public.is_team_member(team_id, auth.uid()));

CREATE POLICY "Unirse a un equipo"
  ON team_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Salir o ser removido del equipo"
  ON team_members FOR DELETE TO authenticated
  USING (
    auth.uid() = user_id
    OR team_id IN (SELECT id FROM teams WHERE owner_id = auth.uid())
  );

-- =============================================
-- TEAM_INVITATIONS
-- =============================================
CREATE POLICY "Ver invitaciones donde soy invitado o invitador"
  ON team_invitations FOR SELECT TO authenticated
  USING (auth.uid() = invitee_id OR auth.uid() = inviter_id);

CREATE POLICY "Crear invitaciones si soy miembro del equipo"
  ON team_invitations FOR INSERT TO authenticated WITH CHECK (auth.uid() = inviter_id);

CREATE POLICY "Actualizar mis invitaciones recibidas"
  ON team_invitations FOR UPDATE TO authenticated
  USING (auth.uid() = invitee_id OR auth.uid() = inviter_id);

-- =============================================
-- MACHINES
-- =============================================
CREATE POLICY "Máquinas visibles para todos los autenticados"
  ON machines FOR SELECT TO authenticated USING (true);

CREATE POLICY "Autenticados pueden insertar máquinas"
  ON machines FOR INSERT TO authenticated WITH CHECK (true);

-- =============================================
-- MACHINE_SESSIONS
-- =============================================
CREATE POLICY "Ver mis propias sesiones"
  ON machine_sessions FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR (team_id IS NOT NULL AND public.is_team_member(team_id, auth.uid()))
  );

CREATE POLICY "Gestionar mis sesiones"
  ON machine_sessions FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- WRITEUPS
-- =============================================
CREATE POLICY "Ver write-ups propios o públicos"
  ON writeups FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Gestionar mis write-ups"
  ON writeups FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- FLASHCARD_DECKS
-- =============================================
CREATE POLICY "Ver decks propios o compartidos con mi equipo"
  ON flashcard_decks FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR (is_shared_with_team = TRUE AND public.is_team_member(team_id, auth.uid()))
  );

CREATE POLICY "Gestionar mis decks"
  ON flashcard_decks FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- FLASHCARDS
-- =============================================
CREATE POLICY "Ver flashcards de decks accesibles"
  ON flashcards FOR SELECT TO authenticated
  USING (
    deck_id IN (
      SELECT id FROM flashcard_decks
      WHERE user_id = auth.uid()
      OR (is_shared_with_team = TRUE AND public.is_team_member(team_id, auth.uid()))
    )
  );

CREATE POLICY "Gestionar flashcards de mis decks"
  ON flashcards FOR ALL TO authenticated
  USING (deck_id IN (SELECT id FROM flashcard_decks WHERE user_id = auth.uid()))
  WITH CHECK (deck_id IN (SELECT id FROM flashcard_decks WHERE user_id = auth.uid()));

-- =============================================
-- FLASHCARD_PROGRESS
-- =============================================
CREATE POLICY "Ver y gestionar mi propio progreso"
  ON flashcard_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- DOCUMENTS
-- =============================================
CREATE POLICY "Ver mis documentos"
  ON documents FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Gestionar mis documentos"
  ON documents FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- NOTIFICATIONS
-- =============================================
CREATE POLICY "Ver mis notificaciones"
  ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Actualizar mis notificaciones"
  ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- =============================================
-- MACHINE_RECOMMENDATIONS
-- =============================================
CREATE POLICY "Ver mis recomendaciones"
  ON machine_recommendations FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Gestionar mis recomendaciones"
  ON machine_recommendations FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- STUDY_SESSIONS
-- =============================================
CREATE POLICY "Ver y gestionar mis sesiones de estudio"
  ON study_sessions FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
