import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Search, Sparkles, Loader2 } from 'lucide-react';
import { useWriteup, useUpdateWriteup, useSearchReferences } from '@/hooks/useWriteups';
import { useMachineSession } from '@/hooks/useMachines';
import { useGenerateFlashcards } from '@/hooks/useFlashcards';
import { WriteupEditor } from '@/components/writeups/WriteupEditor';
import { ReferenceWriteups } from '@/components/writeups/ReferenceWriteups';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { ReferenceWriteup } from '@/lib/types';

export function WriteupEditPage() {
  const { writeupId } = useParams<{ writeupId: string }>();
  const navigate = useNavigate();
  const { data: writeup, isLoading } = useWriteup(writeupId);
  const { data: session } = useMachineSession(writeup?.session_id);
  const updateWriteup = useUpdateWriteup();
  const searchRefs = useSearchReferences();
  const generateCards = useGenerateFlashcards();

  const [references, setReferences] = useState<ReferenceWriteup[] | null>(null);

  if (isLoading) return <LoadingSpinner label="Cargando editor…" />;
  if (!writeup) {
    return <Card className="p-8 text-center text-text-secondary">Write-up no encontrado.</Card>;
  }

  const initialRefs =
    references ?? ((writeup.reference_writeups as unknown as ReferenceWriteup[]) ?? []);

  const handleSearchRefs = async () => {
    if (!session) {
      toast.error('No se encontró la máquina asociada.');
      return;
    }
    try {
      const refs = await searchRefs.mutateAsync({
        machineName: session.machine_name,
        platform: session.machine_platform,
        categories: session.categories_used,
      });
      setReferences(refs);
      await updateWriteup.mutateAsync({
        id: writeup.id,
        updates: { reference_writeups: refs as unknown as never },
      });
      toast.success(`${refs.length} referencias encontradas.`);
    } catch {
      toast.error('No se pudieron buscar referencias (¿Edge Function configurada?).');
    }
  };

  const handleGenerateCards = async () => {
    try {
      const res = await generateCards.mutateAsync({
        writeupId: writeup.id,
        deckName: `Flashcards: ${writeup.title}`,
      });
      toast.success(`Deck generado${res?.count ? ` con ${res.count} cards` : ''}.`);
      navigate('/flashcards');
    } catch {
      toast.error('No se pudieron generar flashcards (¿Edge Function configurada?).');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/writeups/${writeup.id}`)}>
          <ArrowLeft className="h-4 w-4" /> Ver write-up
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSearchRefs} disabled={searchRefs.isPending}>
            {searchRefs.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Buscar referencias
          </Button>
          <Button onClick={handleGenerateCards} disabled={generateCards.isPending}>
            {generateCards.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generar flashcards
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <WriteupEditor
            writeup={writeup}
            onSave={async (draft) => {
              await updateWriteup.mutateAsync({ id: writeup.id, updates: draft });
            }}
          />
        </Card>
        <ReferenceWriteups references={initialRefs} loading={searchRefs.isPending} />
      </div>
    </div>
  );
}
