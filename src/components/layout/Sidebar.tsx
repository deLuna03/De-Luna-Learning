import { NavLink } from 'react-router-dom';
import {
  Home,
  Target,
  FileText,
  Brain,
  Users,
  User,
  ChevronLeft,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';
import { useAppStore } from '@/store/appStore';
import { useMyInvitations } from '@/hooks/useTeam';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/machines', label: 'Máquinas', icon: Target },
  { to: '/writeups', label: 'Write-ups', icon: FileText },
  { to: '/flashcards', label: 'Flashcards', icon: Brain },
  { to: '/team', label: 'Equipo', icon: Users },
  { to: '/profile', label: 'Perfil', icon: User },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, setMobileNavOpen } = useAppStore();
  const { data: invitations = [] } = useMyInvitations();
  const pendingInvites = invitations.length;

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-border bg-bg-secondary transition-all duration-200',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-purple/20">
          <Shield className="h-5 w-5 text-accent-purple-light" />
        </div>
        {!sidebarCollapsed && (
          <span className="text-lg font-bold text-text-primary">{APP_NAME}</span>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const showBadge = to === '/team' && pendingInvites > 0;
          return (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent-purple/15 text-accent-purple-light'
                    : 'text-text-secondary hover:bg-bg-card-hover hover:text-text-primary',
                  sidebarCollapsed && 'justify-center'
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span>{label}</span>}
              {showBadge && (
                <span
                  className={cn(
                    'flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-red px-1 text-[10px] font-bold text-white',
                    sidebarCollapsed ? 'absolute right-1 top-1' : 'ml-auto'
                  )}
                >
                  {pendingInvites}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={toggleSidebar}
        className="hidden items-center justify-center gap-2 border-t border-border px-4 py-3 text-sm text-text-muted transition-colors hover:text-text-primary md:flex"
      >
        <ChevronLeft
          className={cn('h-4 w-4 transition-transform', sidebarCollapsed && 'rotate-180')}
        />
        {!sidebarCollapsed && <span>Colapsar</span>}
      </button>
    </aside>
  );
}
