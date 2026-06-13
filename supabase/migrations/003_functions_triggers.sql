-- =============================================
-- PWNotes — Migration 003: Funciones y triggers
-- =============================================

-- Cuando un usuario se registra en Supabase Auth,
-- crear automáticamente su perfil y sus niveles iniciales.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );

  INSERT INTO public.user_skill_levels (user_id, category_id, level_score)
  SELECT NEW.id, id, 0
  FROM public.skill_categories;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Incrementa el nivel de habilidad de un usuario en una categoría.
CREATE OR REPLACE FUNCTION public.increment_skill_level(
  p_user_id UUID,
  p_category_id UUID,
  p_points INT
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.user_skill_levels (user_id, category_id, level_score, machines_completed)
  VALUES (p_user_id, p_category_id, LEAST(p_points, 100), 1)
  ON CONFLICT (user_id, category_id)
  DO UPDATE SET
    level_score = LEAST(public.user_skill_levels.level_score + p_points, 100),
    machines_completed = public.user_skill_levels.machines_completed + 1,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Incrementa el contador de máquinas pwneadas del perfil.
CREATE OR REPLACE FUNCTION public.increment_machines_pwned(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.profiles
  SET total_machines_pwned = total_machines_pwned + 1,
      updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- STORAGE BUCKETS
-- =============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Documentos privados por usuario: carpeta = {user_id}/...
CREATE POLICY "Documentos privados por usuario"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Avatares: lectura pública, escritura del propio usuario.
CREATE POLICY "Avatares lectura pública"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Avatares escritura propia"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Avatares actualización propia"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
