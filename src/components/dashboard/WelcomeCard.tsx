import { useProfile } from '@/hooks/useProfile';
import { useDueCount } from '@/hooks/useFlashcards';
import { Card } from '@/components/ui/card';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buen día';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function WelcomeCard() {
  const { data: profile } = useProfile();
  const { data: due = 0 } = useDueCount();

  return (
    <Card className="bg-gradient-to-br from-accent-purple/15 to-bg-card p-6">
      <h1 className="text-2xl font-bold text-text-primary">
        {greeting()}, {profile?.display_name ?? 'hacker'}.
      </h1>
      <p className="mt-1 text-text-secondary">
        {due > 0
          ? `Tienes ${due} flashcard${due !== 1 ? 's' : ''} pendiente${due !== 1 ? 's' : ''} de revisar hoy.`
          : 'No tienes flashcards pendientes. ¡Buen trabajo!'}
      </p>
    </Card>
  );
}
