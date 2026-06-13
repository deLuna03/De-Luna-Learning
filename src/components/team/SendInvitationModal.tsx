import { useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useSearchUsers, useSendInvitation } from '@/hooks/useTeam';

export function SendInvitationModal({
  teamId,
  open,
  onOpenChange,
}: {
  teamId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [term, setTerm] = useState('');
  const { data: results = [], isFetching } = useSearchUsers(term);
  const sendInvite = useSendInvitation();

  const handleInvite = async (inviteeId: string, name: string) => {
    try {
      await sendInvite.mutateAsync({ teamId, inviteeId });
      toast.success(`Invitación enviada a ${name}.`);
    } catch {
      toast.error('No se pudo enviar (¿ya invitado?).');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invitar al equipo</DialogTitle>
          <DialogDescription>Busca un usuario por su username.</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="username…"
            className="pl-9"
          />
        </div>

        <div className="min-h-[120px] space-y-2">
          {term.trim().length < 2 && (
            <p className="py-4 text-center text-sm text-text-muted">
              Escribe al menos 2 caracteres.
            </p>
          )}
          {isFetching && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-accent-purple" />
            </div>
          )}
          {results.map((u) => (
            <div
              key={u.id}
              className="flex items-center gap-3 rounded-md border border-border bg-bg-primary p-2"
            >
              <UserAvatar name={u.display_name} avatarUrl={u.avatar_url} className="h-8 w-8" />
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary">{u.display_name}</p>
                <p className="text-xs text-text-muted">@{u.username}</p>
              </div>
              <Button
                size="sm"
                onClick={() => handleInvite(u.id, u.display_name)}
                disabled={sendInvite.isPending}
              >
                Invitar
              </Button>
            </div>
          ))}
          {!isFetching && term.trim().length >= 2 && results.length === 0 && (
            <p className="py-4 text-center text-sm text-text-muted">Sin resultados.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
