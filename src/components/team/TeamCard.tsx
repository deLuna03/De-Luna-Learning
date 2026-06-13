import { useState } from 'react';
import toast from 'react-hot-toast';
import { Copy, Users } from 'lucide-react';
import type { Team } from '@/lib/types';
import { Card } from '@/components/ui/card';

export function TeamCard({ team, memberCount }: { team: Team; memberCount: number }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(team.invite_code);
    setCopied(true);
    toast.success('Código copiado.');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-purple/20">
            <Users className="h-6 w-6 text-accent-purple-light" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-primary">{team.name}</h2>
            <p className="text-sm text-text-secondary">
              {memberCount} miembro{memberCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button
          onClick={copyCode}
          className="flex items-center gap-2 rounded-md border border-border bg-bg-primary px-3 py-1.5 font-mono text-sm text-text-secondary transition-colors hover:text-text-primary"
        >
          {team.invite_code}
          <Copy className={`h-3.5 w-3.5 ${copied ? 'text-accent-green' : ''}`} />
        </button>
      </div>
      {team.description && (
        <p className="mt-3 text-sm text-text-secondary">{team.description}</p>
      )}
    </Card>
  );
}
