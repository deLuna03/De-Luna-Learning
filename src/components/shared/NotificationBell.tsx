import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/shared/DropdownMenu';
import { useNotifications, useMarkAllRead } from '@/hooks/useNotifications';
import { timeAgo } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: notifications = [], unreadCount } = useNotifications();
  const markAll = useMarkAllRead();

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button className="relative flex h-9 w-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-red px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-semibold text-text-primary">Notificaciones</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => markAll.mutate()}
            >
              <Check className="h-3 w-3" /> Marcar leídas
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-text-muted">
              No tienes notificaciones.
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`border-b border-border px-4 py-3 last:border-0 ${
                  n.is_read ? 'opacity-60' : 'bg-bg-card-hover/40'
                }`}
              >
                <p className="text-sm font-medium text-text-primary">{n.title}</p>
                <p className="mt-0.5 text-xs text-text-secondary">{n.message}</p>
                <p className="mt-1 text-[11px] text-text-muted">{timeAgo(n.created_at)}</p>
              </div>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
