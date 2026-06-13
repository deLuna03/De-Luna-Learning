import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import {
  DIFFICULTY_BASE_POINTS,
  DIFFICULTY_FELT_MULTIPLIER,
  DIFFICULTIES,
} from '@/lib/constants';
import type {
  MachineSession,
  MachineStatus,
  Difficulty,
  Platform,
  DifficultyFelt,
} from '@/lib/types';
import type { Database } from '@/lib/database.types';

type SessionInsert = Database['public']['Tables']['machine_sessions']['Insert'];

export interface MachineFilters {
  status?: MachineStatus | 'all';
  platform?: Platform | 'all';
  difficulty?: Difficulty | 'all';
  category?: string | 'all';
}

export function useMachineSessions(filters?: MachineFilters) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['machine-sessions', user?.id, filters],
    enabled: !!user,
    queryFn: async (): Promise<MachineSession[]> => {
      let query = supabase
        .from('machine_sessions')
        .select('*')
        .eq('user_id', user!.id)
        .order('updated_at', { ascending: false });

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      if (filters?.platform && filters.platform !== 'all') {
        query = query.eq('machine_platform', filters.platform);
      }
      if (filters?.difficulty && filters.difficulty !== 'all') {
        query = query.eq('machine_difficulty', filters.difficulty);
      }
      if (filters?.category && filters.category !== 'all') {
        query = query.contains('categories_used', [filters.category]);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useMachineSession(sessionId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['machine-session', sessionId],
    enabled: !!sessionId && !!user,
    queryFn: async (): Promise<MachineSession | null> => {
      const { data, error } = await supabase
        .from('machine_sessions')
        .select('*')
        .eq('id', sessionId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateMachineSession() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: Omit<SessionInsert, 'user_id'>) => {
      const { data, error } = await supabase
        .from('machine_sessions')
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['machine-sessions'] }),
  });
}

export function useUpdateMachineSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Database['public']['Tables']['machine_sessions']['Update'];
    }) => {
      const { data, error } = await supabase
        .from('machine_sessions')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['machine-sessions'] });
      qc.invalidateQueries({ queryKey: ['machine-session', vars.id] });
    },
  });
}

export function useDeleteMachineSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('machine_sessions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['machine-sessions'] }),
  });
}

/**
 * Marca una máquina como completada y actualiza los niveles del usuario
 * según las categorías usadas y la dificultad percibida.
 */
export function useCompleteMachine() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      session,
      difficultyFelt,
    }: {
      session: MachineSession;
      difficultyFelt: DifficultyFelt;
    }) => {
      // 1. Marcar la sesión como completada.
      const { error: updateError } = await supabase
        .from('machine_sessions')
        .update({
          status: 'completed',
          difficulty_felt: difficultyFelt,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', session.id);
      if (updateError) throw updateError;

      // 2. Calcular puntos.
      const difficultyNumeric =
        DIFFICULTIES.find((d) => d.value === session.machine_difficulty)?.numeric ?? 2;
      const basePoints = DIFFICULTY_BASE_POINTS[difficultyNumeric] ?? 10;
      const multiplier = DIFFICULTY_FELT_MULTIPLIER[difficultyFelt] ?? 1.0;
      const pointsToAdd = Math.round(basePoints * multiplier);

      // 3. Actualizar niveles por cada categoría usada.
      if (session.categories_used.length > 0) {
        const { data: categories } = await supabase
          .from('skill_categories')
          .select('id, slug')
          .in('slug', session.categories_used);

        for (const cat of categories ?? []) {
          await supabase.rpc('increment_skill_level', {
            p_user_id: user!.id,
            p_category_id: cat.id,
            p_points: pointsToAdd,
          });
        }
      }

      // 4. Incrementar contador de máquinas pwneadas.
      await supabase.rpc('increment_machines_pwned', { p_user_id: user!.id });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['machine-sessions'] });
      qc.invalidateQueries({ queryKey: ['machine-session'] });
      qc.invalidateQueries({ queryKey: ['skill-levels'] });
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
