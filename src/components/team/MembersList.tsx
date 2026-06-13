import { Crown, UserMinus } from 'lucide-react';
import type { TeamMemberWithProfile } from '@/lib/types';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/button';

export function MembersList({
  members,
  isOwner,
  currentUserId,
  onRemove,
}: {
  members: TeamMemberWithProfile[];
  isOwner: boolean;
  currentUserId?: string;
  onRemove?: (userId: string) => void;
}) {
  return (
    <ul className="divide-y divide-border">
      {members.map((m) => (
        <li key={m.id} className="flex items-center gap-3 py-3">
          <UserAvatar
            name={m.profiles?.display_name ?? '?'}
            avatarUrl={m.profiles?.avatar_url}
            className="h-9 w-9"
          />
          <div className="flex-1">
            <p className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
              {m.profiles?.display_name ?? 'Usuario'}
              {m.role === 'owner' && <Crown className="h-3.5 w-3.5 text-accent-amber" />}
            </p>
            <p className="text-xs text-text-muted">
              @{m.profiles?.username} · {m.profiles?.total_machines_pwned ?? 0} máquinas
            </p>
          </div>
          {isOwner && m.role !== 'owner' && m.user_id !== currentUserId && onRemove && (
            <Button
              variant="ghost"
              size="icon"
              className="text-text-muted hover:text-accent-red"
              onClick={() => onRemove(m.user_id)}
            >
              <UserMinus className="h-4 w-4" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
