import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { useSkillLevels } from '@/hooks/useProfile';
import { Card } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export function ProgressChart({ userId }: { userId?: string }) {
  const { data: levels = [], isLoading } = useSkillLevels(userId);

  const data = levels.map((l) => ({
    category: l.skill_categories?.name ?? 'N/A',
    score: l.level_score,
  }));

  return (
    <Card className="p-5">
      <h2 className="mb-4 font-semibold text-text-primary">Nivel por categoría</h2>
      {isLoading ? (
        <LoadingSpinner />
      ) : data.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-muted">Aún no hay datos de nivel.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={data} outerRadius="70%">
            <PolarGrid stroke="#1A2740" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
            />
            <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} />
            <Radar
              name="Nivel"
              dataKey="score"
              stroke="#7C3AED"
              fill="#7C3AED"
              fillOpacity={0.4}
            />
          </RadarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
