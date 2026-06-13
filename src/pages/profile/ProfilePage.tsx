import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pencil, Target, Flame, Brain, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { useMachineSessions } from '@/hooks/useMachines';
import { ProgressChart } from '@/components/dashboard/ProgressChart';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { MachineStatusBadge } from '@/components/machines/MachineStatusBadge';
import { DifficultyBadge } from '@/components/machines/DifficultyBadge';
import type { Difficulty } from '@/lib/types';

export function ProfilePage() {
  const { username } = useParams<{ username?: string }>();
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile(username);
  const { data: sessions = [] } = useMachineSessions({ status: 'completed' });
  const updateProfile = useUpdateProfile();

  const isOwn = !username || profile?.id === user?.id;
  const [editOpen, setEditOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setBio(profile.bio ?? '');
    }
  }, [profile]);

  if (isLoading) return <LoadingSpinner label="Cargando perfil…" />;
  if (!profile) {
    return <Card className="p-8 text-center text-text-secondary">Perfil no encontrado.</Card>;
  }

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ display_name: displayName, bio });
      toast.success('Perfil actualizado.');
      setEditOpen(false);
    } catch {
      toast.error('No se pudo actualizar.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <UserAvatar
            name={profile.display_name}
            avatarUrl={profile.avatar_url}
            className="h-16 w-16 text-lg"
          />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-text-primary">{profile.display_name}</h1>
            <p className="text-sm text-text-muted">@{profile.username}</p>
            {profile.bio && <p className="mt-2 text-sm text-text-secondary">{profile.bio}</p>}
          </div>
          {isOwn && (
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" /> Editar
            </Button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center rounded-md bg-bg-primary p-3">
            <Target className="mb-1 h-4 w-4 text-accent-green" />
            <span className="text-xl font-bold text-text-primary">
              {profile.total_machines_pwned}
            </span>
            <span className="text-xs text-text-muted">Máquinas</span>
          </div>
          <div className="flex flex-col items-center rounded-md bg-bg-primary p-3">
            <Flame className="mb-1 h-4 w-4 text-accent-amber" />
            <span className="text-xl font-bold text-text-primary">{profile.study_streak_days}</span>
            <span className="text-xs text-text-muted">Racha (días)</span>
          </div>
          <div className="flex flex-col items-center rounded-md bg-bg-primary p-3">
            <Brain className="mb-1 h-4 w-4 text-accent-purple-light" />
            <span className="text-xl font-bold text-text-primary">
              {profile.total_flashcards_reviewed}
            </span>
            <span className="text-xs text-text-muted">Flashcards</span>
          </div>
        </div>
      </Card>

      <ProgressChart userId={profile.id} />

      {isOwn && (
        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-text-primary">Máquinas completadas</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-text-muted">Aún no has completado máquinas.</p>
          ) : (
            <ul className="divide-y divide-border">
              {sessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2.5">
                  <span className="text-sm text-text-primary">{s.machine_name}</span>
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={s.machine_difficulty as Difficulty} />
                    <MachineStatusBadge status="completed" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar perfil</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display-name">Nombre</Label>
              <Input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave} disabled={updateProfile.isPending}>
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
