import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useAppStore } from '@/store/appStore';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { NotificationBell } from '@/components/shared/NotificationBell';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/shared/DropdownMenu';

export function Header() {
  const { signOut } = useAuth();
  const { data: profile } = useProfile();
  const { setMobileNavOpen } = useAppStore();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Sesión cerrada');
    navigate('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-bg-secondary px-4">
      <button
        onClick={() => setMobileNavOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:bg-bg-card-hover md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-md p-1 hover:bg-bg-card-hover">
              <UserAvatar
                name={profile?.display_name ?? '?'}
                avatarUrl={profile?.avatar_url}
                className="h-8 w-8"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{profile?.display_name ?? 'Usuario'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate('/profile')}>
              <UserIcon className="h-4 w-4" /> Mi perfil
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleSignOut} className="text-accent-red">
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
