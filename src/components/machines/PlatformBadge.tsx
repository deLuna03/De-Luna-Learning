import { PLATFORM_COLORS, PLATFORM_LABELS } from '@/lib/constants';
import type { Platform } from '@/lib/types';

export function PlatformBadge({ platform }: { platform: Platform | string }) {
  const key = platform as Platform;
  const color = PLATFORM_COLORS[key] ?? '#94A3B8';
  const label = PLATFORM_LABELS[key] ?? platform;
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: `${color}22`, color }}
    >
      {label}
    </span>
  );
}
