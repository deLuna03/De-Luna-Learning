import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Play, Plus, Trash2, Share2 } from 'lucide-react';
import {
  useDeck,
  useFlashcards,
  useDeleteFlashcard,
  useUpdateDeck,
} from '@/hooks/useFlashcards';
import { useMyTeam } from '@/hooks/useTeam';
import { FlashcardCreator } from '@/components/flashcards/FlashcardCreator';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';

export function DeckDetailPage() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { data: deck, isLoading } = useDeck(deckId);
  const { data: cards = [] } = useFlashcards(deckId);
  const { data: team } = useMyTeam();
  const deleteCard = useDeleteFlashcard();
  const updateDeck = useUpdateDeck();
  const [createOpen, setCreateOpen] = useState(false);

  if (isLoading) return <LoadingSpinner label="Cargando deck…" />;
  if (!deck) {
    return <Card className="p-8 text-center text-text-secondary">Deck no encontrado.</Card>;
  }

  const toggleShare = async () => {
    if (!team) {
      toast.error('Únete a un equipo primero para compartir.');
      return;
    }
    await updateDeck.mutateAsync({
      id: deck.id,
      updates: { is_shared_with_team: !deck.is_shared_with_team, team_id: team.id },
    });
    toast.success(deck.is_shared_with_team ? 'Dejó de compartirse.' : 'Compartido con el equipo.');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/flashcards')}>
        <ArrowLeft className="h-4 w-4" /> Volver
      </Button>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{deck.name}</h1>
            {deck.description && (
              <p className="mt-1 text-sm text-text-secondary">{deck.description}</p>
            )}
            <p className="mt-2 text-xs text-text-muted">{deck.card_count} flashcards</p>
          </div>
          <Button
            disabled={cards.length === 0}
            onClick={() => navigate(`/flashcards/${deck.id}/study`)}
          >
            <Play className="h-4 w-4" /> Estudiar
          </Button>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Agregar flashcard
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleShare}>
            <Share2 className="h-4 w-4" />
            {deck.is_shared_with_team ? 'Compartido' : 'Compartir con equipo'}
          </Button>
        </div>
      </Card>

      {cards.length === 0 ? (
        <EmptyState
          title="Sin flashcards"
          description="Agrega tu primera flashcard a este deck."
          action={<Button onClick={() => setCreateOpen(true)}>Agregar flashcard</Button>}
        />
      ) : (
        <div className="space-y-2">
          {cards.map((c) => (
            <Card key={c.id} className="flex items-start justify-between gap-3 p-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary">{c.front}</p>
                <p className="mt-1 text-sm text-text-secondary">{c.back}</p>
                {c.example_code && (
                  <pre className="mt-2 overflow-x-auto rounded bg-bg-primary p-2 font-mono text-xs text-accent-cyan">
                    {c.example_code}
                  </pre>
                )}
              </div>
              <button
                className="text-text-muted hover:text-accent-red"
                onClick={() => deleteCard.mutate({ id: c.id, deckId: deck.id })}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <FlashcardCreator deckId={deck.id} open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
