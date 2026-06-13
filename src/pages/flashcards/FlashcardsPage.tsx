import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, FileUp, Brain, Loader2 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DeckCard } from '@/components/flashcards/DeckCard';
import { PDFUploader } from '@/components/flashcards/PDFUploader';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useDecks, useCreateDeck } from '@/hooks/useFlashcards';

function NewDeckDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const createDeck = useCreateDeck();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Ingresa un nombre.');
      return;
    }
    try {
      await createDeck.mutateAsync({ name: name.trim(), description: description.trim() || null });
      toast.success('Deck creado.');
      setName('');
      setDescription('');
      onOpenChange(false);
    } catch {
      toast.error('No se pudo crear el deck.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo deck</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="deck-name">Nombre</Label>
            <Input id="deck-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deck-desc">Descripción (opcional)</Label>
            <Textarea
              id="deck-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createDeck.isPending}>
              {createDeck.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Crear deck
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function FlashcardsPage() {
  const { data: myDecks = [], isLoading } = useDecks('mine');
  const { data: teamDecks = [] } = useDecks('team');
  const [newDeckOpen, setNewDeckOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Flashcards</h1>
          <p className="text-sm text-text-secondary">Repasa con repetición espaciada.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPdfOpen(true)}>
            <FileUp className="h-4 w-4" /> Subir PDF
          </Button>
          <Button onClick={() => setNewDeckOpen(true)}>
            <Plus className="h-4 w-4" /> Nuevo deck
          </Button>
        </div>
      </div>

      <Tabs defaultValue="mine">
        <TabsList>
          <TabsTrigger value="mine">Mis decks</TabsTrigger>
          <TabsTrigger value="team">Del equipo</TabsTrigger>
        </TabsList>

        <TabsContent value="mine">
          {isLoading ? (
            <LoadingSpinner />
          ) : myDecks.length === 0 ? (
            <EmptyState
              icon={Brain}
              title="Sin decks todavía"
              description="Crea un deck manualmente o sube un PDF para generarlo con IA."
              action={<Button onClick={() => setNewDeckOpen(true)}>Crear deck</Button>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myDecks.map((d) => (
                <DeckCard key={d.id} deck={d} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="team">
          {teamDecks.length === 0 ? (
            <EmptyState
              icon={Brain}
              title="Sin decks compartidos"
              description="Los decks que tu equipo comparta aparecerán aquí."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamDecks.map((d) => (
                <DeckCard key={d.id} deck={d} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <NewDeckDialog open={newDeckOpen} onOpenChange={setNewDeckOpen} />
      <PDFUploader open={pdfOpen} onOpenChange={setPdfOpen} />
    </div>
  );
}
