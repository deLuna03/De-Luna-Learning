import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import type { Profile, UserSkillLevelWithCategory } from '@/lib/types';
import type { Database } from '@/lib/database.types';

type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

/** Perfil del usuario actual (o de un username concreto). */
export function useProfile(username?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['profile', username ?? user?.id],
    enabled: !!user || !!username,
    queryFn: async (): Promise<Profile | null> => {
      const query = supabase.from('profiles').select('*');
      const { data, error } = username
        ? await query.eq('username', username).maybeSingle()
        : await query.eq('id', user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Niveles por categoría de un usuario. */
export function useSkillLevels(userId?: string) {
  const { user } = useAuth();
  const targetId = userId ?? user?.id;

  return useQuery({
    queryKey: ['skill-levels', targetId],
    enabled: !!targetId,
    queryFn: async (): Promise<UserSkillLevelWithCategory[]> => {
      const { data, error } = await supabase
        .from('user_skill_levels')
        .select('*, skill_categories(name, slug, color, icon)')
        .eq('user_id', targetId!);
      if (error) throw error;
      return (data ?? []) as unknown as UserSkillLevelWithCategory[];
    },
  });
}

export function useUpdateProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (updates: ProfileUpdate) => {
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user!.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
