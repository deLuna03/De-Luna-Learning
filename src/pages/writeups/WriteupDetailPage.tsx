import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useWriteup } from '@/hooks/useWriteups';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WriteupViewer } from '@/components/writeups/WriteupViewer';
import { ReferenceWriteups } from '@/components/writeups/ReferenceWriteups';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { ReferenceWriteup } from '@/lib/types';

export function WriteupDetailPage() {
  const { writeupId } = useParams<{ writeupId: string }>();
  const navigate = useNavigate();
  const { data: writeup, isLoading } = useWriteup(writeupId);

  if (isLoading) return <LoadingSpinner label="Cargando write-up…" />;
  if (!writeup) {
    return <Card className="p-8 text-center text-text-secondary">Write-up no encontrado.</Card>;
  }

  const references = (writeup.reference_writeups as unknown as ReferenceWriteup[]) ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/writeups')}>
          <ArrowLeft className="h-4 w-4" /> Volver
        </Button>
        <Button onClick={() => navigate(`/writeups/${writeup.id}/edit`)}>
          <Pencil className="h-4 w-4" /> Editar
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-6">
            <h1 className="text-2xl font-bold text-text-primary">{writeup.title}</h1>
            {writeup.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {writeup.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-bg-primary px-2 py-0.5 text-xs text-text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-6">
              <WriteupViewer content={writeup.content} />
            </div>
          </Card>

          {(writeup.tools_used.length > 0 || writeup.concepts_learned.length > 0) && (
            <Card className="grid gap-4 p-6 sm:grid-cols-2">
              {writeup.tools_used.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-text-primary">Herramientas</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {writeup.tools_used.map((t) => (
                      <span
                        key={t}
                        className="rounded bg-bg-primary px-2 py-0.5 text-xs text-accent-cyan"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {writeup.concepts_learned.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-text-primary">
                    Conceptos aprendidos
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {writeup.concepts_learned.map((c) => (
                      <span
                        key={c}
                        className="rounded bg-accent-purple/15 px-2 py-0.5 text-xs text-accent-purple-light"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        <ReferenceWriteups references={references} />
      </div>
    </div>
  );
}
