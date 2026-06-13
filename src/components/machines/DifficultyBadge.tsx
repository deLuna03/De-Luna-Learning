import { DIFFICULTY_COLORS, DIFFICULTY_LABELS } from '@/lib/constants';
import type { Difficulty } from '@/lib/types';

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const color = DIFFICULTY_COLORS[difficulty] ?? '#94A3B8';
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${color}22`, color }}
    >
      {DIFFICULTY_LABELS[difficulty] ?? difficulty}
    </span>
  );
}
