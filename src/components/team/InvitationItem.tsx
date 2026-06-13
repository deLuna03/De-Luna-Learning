import { Check, X } from 'lucide-react';
import type { TeamInvitationWithRelations } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/shared/UserAvatar';

export function InvitationItem({
  invitation,
  onRespond,
  pending,
}: {
  invitation: TeamInvitationWithRelations;
  onRespond: (accept: boolean) => void;
  pending?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-bg-primary p-3">
      <UserAvatar
        name={invitation.inviter?.display_name ?? '?'}
        avatarUrl={invitation.inviter?.avatar_url}
        className="h-9 w-9"
      />
      <div className="flex-1">
        <p className="text-sm text-text-primary">
          <strong>{invitation.inviter?.display_name ?? 'Alguien'}</strong> te invitó a{' '}
          <strong>{invitation.teams?.name ?? 'un equipo'}</strong>
        </p>
        {invitation.message && (
          <p className="mt-0.5 text-xs text-text-muted">"{invitation.message}"</p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          size="icon"
          variant="cyan"
          onClick={() => onRespond(true)}
          disabled={pending}
        >
          <Check className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onRespond(false)}
          disabled={pending}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
