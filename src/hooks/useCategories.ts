import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { SkillCategory } from '@/lib/types';

export function useCategories() {
  return useQuery({
    queryKey: ['skill-categories'],
    staleTime: 1000 * 60 * 60,
    queryFn: async (): Promise<SkillCategory[]> => {
      const { data, error } = await supabase
        .from('skill_categories')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}
