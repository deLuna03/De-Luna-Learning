import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import type { Writeup, ReferenceWriteup } from '@/lib/types';
import type { Database } from '@/lib/database.types';

type WriteupInsert = Database['public']['Tables']['writeups']['Insert'];
type WriteupUpdate = Database['public']['Tables']['writeups']['Update'];

export function useWriteups() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['writeups', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Writeup[]> => {
      const { data, error } = await supabase
        .from('writeups')
        .select('*')
        .eq('user_id', user!.id)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useWriteup(writeupId?: string) {
  return useQuery({
    queryKey: ['writeup', writeupId],
    enabled: !!writeupId,
    queryFn: async (): Promise<Writeup | null> => {
      const { data, error } = await supabase
        .from('writeups')
        .select('*')
        .eq('id', writeupId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useWriteupBySession(sessionId?: string) {
  return useQuery({
    queryKey: ['writeup-by-session', sessionId],
    enabled: !!sessionId,
    queryFn: async (): Promise<Writeup | null> => {
      const { data, error } = await supabase
        .from('writeups')
        .select('*')
        .eq('session_id', sessionId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateWriteup() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<WriteupInsert, 'user_id'>) => {
      const { data, error } = await supabase
        .from('writeups')
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['writeups'] });
      qc.invalidateQueries({ queryKey: ['writeup-by-session'] });
    },
  });
}

export function useUpdateWriteup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: WriteupUpdate }) => {
      const { data, error } = await supabase
        .from('writeups')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['writeups'] });
      qc.invalidateQueries({ queryKey: ['writeup', vars.id] });
    },
  });
}

export function useDeleteWriteup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('writeups').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['writeups'] }),
  });
}

/** Llama a la Edge Function para buscar write-ups de referencia. */
export function useSearchReferences() {
  return useMutation({
    mutationFn: async (input: {
      machineName: string;
      platform: string;
      categories: string[];
    }): Promise<ReferenceWriteup[]> => {
      const { data, error } = await supabase.functions.invoke('search-writeups', {
        body: input,
      });
      if (error) throw error;
      return (data?.references ?? []) as ReferenceWriteup[];
    },
  });
}
