import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import type { Flashcard as FlashcardType, FlashcardProgress, StudyQuality } from '@/lib/types';
import { Flashcard } from './Flashcard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useReviewFlashcard } from '@/hooks/useFlashcards';

export function StudySession({
  deckId,
  cards,
  progress,
}: {
  deckId: string;
  cards: FlashcardType[];
  progress: Record<string, FlashcardProgress>;
}) {
  const navigate = useNavigate();
  const review = useReviewFlashcard();

  // Orden estable de la sesión.
  const queue = useMemo(() => cards, [cards]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [reviewed, setReviewed] = useState(0);
  const [done, setDone] = useState(false);

  const current = queue[index];

  const handleGrade = async (quality: StudyQuality) => {
    if (!current) return;
    await review.mutateAsync({
      flashcardId: current.id,
      quality,
      existing: progress[current.id] ?? null,
    });

    setReviewed((r) => r + 1);
    if (quality !== 'hard') setCorrect((c) => c + 1);

    if (index + 1 >= queue.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  if (queue.length === 0) {
    return (
      <Card className="p-8 text-center text-text-secondary">
        Este deck no tiene flashcards para estudiar.
      </Card>
    );
  }

  if (done) {
    const pct = reviewed > 0 ? Math.round((correct / reviewed) * 100) : 0;
    return (
      <Card className="flex flex-col items-center p-10 text-center">
        <Trophy className="mb-4 h-12 w-12 text-accent-amber" />
        <h2 className="text-xl font-bold text-text-primary">¡Sesión completada!</h2>
        <p className="mt-2 text-text-secondary">
          Revisaste <strong className="text-text-primary">{reviewed}</strong> cards ·{' '}
          <strong className="text-accent-green">{correct}</strong> acertadas ({pct}%)
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" onClick={() => navigate(`/flashcards/${deckId}`)}>
            Volver al deck
          </Button>
          <Button
            onClick={() => {
              setIndex(0);
              setFlipped(false);
              setCorrect(0);
              setReviewed(0);
              setDone(false);
            }}
          >
            Estudiar de nuevo
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm text-text-secondary">
          <span>
            Card {index + 1} de {queue.length}
          </span>
          <span>{correct} acertadas</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-bg-card">
          <div
            className="h-full bg-accent-purple transition-all"
            style={{ width: `${(index / queue.length) * 100}%` }}
          />
        </div>
      </div>

      <Flashcard
        front={current.front}
        back={current.back}
        exampleCode={current.example_code}
        hint={current.hint}
        isFlipped={flipped}
        onFlip={() => setFlipped((f) => !f)}
      />

      {flipped ? (
        <div className="grid grid-cols-3 gap-3">
          <Button variant="destructive" onClick={() => handleGrade('hard')} disabled={review.isPending}>
            Difícil
          </Button>
          <Button variant="secondary" onClick={() => handleGrade('good')} disabled={review.isPending}>
            Bien
          </Button>
          <Button variant="cyan" onClick={() => handleGrade('easy')} disabled={review.isPending}>
            Fácil
          </Button>
        </div>
      ) : (
        <Button className="w-full" onClick={() => setFlipped(true)}>
          Revelar respuesta
        </Button>
      )}
    </div>
  );
}
