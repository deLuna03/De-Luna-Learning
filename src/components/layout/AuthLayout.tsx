import type { ReactNode } from 'react';
import { Shield } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-accent-purple/20">
            <Shield className="h-6 w-6 text-accent-purple-light" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">{APP_NAME}</h1>
          <p className="mt-1 text-sm text-text-secondary">{APP_TAGLINE}</p>
        </div>
        <div className="rounded-lg border border-border bg-bg-card p-6 shadow-lg">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
