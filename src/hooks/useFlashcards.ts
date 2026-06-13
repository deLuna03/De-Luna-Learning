import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { sm2Update, qualityMap, nextReviewDate, type SM2Card } from '@/lib/sm2';
import type {
  FlashcardDeck,
  Flashcard,
  FlashcardProgress,
  StudyQuality,
  GeneratedFlashcard,
} from '@/lib/types';
import type { Database } from '@/lib/database.types';

type DeckInsert = Database['public']['Tables']['flashcard_decks']['Insert'];
type FlashcardInsert = Database['public']['Tables']['flashcards']['Insert'];

export function useDecks(scope: 'mine' | 'team' = 'mine') {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['decks', user?.id, scope],
    enabled: !!user,
    queryFn: async (): Promise<FlashcardDeck[]> => {
      let query = supabase
        .from('flashcard_decks')
        .select('*')
        .order('updated_at', { ascending: false });
      if (scope === 'mine') {
        query = query.eq('user_id', user!.id);
      } else {
        query = query.eq('is_shared_with_team', true).neq('user_id', user!.id);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useDeck(deckId?: string) {
  return useQuery({
    queryKey: ['deck', deckId],
    enabled: !!deckId,
    queryFn: async (): Promise<FlashcardDeck | null> => {
      const { data, error } = await supabase
        .from('flashcard_decks')
        .select('*')
        .eq('id', deckId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useFlashcards(deckId?: string) {
  return useQuery({
    queryKey: ['flashcards', deckId],
    enabled: !!deckId,
    queryFn: async (): Promise<Flashcard[]> => {
      const { data, error } = await supabase
        .from('flashcards')
        .select('*')
        .eq('deck_id', deckId!)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateDeck() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<DeckInsert, 'user_id'>) => {
      const { data, error } = await supabase
        .from('flashcard_decks')
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['decks'] }),
  });
}

export function useUpdateDeck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Database['public']['Tables']['flashcard_decks']['Update'];
    }) => {
      const { data, error } = await supabase
        .from('flashcard_decks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['decks'] });
      qc.invalidateQueries({ queryKey: ['deck', vars.id] });
    },
  });
}

export function useDeleteDeck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('flashcard_decks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['decks'] }),
  });
}

export function useCreateFlashcard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: FlashcardInsert) => {
      const { data, error } = await supabase.from('flashcards').insert(input).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['flashcards', vars.deck_id] });
      qc.invalidateQueries({ queryKey: ['deck', vars.deck_id] });
    },
  });
}

/** Crea varias flashcards de golpe (p.ej. generadas por IA). */
export function useCreateFlashcardsBulk() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ deckId, cards }: { deckId: string; cards: GeneratedFlashcard[] }) => {
      const rows: FlashcardInsert[] = cards.map((c) => ({
        deck_id: deckId,
        front: c.front,
        back: c.back,
        tags: c.tags ?? [],
        example_code: c.example_code ?? null,
        hint: c.hint ?? null,
      }));
      const { data, error } = await supabase.from('flashcards').insert(rows).select();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['flashcards', vars.deckId] });
      qc.invalidateQueries({ queryKey: ['decks'] });
    },
  });
}

export function useDeleteFlashcard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; deckId: string }) => {
      const { error } = await supabase.from('flashcards').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['flashcards', vars.deckId] });
      qc.invalidateQueries({ queryKey: ['deck', vars.deckId] });
    },
  });
}

/** Progreso del usuario para las cards de un deck (mapa flashcard_id -> progreso). */
export function useDeckProgress(deckId?: string, cardIds: string[] = []) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['deck-progress', deckId, user?.id, cardIds.length],
    enabled: !!user && !!deckId && cardIds.length > 0,
    queryFn: async (): Promise<Record<string, FlashcardProgress>> => {
      const { data, error } = await supabase
        .from('flashcard_progress')
        .select('*')
        .eq('user_id', user!.id)
        .in('flashcard_id', cardIds);
      if (error) throw error;
      const map: Record<string, FlashcardProgress> = {};
      for (const row of data ?? []) map[row.flashcard_id] = row;
      return map;
    },
  });
}

/** Número de flashcards pendientes de revisar hoy (todas las del usuario). */
export function useDueCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['due-count', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<number> => {
      const { count, error } = await supabase
        .from('flashcard_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .lte('next_review_at', new Date().toISOString());
      if (error) throw error;
      return count ?? 0;
    },
  });
}

/** Aplica SM-2 y persiste el progreso tras revisar una flashcard. */
export function useReviewFlashcard() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      flashcardId,
      quality,
      existing,
    }: {
      flashcardId: string;
      quality: StudyQuality;
      existing?: FlashcardProgress | null;
    }) => {
      const q = qualityMap[quality];
      const prev: SM2Card = {
        easeFactor: existing?.ease_factor ?? 2.5,
        intervalDays: existing?.interval_days ?? 1,
        repetitions: existing?.repetitions ?? 0,
      };
      const next = sm2Update(prev, q);
      const isCorrect = q >= 3;

      const { error } = await supabase.from('flashcard_progress').upsert(
        {
          user_id: user!.id,
          flashcard_id: flashcardId,
          ease_factor: next.easeFactor,
          interval_days: next.intervalDays,
          repetitions: next.repetitions,
          next_review_at: nextReviewDate(next.intervalDays),
          last_reviewed_at: new Date().toISOString(),
          last_quality: q,
          total_reviews: (existing?.total_reviews ?? 0) + 1,
          correct_reviews: (existing?.correct_reviews ?? 0) + (isCorrect ? 1 : 0),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,flashcard_id' }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['due-count'] });
      qc.invalidateQueries({ queryKey: ['deck-progress'] });
    },
  });
}

/** Genera flashcards de un write-up vía Edge Function. */
export function useGenerateFlashcards() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { writeupId: string; deckName: string }) => {
      const { data, error } = await supabase.functions.invoke('generate-flashcards', {
        body: input,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['decks'] });
    },
  });
}
