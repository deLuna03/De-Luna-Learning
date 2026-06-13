import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

export function Flashcard({
  front,
  back,
  exampleCode,
  hint,
  isFlipped,
  onFlip,
}: {
  front: string;
  back: string;
  exampleCode?: string | null;
  hint?: string | null;
  isFlipped: boolean;
  onFlip: () => void;
}) {
  return (
    <div className="flip-card h-80 w-full cursor-pointer select-none" onClick={onFlip}>
      <div className={cn('flip-card-inner', isFlipped && 'is-flipped')}>
        {/* Frente */}
        <div className="flip-card-face flex flex-col items-center justify-center rounded-lg border border-border bg-bg-card p-6 text-center">
          <span className="mb-3 text-xs uppercase tracking-wide text-text-muted">Pregunta</span>
          <div className="prose-pw max-w-none text-lg">
            <ReactMarkdown>{front}</ReactMarkdown>
          </div>
          {hint && (
            <p className="mt-4 text-xs italic text-text-muted">💡 Pista: {hint}</p>
          )}
          <span className="absolute bottom-3 text-xs text-text-muted">Clic para revelar</span>
        </div>

        {/* Reverso */}
        <div className="flip-card-face flip-card-back flex flex-col items-center justify-center overflow-y-auto rounded-lg border border-accent-purple/40 bg-bg-card p-6 text-center">
          <span className="mb-3 text-xs uppercase tracking-wide text-text-muted">Respuesta</span>
          <div className="prose-pw max-w-none">
            <ReactMarkdown>{back}</ReactMarkdown>
          </div>
          {exampleCode && (
            <pre className="mt-4 w-full overflow-x-auto rounded-md border border-border bg-bg-primary p-3 text-left font-mono text-xs text-accent-cyan">
              {exampleCode}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
