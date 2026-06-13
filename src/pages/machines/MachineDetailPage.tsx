import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText, Trash2, CheckCircle2 } from 'lucide-react';
import {
  useMachineSession,
  useUpdateMachineSession,
  useCompleteMachine,
  useDeleteMachineSession,
} from '@/hooks/useMachines';
import { useWriteupBySession, useCreateWriteup } from '@/hooks/useWriteups';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DifficultyBadge } from '@/components/machines/DifficultyBadge';
import { PlatformBadge } from '@/components/machines/PlatformBadge';
import { MachineStatusBadge } from '@/components/machines/MachineStatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DIFFICULTY_FELT_LABELS } from '@/lib/constants';
import type { Difficulty, MachineStatus, DifficultyFelt } from '@/lib/types';

const FELT_OPTIONS = Object.keys(DIFFICULTY_FELT_LABELS) as DifficultyFelt[];

export function MachineDetailPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { data: session, isLoading } = useMachineSession(sessionId);
  const { data: writeup } = useWriteupBySession(sessionId);
  const updateSession = useUpdateMachineSession();
  const completeMachine = useCompleteMachine();
  const deleteSession = useDeleteMachineSession();
  const createWriteup = useCreateWriteup();

  const [notes, setNotes] = useState('');
  const [time, setTime] = useState(0);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [felt, setFelt] = useState<DifficultyFelt>('right');

  useEffect(() => {
    if (session) {
      setNotes(session.notes ?? '');
      setTime(session.time_spent_minutes);
    }
  }, [session]);

  if (isLoading) return <LoadingSpinner label="Cargando máquina…" />;
  if (!session) {
    return (
      <Card className="p-8 text-center text-text-secondary">Máquina no encontrada.</Card>
    );
  }

  const saveDetails = async () => {
    await updateSession.mutateAsync({
      id: session.id,
      updates: { notes, time_spent_minutes: time },
    });
    toast.success('Cambios guardados.');
  };

  const changeStatus = async (status: MachineStatus) => {
    await updateSession.mutateAsync({ id: session.id, updates: { status } });
    toast.success('Estado actualizado.');
  };

  const handleComplete = async () => {
    await completeMachine.mutateAsync({ session, difficultyFelt: felt });
    setCompleteOpen(false);
    toast.success('¡Máquina completada! Niveles actualizados.');
  };

  const openWriteup = async () => {
    if (writeup) {
      navigate(`/writeups/${writeup.id}/edit`);
      return;
    }
    const created = await createWriteup.mutateAsync({
      session_id: session.id,
      title: `Write-up: ${session.machine_name}`,
      content: '',
    });
    navigate(`/writeups/${created.id}/edit`);
  };

  const handleDelete = async () => {
    await deleteSession.mutateAsync(session.id);
    toast.success('Máquina eliminada.');
    navigate('/machines');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/machines')}>
        <ArrowLeft className="h-4 w-4" /> Volver
      </Button>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{session.machine_name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PlatformBadge platform={session.machine_platform} />
              <DifficultyBadge difficulty={session.machine_difficulty as Difficulty} />
              <MachineStatusBadge status={session.status as MachineStatus} />
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-text-muted hover:text-accent-red"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {session.categories_used.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {session.categories_used.map((c) => (
              <span key={c} className="rounded bg-bg-primary px-2 py-0.5 text-xs text-text-muted">
                {c}
              </span>
            ))}
          </div>
        )}

        {session.status === 'completed' && session.difficulty_felt && (
          <p className="mt-4 text-sm text-text-secondary">
            Dificultad percibida:{' '}
            <strong className="text-text-primary">
              {DIFFICULTY_FELT_LABELS[session.difficulty_felt]}
            </strong>
          </p>
        )}
      </Card>

      <Card className="space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="time">Tiempo dedicado (minutos)</Label>
            <Input
              id="time"
              type="number"
              min={0}
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
            />
          </div>
          <div className="flex items-end">
            {session.status !== 'completed' ? (
              <div className="flex gap-2">
                {session.status !== 'in_progress' && (
                  <Button variant="secondary" onClick={() => changeStatus('in_progress')}>
                    Marcar en progreso
                  </Button>
                )}
                <Button variant="cyan" onClick={() => setCompleteOpen(true)}>
                  <CheckCircle2 className="h-4 w-4" /> Completar
                </Button>
              </div>
            ) : (
              <Button variant="secondary" onClick={() => changeStatus('in_progress')}>
                Reabrir
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notas rápidas</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Credenciales, rutas, ideas…"
            className="min-h-[120px]"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={saveDetails} disabled={updateSession.isPending}>
            Guardar cambios
          </Button>
          <Button variant="outline" onClick={openWriteup} disabled={createWriteup.isPending}>
            <FileText className="h-4 w-4" />
            {writeup ? 'Ver/editar write-up' : 'Crear write-up'}
          </Button>
        </div>
      </Card>

      {/* Modal de completar con dificultad percibida */}
      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Completar máquina</DialogTitle>
            <DialogDescription>
              ¿Cómo se sintió la dificultad? Esto ajusta tus niveles y recomendaciones.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {FELT_OPTIONS.map((f) => (
              <button
                key={f}
                onClick={() => setFelt(f)}
                className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                  felt === f
                    ? 'border-accent-purple bg-accent-purple/20 text-accent-purple-light'
                    : 'border-border bg-bg-primary text-text-secondary hover:bg-bg-card-hover'
                }`}
              >
                {DIFFICULTY_FELT_LABELS[f]}
              </button>
            ))}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setCompleteOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleComplete} disabled={completeMachine.isPending}>
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Eliminar máquina"
        description="Esta acción no se puede deshacer. El write-up asociado también se borrará."
        confirmLabel="Eliminar"
        destructive
        loading={deleteSession.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
