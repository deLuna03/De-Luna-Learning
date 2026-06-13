import { useNavigate } from 'react-router-dom';
import { Target, CheckCircle2 } from 'lucide-react';
import { useMachineSessions } from '@/hooks/useMachines';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { timeAgo } from '@/lib/utils';

export function RecentActivity() {
  const { data: sessions = [] } = useMachineSessions();
  const navigate = useNavigate();
  const recent = sessions.slice(0, 5);

  return (
    <Card className="p-5">
      <h2 className="mb-4 font-semibold text-text-primary">Actividad reciente</h2>
      {recent.length === 0 ? (
        <EmptyState icon={Target} title="Sin actividad" description="Agrega tu primera máquina." />
      ) : (
        <ul className="space-y-3">
          {recent.map((s) => (
            <li
              key={s.id}
              className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-bg-card-hover"
              onClick={() => navigate(`/machines/${s.id}`)}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-bg-primary">
                {s.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-accent-green" />
                ) : (
                  <Target className="h-4 w-4 text-accent-amber" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-text-primary">
                  {s.status === 'completed' ? 'Completaste' : 'Trabajaste en'}{' '}
                  <strong>{s.machine_name}</strong>
                </p>
                <p className="text-xs text-text-muted">{timeAgo(s.updated_at)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
