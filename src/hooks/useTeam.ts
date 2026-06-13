import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import type {
  Team,
  TeamMemberWithProfile,
  TeamInvitationWithRelations,
  Profile,
} from '@/lib/types';

/** Devuelve el primer equipo del usuario (modelo de un equipo por usuario en Fase 1). */
export function useMyTeam() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-team', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Team | null> => {
      const { data: membership, error: mErr } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user!.id)
        .limit(1)
        .maybeSingle();
      if (mErr) throw mErr;
      if (!membership) return null;

      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('id', membership.team_id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useTeamMembers(teamId?: string) {
  return useQuery({
    queryKey: ['team-members', teamId],
    enabled: !!teamId,
    queryFn: async (): Promise<TeamMemberWithProfile[]> => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*, profiles(*)')
        .eq('team_id', teamId!)
        .order('joined_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as TeamMemberWithProfile[];
    },
  });
}

/** Invitaciones pendientes recibidas por el usuario actual. */
export function useMyInvitations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-invitations', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<TeamInvitationWithRelations[]> => {
      const { data, error } = await supabase
        .from('team_invitations')
        .select('*, teams(id, name), inviter:profiles!team_invitations_inviter_id_fkey(id, username, display_name, avatar_url)')
        .eq('invitee_id', user!.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as TeamInvitationWithRelations[];
    },
  });
}

export function useCreateTeam() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description?: string }) => {
      const { data: team, error } = await supabase
        .from('teams')
        .insert({ name, description: description ?? null, owner_id: user!.id })
        .select()
        .single();
      if (error) throw error;

      const { error: memberErr } = await supabase
        .from('team_members')
        .insert({ team_id: team.id, user_id: user!.id, role: 'owner' });
      if (memberErr) throw memberErr;

      return team;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-team'] });
      qc.invalidateQueries({ queryKey: ['team-members'] });
    },
  });
}

export function useJoinByCode() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (inviteCode: string) => {
      const { data: team, error } = await supabase
        .from('teams')
        .select('id')
        .eq('invite_code', inviteCode.trim().toUpperCase())
        .maybeSingle();
      if (error) throw error;
      if (!team) throw new Error('Código de invitación inválido.');

      const { error: joinErr } = await supabase
        .from('team_members')
        .insert({ team_id: team.id, user_id: user!.id, role: 'member' });
      if (joinErr) throw joinErr;
      return team;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-team'] });
      qc.invalidateQueries({ queryKey: ['team-members'] });
    },
  });
}

/** Busca usuarios por username (para invitar). */
export function useSearchUsers(term: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['search-users', term],
    enabled: term.trim().length >= 2,
    queryFn: async (): Promise<Profile[]> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .ilike('username', `%${term.trim()}%`)
        .neq('id', user!.id)
        .limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSendInvitation() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      teamId,
      inviteeId,
      message,
    }: {
      teamId: string;
      inviteeId: string;
      message?: string;
    }) => {
      const { error } = await supabase.from('team_invitations').insert({
        team_id: teamId,
        inviter_id: user!.id,
        invitee_id: inviteeId,
        message: message ?? null,
      });
      if (error) throw error;

      // Notificar al invitado.
      await supabase.from('notifications').insert({
        user_id: inviteeId,
        type: 'team_invitation',
        title: 'Nueva invitación de equipo',
        message: 'Has recibido una invitación para unirte a un equipo de estudio.',
        data: { team_id: teamId },
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-invitations'] }),
  });
}

export function useRespondInvitation() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      invitation,
      accept,
    }: {
      invitation: TeamInvitationWithRelations;
      accept: boolean;
    }) => {
      const newStatus = accept ? 'accepted' : 'rejected';
      const { error } = await supabase
        .from('team_invitations')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', invitation.id);
      if (error) throw error;

      if (accept) {
        const { error: joinErr } = await supabase
          .from('team_members')
          .insert({ team_id: invitation.team_id, user_id: user!.id, role: 'member' });
        if (joinErr) throw joinErr;
      }

      // Notificar al invitador.
      await supabase.from('notifications').insert({
        user_id: invitation.inviter_id,
        type: accept ? 'invitation_accepted' : 'invitation_rejected',
        title: accept ? 'Invitación aceptada' : 'Invitación rechazada',
        message: accept
          ? 'Tu invitación de equipo fue aceptada.'
          : 'Tu invitación de equipo fue rechazada.',
        data: { team_id: invitation.team_id },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-invitations'] });
      qc.invalidateQueries({ queryKey: ['my-team'] });
      qc.invalidateQueries({ queryKey: ['team-members'] });
    },
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ teamId, userId }: { teamId: string; userId: string }) => {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('team_id', teamId)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['team-members'] }),
  });
}
