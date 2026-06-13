import { STATUS_COLORS, STATUS_LABELS } from '@/lib/constants';
import type { MachineStatus } from '@/lib/types';

export function MachineStatusBadge({ status }: { status: MachineStatus }) {
  const color = STATUS_COLORS[status] ?? '#94A3B8';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${color}22`, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
