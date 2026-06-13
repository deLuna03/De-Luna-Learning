import { Link, Navigate } from 'react-router-dom';
import { Shield, Target, Brain, Users, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

const FEATURES = [
  {
    icon: Target,
    title: 'Machine Tracker',
    desc: 'Registra tus máquinas de HTB, THM y más. Nunca olvides lo que hiciste.',
  },
  {
    icon: Brain,
    title: 'Flashcards con IA',
    desc: 'Repetición espaciada (SM-2) y generación automática desde tus PDFs.',
  },
  {
    icon: Sparkles,
    title: 'Recomendador IA',
    desc: 'Sugiere la próxima máquina según tu nivel real, no al azar.',
  },
  {
    icon: Users,
    title: 'Estudio en equipo',
    desc: 'Invita a tu compañero y estudien juntos, modo solo o en equipo.',
  },
];

export function Landing() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary">
        <LoadingSpinner />
      </div>
    );
  }
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-purple/20">
            <Shield className="h-5 w-5 text-accent-purple-light" />
          </div>
          <span className="text-lg font-bold">{APP_NAME}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Iniciar sesión</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Registrarse</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-card px-3 py-1 text-xs text-text-secondary">
          <Sparkles className="h-3.5 w-3.5 text-accent-purple-light" />
          Bitácora inteligente de ciberseguridad
        </span>
        <h1 className="mt-6 text-4xl font-bold sm:text-5xl">
          Recuerda <span className="text-accent-purple-light">todo</span> lo que aprendes
          haciendo máquinas.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-text-secondary">{APP_TAGLINE}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button size="lg" asChild>
            <Link to="/register">Empezar gratis</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Ya tengo cuenta</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-lg border border-border bg-bg-card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-accent-purple/20">
              <f.icon className="h-5 w-5 text-accent-purple-light" />
            </div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-text-secondary">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
