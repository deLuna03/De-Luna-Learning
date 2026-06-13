import { useParams, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useDeck, useFlashcards, useDeckProgress } from '@/hooks/useFlashcards';
import { StudySession } from '@/components/flashcards/StudySession';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export function StudyPage() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { data: deck } = useDeck(deckId);
  const { data: cards = [], isLoading } = useFlashcards(deckId);
  const cardIds = cards.map((c) => c.id);
  const { data: progress = {}, isLoading: progressLoading } = useDeckProgress(deckId, cardIds);

  if (isLoading || progressLoading) return <LoadingSpinner label="Preparando sesión…" />;

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-text-primary">
            Estudiando: {deck?.name ?? ''}
          </h1>
          <button
            onClick={() => navigate(`/flashcards/${deckId}`)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:bg-bg-card-hover"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {deckId && <StudySession deckId={deckId} cards={cards} progress={progress} />}
      </div>
    </div>
  );
}
