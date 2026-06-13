import toast from 'react-hot-toast';
import { Sparkles, RefreshCw, Plus, ExternalLink } from 'lucide-react';
import { useRecommendations, useGenerateRecommendations } from '@/hooks/useRecommendations';
import { useCreateMachineSession } from '@/hooks/useMachines';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DifficultyBadge } from '@/components/machines/DifficultyBadge';
import { PlatformBadge } from '@/components/machines/PlatformBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import type { Difficulty, MachineRecommendation } from '@/lib/types';

export function MachineSuggestions() {
  const { data: recs = [], isLoading } = useRecommendations();
  const generate = useGenerateRecommendations();
  const createSession = useCreateMachineSession();

  const handleAdd = async (r: MachineRecommendation) => {
    try {
      await createSession.mutateAsync({
        machine_name: r.machine_name,
        machine_platform: r.machine_platform,
        machine_difficulty: r.machine_difficulty,
        status: 'pending',
        categories_used: r.machine_categories,
        machine_id: null,
      });
      toast.success(`"${r.machine_name}" agregada a tu lista.`);
    } catch {
      toast.error('No se pudo agregar.');
    }
  };

  const handleGenerate = async () => {
    try {
      await generate.mutateAsync();
      toast.success('Sugerencias actualizadas.');
    } catch {
      toast.error('No se pudieron generar sugerencias (¿Edge Function configurada?).');
    }
  };

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-purple-light" />
          <h2 className="font-semibold text-text-primary">Máquinas sugeridas para ti</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleGenerate}
          disabled={generate.isPending}
        >
          <RefreshCw className={`h-4 w-4 ${generate.isPending ? 'animate-spin' : ''}`} />
          Refrescar
        </Button>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : recs.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Sin sugerencias todavía"
          description="Genera recomendaciones basadas en tu historial con un clic."
          action={
            <Button onClick={handleGenerate} disabled={generate.isPending}>
              {generate.isPending ? 'Generando…' : 'Generar sugerencias'}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          {recs.map((r) => (
            <div key={r.id} className="flex flex-col rounded-md border border-border bg-bg-primary p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-text-primary line-clamp-1">{r.machine_name}</h3>
                <PlatformBadge platform={r.machine_platform} />
              </div>
              <div className="mt-2">
                <DifficultyBadge difficulty={r.machine_difficulty as Difficulty} />
              </div>
              <p className="mt-2 flex-1 text-xs text-text-secondary line-clamp-3">
                {r.recommendation_reason}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button size="sm" className="flex-1" onClick={() => handleAdd(r)}>
                  <Plus className="h-3.5 w-3.5" /> Agregar
                </Button>
                {r.external_url && (
                  <a
                    href={r.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-text-muted hover:text-text-primary"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
