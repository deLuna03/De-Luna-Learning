import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingSpinner({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-text-secondary">
      <Loader2 className={cn('h-6 w-6 animate-spin text-accent-purple', className)} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
