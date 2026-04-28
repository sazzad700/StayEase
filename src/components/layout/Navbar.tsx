'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Globe, Menu, X, Search, ChevronDown } from 'lucide-react';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { cn } from '@/lib/utils';
import UserMenu from './UserMenu';
import SearchBar from './SearchBar';

export default function Navbar() {
  const pathname     = usePathname();
  const scrollY      = useScrollPosition();
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const searchRef      = useRef<HTMLDivElement>(null);

  const isHome       = pathname === '/';
  const isScrolled   = scrollY > 10;
  // Transparent only when on home AND not scrolled AND mobile menu not open
  const isTransparent = isHome && !isScrolled && !mobileOpen && !searchOpen;

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Escape closes search dropdown
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSearchOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isTransparent
            ? 'bg-transparent'
            : 'bg-white border-b border-border shadow-sm'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* ── Logo ──────────────────────────────────────────────────────── */}
            <Link
              href="/"
              className={cn(
                'flex items-center gap-2 font-bold text-xl shrink-0 transition-colors',
                isTransparent ? 'text-white' : 'text-primary'
              )}
              aria-label="StayEase home"
            >
              <Home size={22} className="shrink-0" />
              <span>StayEase</span>
            </Link>

            {/* ── Centre: Compact search pill (desktop only) ─────────────── */}
            <div ref={searchRef} className="hidden md:flex flex-1 max-w-md mx-6 relative">
              {/* Pill trigger */}
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className={cn(
                  'w-full flex items-center gap-3 border rounded-full px-4 py-2.5',
                  'text-sm font-medium transition-all duration-200 hover:shadow-md',
                  isTransparent
                    ? 'bg-white/20 border-white/40 text-white backdrop-blur-sm hover:bg-white/30'
                    : 'bg-white border-border text-dark'
                )}
              >
                <Search size={14} className={isTransparent ? 'text-white' : 'text-dark'} />
                <span className="flex-1 text-left truncate">
                  {searchOpen ? 'Search destinations…' : 'Anywhere · Any week · Add guests'}
                </span>
                <ChevronDown
                  size={14}
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    searchOpen ? 'rotate-180' : ''
                  )}
                />
              </button>

              {/* Search dropdown */}
              <div
                className={cn(
                  'absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[480px] z-50',
                  'transition-all duration-200 origin-top',
                  searchOpen
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                )}
              >
                <SearchBar
                  variant="compact"
                  onClose={() => setSearchOpen(false)}
                />
              </div>
            </div>

            {/* ── Right Controls (desktop) ───────────────────────────────── */}
            <div className="hidden md:flex items-center gap-1 shrink-0">
              <Link
                href="/host/add-listing"
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium transition-colors',
                  isTransparent
                    ? 'text-white hover:bg-white/10'
                    : 'text-dark hover:bg-surface'
                )}
              >
                List your property
              </Link>

              <button
                aria-label="Language"
                className={cn(
                  'p-2 rounded-full transition-colors',
                  isTransparent ? 'text-white hover:bg-white/10' : 'text-dark hover:bg-surface'
                )}
              >
                <Globe size={18} />
              </button>

              <UserMenu isTransparent={isTransparent} />
            </div>

            {/* ── Mobile: search + hamburger ─────────────────────────────── */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search"
                className={cn(
                  'p-2.5 rounded-full border transition-colors',
                  isTransparent
                    ? 'border-white/40 text-white hover:bg-white/10'
                    : 'border-border text-dark hover:bg-surface'
                )}
              >
                <Search size={18} />
              </button>
              <button
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                className={cn(
                  'p-2.5 rounded-full border transition-colors',
                  isTransparent
                    ? 'border-white/40 text-white hover:bg-white/10'
                    : 'border-border text-dark hover:bg-surface'
                )}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile search bar (below header, shown when searchOpen on mobile) */}
        {searchOpen && (
          <div className="md:hidden bg-white border-b border-border px-4 py-4">
            <SearchBar
              variant="compact"
              onClose={() => setSearchOpen(false)}
            />
          </div>
        )}
      </header>

      {/* ── Mobile Drawer ──────────────────────────────────────────────────── */}
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity duration-300',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        className={cn(
          'fixed top-0 right-0 bottom-0 z-50 w-[300px] bg-white shadow-widget md:hidden',
          'flex flex-col transition-transform duration-300 ease-out',
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary" onClick={() => setMobileOpen(false)}>
            <Home size={20} /> StayEase
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-full hover:bg-surface transition-colors text-dark"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer nav links */}
        <nav className="flex-1 overflow-y-auto py-4">
          <MobileNavLink href="/"                label="Home"                onClick={() => setMobileOpen(false)} pathname={pathname} />
          <MobileNavLink href="/listings"        label="Browse Properties"   onClick={() => setMobileOpen(false)} pathname={pathname} />
          <MobileNavLink href="/bookings"        label="My Bookings"         onClick={() => setMobileOpen(false)} pathname={pathname} />
          <div className="my-2 border-t border-border" />
          <MobileNavLink href="/host/dashboard"  label="Host Dashboard"      onClick={() => setMobileOpen(false)} pathname={pathname} />
          <MobileNavLink href="/host/add-listing" label="List your property" onClick={() => setMobileOpen(false)} pathname={pathname} />
          <div className="my-2 border-t border-border" />
          <MobileNavLink href="/profile"         label="My Profile"          onClick={() => setMobileOpen(false)} pathname={pathname} />
        </nav>

        {/* Drawer footer */}
        <div className="px-5 py-4 border-t border-border">
          <p className="text-xs text-muted text-center">© 2026 StayEase</p>
        </div>
      </div>
    </>
  );
}

function MobileNavLink({
  href,
  label,
  onClick,
  pathname,
}: {
  href: string;
  label: string;
  onClick: () => void;
  pathname: string;
}) {
  const isActive = pathname === href;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center px-5 py-3 text-sm font-medium transition-colors',
        isActive
          ? 'text-primary bg-primary/5 border-r-2 border-primary'
          : 'text-dark hover:bg-surface'
      )}
    >
      {label}
    </Link>
  );
}
