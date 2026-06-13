import { useNavigate } from 'react-router-dom';
import { Clock, Monitor } from 'lucide-react';
import type { MachineSession, Difficulty, MachineStatus } from '@/lib/types';
import { DifficultyBadge } from './DifficultyBadge';
import { PlatformBadge } from './PlatformBadge';
import { MachineStatusBadge } from './MachineStatusBadge';
import { Card } from '@/components/ui/card';
import { formatMinutes } from '@/lib/utils';

export function MachineCard({ session }: { session: MachineSession }) {
  const navigate = useNavigate();

  return (
    <Card
      className="cursor-pointer p-4 transition-colors hover:bg-bg-card-hover"
      onClick={() => navigate(`/machines/${session.id}`)}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-text-primary line-clamp-1">{session.machine_name}</h3>
        <PlatformBadge platform={session.machine_platform} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={session.machine_difficulty as Difficulty} />
        <MachineStatusBadge status={session.status as MachineStatus} />
      </div>

      {session.categories_used.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {session.categories_used.slice(0, 4).map((c) => (
            <span
              key={c}
              className="rounded bg-bg-primary px-1.5 py-0.5 text-[11px] text-text-muted"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {formatMinutes(session.time_spent_minutes)}
        </span>
        <span className="flex items-center gap-1 capitalize">
          <Monitor className="h-3.5 w-3.5" />
          {session.mode === 'team' ? 'Equipo' : 'Solo'}
        </span>
      </div>
    </Card>
  );
}
