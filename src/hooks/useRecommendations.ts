import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import type { MachineRecommendation } from '@/lib/types';

/** Recomendaciones cacheadas (no expiradas) del usuario. */
export function useRecommendations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['recommendations', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<MachineRecommendation[]> => {
      const { data, error } = await supabase
        .from('machine_recommendations')
        .select('*')
        .eq('user_id', user!.id)
        .gt('expires_at', new Date().toISOString())
        .order('score', { ascending: false })
        .limit(3);
      if (error) throw error;
      return data ?? [];
    },
  });
}

/** Invoca la Edge Function para regenerar recomendaciones. */
export function useGenerateRecommendations() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: { userId: user!.id },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recommendations'] }),
  });
}
