import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, UploadCloud, FileText, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useCreateDeck, useCreateFlashcardsBulk } from '@/hooks/useFlashcards';
import type { GeneratedFlashcard } from '@/lib/types';

type Phase = 'idle' | 'uploading' | 'processing' | 'preview' | 'saving';

export function PDFUploader({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const createDeck = useCreateDeck();
  const createBulk = useCreateFlashcardsBulk();
  const fileRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [deckName, setDeckName] = useState('');
  const [cards, setCards] = useState<GeneratedFlashcard[]>([]);

  const reset = () => {
    setPhase('idle');
    setDeckName('');
    setCards([]);
  };

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast.error('Solo se aceptan archivos PDF.');
      return;
    }
    setDeckName(file.name.replace(/\.pdf$/i, ''));
    setPhase('uploading');

    try {
      const path = `${user!.id}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from('documents').upload(path, file);
      if (upErr) throw upErr;

      const { data: doc, error: docErr } = await supabase
        .from('documents')
        .insert({
          user_id: user!.id,
          name: file.name,
          file_path: path,
          file_size_bytes: file.size,
          status: 'processing',
        })
        .select()
        .single();
      if (docErr) throw docErr;

      setPhase('processing');
      const { data, error } = await supabase.functions.invoke('process-pdf', {
        body: { documentId: doc.id, userId: user!.id },
      });
      if (error) throw error;

      const generated: GeneratedFlashcard[] = data?.flashcards ?? [];
      if (generated.length === 0) {
        toast.error('No se pudieron generar flashcards de este PDF.');
        setPhase('idle');
        return;
      }
      setCards(generated);
      setPhase('preview');
    } catch (err) {
      console.error(err);
      toast.error('Error procesando el PDF.');
      setPhase('idle');
    }
  };

  const handleSave = async () => {
    if (cards.length === 0) return;
    setPhase('saving');
    try {
      const deck = await createDeck.mutateAsync({
        name: deckName.trim() || 'Deck importado',
        source: 'pdf_import',
        description: 'Generado desde PDF con IA',
      });
      await createBulk.mutateAsync({ deckId: deck.id, cards });
      toast.success(`Deck creado con ${cards.length} flashcards.`);
      reset();
      onOpenChange(false);
    } catch {
      toast.error('No se pudieron guardar las flashcards.');
      setPhase('preview');
    }
  };

  const busy = phase === 'uploading' || phase === 'processing' || phase === 'saving';
  const phaseLabel =
    phase === 'uploading'
      ? 'Subiendo PDF…'
      : phase === 'processing'
        ? 'Extrayendo texto y generando flashcards…'
        : phase === 'saving'
          ? 'Guardando…'
          : '';

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!busy) {
          if (!o) reset();
          onOpenChange(o);
        }
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar PDF → Flashcards</DialogTitle>
          <DialogDescription>
            Sube tus apuntes en PDF y la IA generará flashcards automáticamente.
          </DialogDescription>
        </DialogHeader>

        {phase === 'idle' && (
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-bg-primary px-6 py-12 text-center transition-colors hover:border-accent-purple"
          >
            <UploadCloud className="mb-3 h-10 w-10 text-text-muted" />
            <p className="text-sm font-medium text-text-primary">
              Arrastra un PDF aquí o haz clic para seleccionar
            </p>
            <p className="mt-1 text-xs text-text-muted">Máx. ~10MB</p>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </div>
        )}

        {busy && (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <Loader2 className="h-8 w-8 animate-spin text-accent-purple" />
            <p className="text-sm text-text-secondary">{phaseLabel}</p>
          </div>
        )}

        {phase === 'preview' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deck-name">Nombre del deck</Label>
              <Input
                id="deck-name"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
              />
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {cards.map((c, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-md border border-border bg-bg-primary p-3"
                >
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text-primary">{c.front}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{c.back}</p>
                  </div>
                  <button
                    onClick={() => setCards((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-text-muted hover:text-accent-red"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <DialogFooter className="gap-2">
              <Button variant="ghost" onClick={reset}>
                Descartar
              </Button>
              <Button onClick={handleSave} disabled={cards.length === 0}>
                Guardar {cards.length} flashcards
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
