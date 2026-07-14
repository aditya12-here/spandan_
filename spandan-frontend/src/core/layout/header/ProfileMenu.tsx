import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/modules/authentication/store';
import { Avatar } from '@/core/design-system/components/Avatar';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';

/**
 * ProfileMenu — header user menu.
 *
 * Avatar + dropdown with Logout. Logout clears the auth store and
 * redirects to /login.
 */
export function ProfileMenu() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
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

  const handleLogout = () => {
    clear();
    setOpen(false);
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="User menu"
        className="inline-flex items-center gap-2 h-9 px-1.5 rounded-md hover:bg-subtle transition-colors duration-fast"
      >
        <Avatar
          name={user.email ?? 'User'}
          size="sm"
        />
        <span className="hidden md:inline text-body-sm text-text-primary max-w-[10rem] truncate">
          {user.email}
        </span>
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-11 w-56 bg-surface border border-border-subtle rounded-md shadow-md py-1 z-40"
        >
          <div className="px-3 py-2 border-b border-border-subtle">
            <p className="text-caption text-text-tertiary m-0">Signed in as</p>
            <p className="text-body-sm text-text-primary m-0 truncate">{user.email}</p>
            <p className="text-caption text-text-secondary m-0 mt-0.5 uppercase tracking-wide">
              {user.role}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-body-sm text-text-primary hover:bg-subtle text-left"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}