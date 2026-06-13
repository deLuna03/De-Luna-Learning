import { useNavigate } from 'react-router-dom';
import { Layers, Sparkles, FileText, FileUp, PencilLine } from 'lucide-react';
import type { FlashcardDeck } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const SOURCE_ICON = {
  manual: PencilLine,
  ai_generated: Sparkles,
  pdf_import: FileUp,
  writeup: FileText,
} as const;

export function DeckCard({ deck }: { deck: FlashcardDeck }) {
  const navigate = useNavigate();
  const Icon = SOURCE_ICON[deck.source] ?? Layers;

  return (
    <Card
      className="cursor-pointer p-4 transition-colors hover:bg-bg-card-hover"
      onClick={() => navigate(`/flashcards/${deck.id}`)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-purple/20">
          <Icon className="h-5 w-5 text-accent-purple-light" />
        </div>
        <Badge variant="secondary">{deck.card_count} cards</Badge>
      </div>
      <h3 className="mt-3 font-semibold text-text-primary line-clamp-1">{deck.name}</h3>
      {deck.description && (
        <p className="mt-1 text-sm text-text-secondary line-clamp-2">{deck.description}</p>
      )}
      {deck.category_slug && (
        <span className="mt-3 inline-block rounded bg-bg-primary px-1.5 py-0.5 text-[11px] text-text-muted">
          {deck.category_slug}
        </span>
      )}
    </Card>
  );
}
