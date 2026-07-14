import type { ReactNode } from 'react';
import { LogOut, Settings, User, HelpCircle, Moon, Sun, Monitor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { Avatar } from '@/core/design-system/components/Avatar';
import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';
import { useTheme } from '@/core/design-system/foundation/ThemeProvider';
import { useLogout } from '@/modules/authentication/hooks/useLogout';
import { WORKSPACE_META } from '@/core/layout/utils/workspaceMeta';
import { cn } from '@/core/design-system/foundation/cn';

interface UserMenuProps {
  className?: string;
}

type ThemeChoice = 'light' | 'dark' | 'system';

export function UserMenu({ className }: UserMenuProps) {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const { logout } = useLogout();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  if (!user) return null;

  const onLogout = async () => {
    setOpen(false);
    await logout();
    clear();
    navigate('/login');
  };

  const role = user.role as SpandanRole;

  return (
    <div ref={menuRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="User menu"
        className="inline-flex items-center gap-2 h-9 px-1.5 rounded-md hover:bg-subtle transition-colors duration-fast"
      >
        <Avatar name={user.email ?? 'User'} size="sm" />
        <span className="hidden md:inline text-body-sm text-text-primary max-w-[10rem] truncate">
          {user.email}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-11 w-64 bg-surface border border-border-subtle rounded-md shadow-md py-1 z-tooltip"
        >
          <div className="px-3 py-2 border-b border-border-subtle">
            <p className="text-caption text-text-tertiary m-0">Signed in as</p>
            <p className="text-body-sm text-text-primary m-0 truncate">{user.email}</p>
            <p className="text-caption text-text-secondary m-0 mt-0.5 uppercase tracking-wide">
              {WORKSPACE_META[role].title}
            </p>
          </div>

          <UserMenuLink
            icon={<User className="h-4 w-4" aria-hidden="true" />}
            label="Profile"
            onClick={() => {
              setOpen(false);
              navigate(`/${role.toLowerCase()}/profile`);
            }}
          />
          <UserMenuLink
            icon={<Settings className="h-4 w-4" aria-hidden="true" />}
            label="Settings"
            onClick={() => {
              setOpen(false);
              navigate('/settings');
            }}
          />
          <UserMenuLink
            icon={<HelpCircle className="h-4 w-4" aria-hidden="true" />}
            label="Help & Docs"
            onClick={() => {
              setOpen(false);
              navigate('/help');
            }}
          />

          <div className="border-t border-border-subtle my-1" />

          <div className="px-3 py-1.5">
            <p className="text-caption text-text-tertiary uppercase tracking-wide m-0 mb-1">
              Theme
            </p>
            <div role="group" aria-label="Theme" className="grid grid-cols-3 gap-1">
              <ThemeButton current={mode} target="light" setMode={setMode} icon={<Sun className="h-3.5 w-3.5" />} label="Light" />
              <ThemeButton current={mode} target="dark" setMode={setMode} icon={<Moon className="h-3.5 w-3.5" />} label="Dark" />
              <ThemeButton current={mode} target="system" setMode={setMode} icon={<Monitor className="h-3.5 w-3.5" />} label="Auto" />
            </div>
          </div>

          <div className="border-t border-border-subtle my-1" />

          <UserMenuLink
            icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
            label="Sign out"
            onClick={onLogout}
            danger
          />
        </div>
      ) : null}
    </div>
  );
}

function UserMenuLink({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2 px-3 py-2 text-body-sm text-left',
        'transition-colors duration-fast',
        danger
          ? 'text-feedback-error hover:bg-feedback-error-bg'
          : 'text-text-primary hover:bg-subtle',
      )}
    >
      <span className={cn(danger ? 'text-feedback-error' : 'text-text-secondary')}>
        {icon}
      </span>
      {label}
    </button>
  );
}

function ThemeButton({
  current,
  target,
  setMode,
  icon,
  label,
}: {
  current: string;
  target: ThemeChoice;
  setMode: (m: ThemeChoice) => void;
  icon: ReactNode;
  label: string;
}) {
  const active = current === target;
  return (
    <button
      type="button"
      onClick={() => setMode(target)}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center justify-center gap-1 h-8 rounded text-caption',
        active
          ? 'bg-brand-primary text-text-inverse'
          : 'text-text-secondary hover:bg-subtle',
      )}
    >
      {icon}
      {label}
    </button>
  );
}
