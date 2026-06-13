import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { DIFFICULTIES, PLATFORMS, OS_LABELS } from '@/lib/constants';
import { useCategories } from '@/hooks/useCategories';
import { useCreateMachineSession } from '@/hooks/useMachines';
import type { Difficulty, Platform, OS, MachineStatus } from '@/lib/types';

export function AddMachineModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: categories = [] } = useCategories();
  const createSession = useCreateMachineSession();

  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<Platform>('htb');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [os, setOs] = useState<OS>('linux');
  const [status, setStatus] = useState<Extract<MachineStatus, 'in_progress' | 'pending'>>(
    'in_progress'
  );
  const [selectedCats, setSelectedCats] = useState<string[]>([]);

  const toggleCat = (slug: string) =>
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );

  const reset = () => {
    setName('');
    setPlatform('htb');
    setDifficulty('easy');
    setOs('linux');
    setStatus('in_progress');
    setSelectedCats([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Ingresa el nombre de la máquina.');
      return;
    }
    try {
      await createSession.mutateAsync({
        machine_name: name.trim(),
        machine_platform: platform,
        machine_difficulty: difficulty,
        status,
        categories_used: selectedCats,
        machine_id: null,
      });
      toast.success('Máquina agregada.');
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error('No se pudo agregar la máquina.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agregar máquina</DialogTitle>
          <DialogDescription>Registra una máquina nueva en tu bitácora.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="machine-name">Nombre</Label>
            <Input
              id="machine-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Lame"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Plataforma</Label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Dificultad</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Sistema operativo</Label>
              <Select value={os} onValueChange={(v) => setOs(v as OS)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(OS_LABELS) as OS[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {OS_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Estado inicial</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as 'in_progress' | 'pending')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_progress">En progreso</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Categorías</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => toggleCat(c.slug)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs transition-colors',
                    selectedCats.includes(c.slug)
                      ? 'border-accent-purple bg-accent-purple/20 text-accent-purple-light'
                      : 'border-border text-text-secondary hover:bg-bg-card-hover'
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={createSession.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createSession.isPending}>
              {createSession.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Agregar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
