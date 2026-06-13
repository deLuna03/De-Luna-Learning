import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useCreateFlashcard } from '@/hooks/useFlashcards';

export function FlashcardCreator({
  deckId,
  open,
  onOpenChange,
}: {
  deckId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createCard = useCreateFlashcard();
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [exampleCode, setExampleCode] = useState('');
  const [hint, setHint] = useState('');

  const reset = () => {
    setFront('');
    setBack('');
    setExampleCode('');
    setHint('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) {
      toast.error('Front y back son obligatorios.');
      return;
    }
    try {
      await createCard.mutateAsync({
        deck_id: deckId,
        front: front.trim(),
        back: back.trim(),
        example_code: exampleCode.trim() || null,
        hint: hint.trim() || null,
      });
      toast.success('Flashcard creada.');
      reset();
    } catch {
      toast.error('No se pudo crear la flashcard.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva flashcard</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="front">Front (pregunta / término)</Label>
            <Textarea
              id="front"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="¿Para qué sirve enum4linux?"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="back">Back (respuesta / definición)</Label>
            <Textarea
              id="back"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Herramienta para enumerar SMB/Windows…"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="example">Ejemplo de código (opcional)</Label>
            <Input
              id="example"
              value={exampleCode}
              onChange={(e) => setExampleCode(e.target.value)}
              className="font-mono text-xs"
              placeholder="enum4linux -a 10.10.10.1"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hint">Pista (opcional)</Label>
            <Input
              id="hint"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Piensa en SMB…"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cerrar
            </Button>
            <Button type="submit" disabled={createCard.isPending}>
              {createCard.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Crear y seguir
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
