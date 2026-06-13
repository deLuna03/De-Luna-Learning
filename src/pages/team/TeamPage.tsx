import { useState } from 'react';
import toast from 'react-hot-toast';
import { Users, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useMyTeam,
  useTeamMembers,
  useMyInvitations,
  useCreateTeam,
  useJoinByCode,
  useRespondInvitation,
  useRemoveMember,
} from '@/hooks/useTeam';
import { TeamCard } from '@/components/team/TeamCard';
import { MembersList } from '@/components/team/MembersList';
import { InvitationItem } from '@/components/team/InvitationItem';
import { SendInvitationModal } from '@/components/team/SendInvitationModal';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

function NoTeam() {
  const createTeam = useCreateTeam();
  const joinByCode = useJoinByCode();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Ingresa un nombre.');
    try {
      await createTeam.mutateAsync({ name: name.trim() });
      toast.success('Equipo creado.');
    } catch {
      toast.error('No se pudo crear el equipo.');
    }
  };

  const handleJoin = async () => {
    if (!code.trim()) return toast.error('Ingresa un código.');
    try {
      await joinByCode.mutateAsync(code);
      toast.success('¡Te uniste al equipo!');
    } catch (e) {
      toast.error((e as Error).message || 'No se pudo unir.');
    }
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
      <Card className="p-6">
        <h2 className="font-semibold text-text-primary">Crear un equipo</h2>
        <p className="mt-1 text-sm text-text-secondary">Serás el owner y podrás invitar.</p>
        <div className="mt-4 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="team-name">Nombre del equipo</Label>
            <Input id="team-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button className="w-full" onClick={handleCreate} disabled={createTeam.isPending}>
            {createTeam.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Crear equipo
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-text-primary">Unirse con código</h2>
        <p className="mt-1 text-sm text-text-secondary">Pide el código de invitación a tu compañero.</p>
        <div className="mt-4 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="join-code">Código</Label>
            <Input
              id="join-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="font-mono uppercase"
              placeholder="A1B2C3D4"
            />
          </div>
          <Button
            variant="secondary"
            className="w-full"
            onClick={handleJoin}
            disabled={joinByCode.isPending}
          >
            {joinByCode.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Unirme
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function TeamPage() {
  const { user } = useAuth();
  const { data: team, isLoading } = useMyTeam();
  const { data: members = [] } = useTeamMembers(team?.id);
  const { data: invitations = [] } = useMyInvitations();
  const respond = useRespondInvitation();
  const removeMember = useRemoveMember();
  const [inviteOpen, setInviteOpen] = useState(false);

  const isOwner = team?.owner_id === user?.id;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Equipo</h1>
          <p className="text-sm text-text-secondary">Estudia con tu compañero.</p>
        </div>
        {team && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" /> Invitar
          </Button>
        )}
      </div>

      {/* Invitaciones pendientes */}
      {invitations.length > 0 && (
        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-text-primary">Invitaciones pendientes</h2>
          <div className="space-y-2">
            {invitations.map((inv) => (
              <InvitationItem
                key={inv.id}
                invitation={inv}
                pending={respond.isPending}
                onRespond={(accept) =>
                  respond.mutate(
                    { invitation: inv, accept },
                    {
                      onSuccess: () =>
                        toast.success(accept ? 'Te uniste al equipo.' : 'Invitación rechazada.'),
                      onError: () => toast.error('No se pudo procesar.'),
                    }
                  )
                }
              />
            ))}
          </div>
        </Card>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : !team ? (
        <NoTeam />
      ) : (
        <>
          <TeamCard team={team} memberCount={members.length} />
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-text-secondary" />
              <h2 className="font-semibold text-text-primary">Miembros</h2>
            </div>
            <MembersList
              members={members}
              isOwner={isOwner}
              currentUserId={user?.id}
              onRemove={(userId) =>
                removeMember.mutate(
                  { teamId: team.id, userId },
                  { onSuccess: () => toast.success('Miembro removido.') }
                )
              }
            />
          </Card>
          <SendInvitationModal teamId={team.id} open={inviteOpen} onOpenChange={setInviteOpen} />
        </>
      )}
    </div>
  );
}
