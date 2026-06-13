import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export function Login() {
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
    <AuthLayout title="Iniciar sesión" subtitle="Vuelve a tu bitácora.">
      <LoginForm />
    </AuthLayout>
  );
}
