import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useWriteups } from '@/hooks/useWriteups';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { timeAgo } from '@/lib/utils';

export function WriteupsPage() {
  const { data: writeups = [], isLoading } = useWriteups();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Write-ups</h1>
        <p className="text-sm text-text-secondary">
          Tus procedimientos documentados. Crea uno desde el detalle de una máquina.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : writeups.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Sin write-ups"
          description="Abre una máquina y pulsa 'Crear write-up' para documentar tu procedimiento."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {writeups.map((w) => (
            <Card
              key={w.id}
              className="cursor-pointer p-4 transition-colors hover:bg-bg-card-hover"
              onClick={() => navigate(`/writeups/${w.id}`)}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-text-primary line-clamp-1">{w.title}</h3>
                {w.is_public && <Badge>Público</Badge>}
              </div>
              <p className="mt-1 text-xs text-text-muted">{timeAgo(w.updated_at)}</p>
              {w.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {w.tags.slice(0, 5).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-bg-primary px-1.5 py-0.5 text-[11px] text-text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
