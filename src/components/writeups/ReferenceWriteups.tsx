import { ExternalLink, BookMarked } from 'lucide-react';
import type { ReferenceWriteup } from '@/lib/types';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export function ReferenceWriteups({
  references,
  loading,
}: {
  references: ReferenceWriteup[];
  loading?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <BookMarked className="h-4 w-4 text-accent-cyan" />
        <h3 className="text-sm font-semibold text-text-primary">Write-ups de referencia</h3>
      </div>

      {loading ? (
        <LoadingSpinner label="Buscando referencias…" />
      ) : references.length === 0 ? (
        <p className="text-sm text-text-muted">
          Aún no hay referencias. Usa "Buscar referencias con IA" para encontrar write-ups
          públicos.
        </p>
      ) : (
        <ul className="space-y-3">
          {references.map((ref, i) => (
            <li key={i} className="rounded-md border border-border bg-bg-primary p-3">
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-sm font-medium text-accent-cyan hover:underline"
              >
                <span className="line-clamp-1">{ref.title}</span>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              </a>
              <p className="mt-1 text-xs text-text-secondary line-clamp-2">{ref.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
