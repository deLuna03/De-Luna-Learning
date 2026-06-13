import { useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { MachineCard } from '@/components/machines/MachineCard';
import { MachineFilters } from '@/components/machines/MachineFilters';
import { AddMachineModal } from '@/components/machines/AddMachineModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useMachineSessions, type MachineFilters as Filters } from '@/hooks/useMachines';
import type { MachineStatus } from '@/lib/types';

const TABS: { value: MachineStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'in_progress', label: 'En progreso' },
  { value: 'completed', label: 'Completadas' },
  { value: 'pending', label: 'Pendientes' },
];

export function MachinesPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({ status: 'all' });
  const { data: sessions = [], isLoading } = useMachineSessions(filters);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Máquinas</h1>
          <p className="text-sm text-text-secondary">Tu bitácora de máquinas y retos.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Agregar máquina
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={filters.status ?? 'all'}
          onValueChange={(v) => setFilters((f) => ({ ...f, status: v as Filters['status'] }))}
        >
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <MachineFilters filters={filters} onChange={setFilters} />
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No hay máquinas"
          description="Agrega tu primera máquina para empezar a registrar tu progreso."
          action={<Button onClick={() => setAddOpen(true)}>Agregar máquina</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <MachineCard key={s.id} session={s} />
          ))}
        </div>
      )}

      <AddMachineModal open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
