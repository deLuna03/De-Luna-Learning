import { Target, Flame, Brain, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useDueCount } from '@/hooks/useFlashcards';
import { useMachineSessions } from '@/hooks/useMachines';
import { Card } from '@/components/ui/card';
import { formatMinutes } from '@/lib/utils';

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-md"
          style={{ backgroundColor: `${color}22` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
          <p className="text-xs text-text-muted">{label}</p>
        </div>
      </div>
    </Card>
  );
}

export function QuickStats() {
  const { data: profile } = useProfile();
  const { data: due = 0 } = useDueCount();
  const { data: sessions = [] } = useMachineSessions();

  const totalMinutes = sessions.reduce((acc, s) => acc + (s.time_spent_minutes ?? 0), 0);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={Target}
        label="Máquinas pwneadas"
        value={profile?.total_machines_pwned ?? 0}
        color="#10B981"
      />
      <StatCard
        icon={Flame}
        label="Racha de estudio"
        value={`${profile?.study_streak_days ?? 0} días`}
        color="#F59E0B"
      />
      <StatCard icon={Brain} label="Pendientes hoy" value={due} color="#7C3AED" />
      <StatCard
        icon={Clock}
        label="Tiempo total"
        value={formatMinutes(totalMinutes)}
        color="#06B6D4"
      />
    </div>
  );
}
