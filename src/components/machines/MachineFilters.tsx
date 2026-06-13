import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DIFFICULTIES, PLATFORMS } from '@/lib/constants';
import type { MachineFilters as Filters } from '@/hooks/useMachines';

export function MachineFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Select
        value={filters.platform ?? 'all'}
        onValueChange={(v) => onChange({ ...filters, platform: v as Filters['platform'] })}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Plataforma" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las plataformas</SelectItem>
          {PLATFORMS.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.difficulty ?? 'all'}
        onValueChange={(v) => onChange({ ...filters, difficulty: v as Filters['difficulty'] })}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Dificultad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toda dificultad</SelectItem>
          {DIFFICULTIES.map((d) => (
            <SelectItem key={d.value} value={d.value}>
              {d.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
