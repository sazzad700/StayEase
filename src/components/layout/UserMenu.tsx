'use client';
import { useRef, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, User, Home, Calendar, LayoutDashboard, LogOut } from 'lucide-react';
import { getCurrentUser } from '@/lib/storage';
import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/lib/types';

interface UserMenuProps {
  isTransparent: boolean;
}

interface NavLink {
  label: string;
  href:  string;
  icon:  React.ReactNode;
  dividerBefore?: boolean;
  hostOnly?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { label: 'My Bookings',      href: '/bookings',         icon: <Calendar size={14} /> },
  { label: 'Host Dashboard',   href: '/host/dashboard',   icon: <LayoutDashboard size={14} />, dividerBefore: true, hostOnly: true },
  { label: 'List your property', href: '/host/add-listing', icon: <Home size={14} /> },
  { label: 'My Profile',       href: '/profile',          icon: <User size={14} />, dividerBefore: true },
];

export default function UserMenu({ isTransparent }: UserMenuProps) {
  const [open, setOpen]       = useState(false);
  const [user, setUser]       = useState<UserType | null>(null);
  const ref                   = useRef<HTMLDivElement>(null);
  const pathname              = usePathname();
  const router                = useRouter();

  // Load user from localStorage (client only)
  useEffect(() => {
    setUser(getCurrentUser());
  }, [open]); // re-read on every open so it's always fresh

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const isHost = user?.role === 'host' || user?.role === 'both';

  const handleNavigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <div ref={ref} className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        className={cn(
          'flex items-center gap-2 border rounded-full px-3 py-2',
          'transition-all duration-200',
          isTransparent
            ? 'border-white/40 text-white hover:bg-white/10'
            : 'border-border text-dark hover:shadow-md bg-white',
        )}
      >
        <Menu size={16} />
        {/* Avatar */}
        {user ? (
          user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-semibold flex items-center justify-center">
              {getInitials(user.name)}
            </span>
          )
        ) : (
          <User size={16} />
        )}
      </button>

      {/* Dropdown Panel */}
      <div
        className={cn(
          'absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-widget border border-border',
          'transition-all duration-200 origin-top-right z-50',
          open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        )}
      >
        {/* User info / Sign in */}
        {user ? (
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-3">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <span className="w-9 h-9 rounded-full bg-primary text-white text-sm font-semibold flex items-center justify-center shrink-0">
                  {getInitials(user.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-dark truncate">{user.name}</p>
                <p className="text-xs text-muted truncate">{user.email}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-1">
            <button
              onClick={() => handleNavigate('/profile')}
              className="w-full text-left px-4 py-2.5 text-sm font-semibold text-dark hover:bg-surface transition-colors"
            >
              Sign in
            </button>
            <button
              onClick={() => handleNavigate('/profile')}
              className="w-full text-left px-4 py-2.5 text-sm text-dark hover:bg-surface transition-colors"
            >
              Sign up
            </button>
            <div className="border-t border-border my-1" />
          </div>
        )}

        {/* Navigation Links */}
        <div className="py-1">
          {NAV_LINKS.map((link) => {
            if (link.hostOnly && !isHost) return null;
            const isActive = pathname === link.href;
            return (
              <div key={link.href}>
                {link.dividerBefore && <div className="border-t border-border my-1" />}
                <button
                  onClick={() => handleNavigate(link.href)}
                  className={cn(
                    'w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition-colors',
                    isActive
                      ? 'text-primary font-semibold bg-primary/5'
                      : 'text-dark hover:bg-surface'
                  )}
                >
                  <span className={isActive ? 'text-primary' : 'text-muted'}>{link.icon}</span>
                  {link.label}
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                </button>
              </div>
            );
          })}

          {/* Clear data / sign out */}
          {user && (
            <>
              <div className="border-t border-border my-1" />
              <button
                onClick={() => { setOpen(false); router.push('/profile'); }}
                className="w-full text-left px-4 py-2.5 text-sm text-muted hover:bg-surface transition-colors flex items-center gap-3"
              >
                <LogOut size={14} />
                Edit Profile
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
