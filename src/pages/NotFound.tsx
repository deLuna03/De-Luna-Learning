import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 text-center">
      <p className="font-mono text-6xl font-bold text-accent-purple-light">404</p>
      <h1 className="mt-4 text-xl font-semibold text-text-primary">Página no encontrada</h1>
      <p className="mt-2 text-text-secondary">La ruta que buscas no existe.</p>
      <Button asChild className="mt-6">
        <Link to="/dashboard">Volver al inicio</Link>
      </Button>
    </div>
  );
}
