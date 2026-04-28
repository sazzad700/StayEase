'use client';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus, Home, LayoutGrid, List, MoreVertical,
  Edit3, Eye, Trash2, Star, MapPin, Users,
  BedDouble, Bath, UserCircle2, ShieldAlert,
  Calendar, DollarSign, TrendingUp, BookOpen,
} from 'lucide-react';
import {
  getCurrentUser,
  getPropertiesByHost,
  getBookingsByHost,
  deleteProperty,
  getBookingsByProperty,
} from '@/lib/storage';
import { formatCurrency, formatDateShort, cn } from '@/lib/utils';
import type { Property, Booking, User } from '@/lib/types';
import HostStatsCard from '@/components/host/HostStatsCard';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';

type ViewMode = 'grid' | 'table';

export default function HostDashboardPage() {
  const toast = useToast();

  const [user,          setUser]          = useState<User | null>(null);
  const [listings,      setListings]      = useState<Property[]>([]);
  const [bookings,      setBookings]      = useState<Booking[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [needsProfile,  setNeedsProfile]  = useState(false);
  const [needsHostRole, setNeedsHostRole] = useState(false);
  const [viewMode,      setViewMode]      = useState<ViewMode>('grid');
  const [deleteId,      setDeleteId]      = useState<string | null>(null);
  const [deleting,      setDeleting]      = useState(false);
  const [showAllBkgs,   setShowAllBkgs]   = useState(false);

  const loadData = useCallback(() => {
    const u = getCurrentUser();
    if (!u) { setNeedsProfile(true); setLoading(false); return; }
    if (u.role === 'guest') { setNeedsHostRole(true); setLoading(false); return; }
    setUser(u);
    const myListings = getPropertiesByHost(u.id);
    const myBookings = getBookingsByHost(u.id);
    myBookings.sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
    setListings(myListings);
    setBookings(myBookings);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    totalListings: listings.length,
    totalBookings: bookings.length,
    activeStays:   bookings.filter((b) => b.status === 'confirmed').length,
    totalEarnings: bookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + b.totalPrice, 0),
  }), [listings, bookings]);

  // Per-listing booking counts
  const bookingCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    listings.forEach((l) => {
      map[l.id] = getBookingsByProperty(l.id).length;
    });
    return map;
  }, [listings]);

  // ── Delete flow ────────────────────────────────────────────────────────────
  const deletingListing = listings.find((l) => l.id === deleteId);

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    await new Promise((r) => setTimeout(r, 500));
    deleteProperty(deleteId);
    setListings((prev) => prev.filter((l) => l.id !== deleteId));
    setDeleting(false);
    setDeleteId(null);
    toast.success('Listing deleted successfully.');
  };

  // ── Recent bookings ────────────────────────────────────────────────────────
  const recentBookings = showAllBkgs ? bookings : bookings.slice(0, 5);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-16 animate-pulse space-y-6">
        <div className="h-8 w-56 bg-gray-200 rounded" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map((i) => <div key={i} className="h-28 bg-gray-200 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map((i) => <div key={i} className="h-64 bg-gray-200 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  // ── Guard: no profile ─────────────────────────────────────────────────────
  if (needsProfile) {
    return (
      <GuardPage
        icon={<UserCircle2 size={40} className="text-muted" />}
        title="Set up your profile first"
        subtitle="Set up your profile as a Host to access the dashboard."
        btnLabel="Set Up Profile"
        btnHref="/profile"
      />
    );
  }

  // ── Guard: not a host ─────────────────────────────────────────────────────
  if (needsHostRole) {
    return (
      <GuardPage
        icon={<ShieldAlert size={40} className="text-muted" />}
        title="You're currently a guest"
        subtitle='Switch your role to "Host" or "Both" in your profile settings.'
        btnLabel="Update Profile"
        btnHref="/profile"
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16 space-y-10">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-dark">Host Dashboard</h1>
          <p className="text-muted mt-1">
            Welcome back, <span className="font-medium text-dark">{user?.name}</span>!{' '}
            Here&apos;s how your listings are performing.
          </p>
        </div>
        <Link
          href="/host/add-listing"
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shadow-sm hover:shadow-md"
        >
          <Plus size={16} /> Add New Listing
        </Link>
      </div>

      {/* ── Stats overview ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <HostStatsCard
          icon={<Home size={18} />}
          value={stats.totalListings}
          label="Total Listings"
          accent="bg-blue-50 text-blue-600"
        />
        <HostStatsCard
          icon={<BookOpen size={18} />}
          value={stats.totalBookings}
          label="Total Bookings"
          accent="bg-purple-50 text-purple-600"
        />
        <HostStatsCard
          icon={<Calendar size={18} />}
          value={stats.activeStays}
          label="Active Stays"
          accent="bg-green-50 text-green-600"
        />
        <HostStatsCard
          icon={<DollarSign size={18} />}
          value={formatCurrency(stats.totalEarnings)}
          label="Total Earnings"
          accent="bg-primary/10 text-primary"
        />
      </div>

      {/* ── My Listings ─────────────────────────────────────────────── */}
      <section>
        {/* Section header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-dark">My Listings</h2>
          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div className="flex items-center border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 transition-colors',
                  viewMode === 'grid' ? 'bg-dark text-white' : 'text-muted hover:bg-surface'
                )}
                aria-label="Grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={cn(
                  'p-2 transition-colors',
                  viewMode === 'table' ? 'bg-dark text-white' : 'text-muted hover:bg-surface'
                )}
                aria-label="Table view"
              >
                <List size={15} />
              </button>
            </div>
            <Link
              href="/host/add-listing"
              className="hidden md:flex items-center gap-1.5 border border-border text-sm font-medium text-dark px-3.5 py-2 rounded-xl hover:bg-surface hover:border-dark/40 transition-all"
            >
              <Plus size={14} /> Add Listing
            </Link>
          </div>
        </div>

        {/* Empty listings state */}
        {listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-2xl text-center">
            <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center mb-4">
              <Home size={28} className="text-muted" />
            </div>
            <h3 className="text-base font-semibold text-dark mb-1">No listings yet</h3>
            <p className="text-sm text-muted mb-5">Start hosting and earn money from your space!</p>
            <Link
              href="/host/add-listing"
              className="flex items-center gap-2 bg-dark text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-primary transition-colors"
            >
              <Plus size={14} /> List Your First Property
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          /* ── Grid view ─────────────────────────────────────────────── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((listing) => (
              <ListingGridCard
                key={listing.id}
                listing={listing}
                bookingCount={bookingCountMap[listing.id] ?? 0}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
        ) : (
          /* ── Table view ────────────────────────────────────────────── */
          <div className="border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface border-b border-border">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Property</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Price</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Rating</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Bookings</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {listings.map((listing) => (
                    <tr key={listing.id} className="hover:bg-surface/50 transition-colors">
                      {/* Property */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="w-12 h-10 rounded-lg object-cover shrink-0"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/200/150'; }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-dark truncate max-w-[180px]">{listing.title}</p>
                            <p className="text-xs text-muted truncate max-w-[180px]">{listing.location}</p>
                          </div>
                        </div>
                      </td>
                      {/* Category */}
                      <td className="px-4 py-3">
                        <span className="inline-block text-xs bg-surface border border-border text-muted px-2 py-0.5 rounded-full">
                          {listing.category}
                        </span>
                      </td>
                      {/* Price */}
                      <td className="px-4 py-3 font-medium text-dark whitespace-nowrap">
                        {formatCurrency(listing.pricePerNight)}<span className="text-muted font-normal">/night</span>
                      </td>
                      {/* Rating */}
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-dark font-medium">
                          <Star size={12} className="fill-dark text-dark" /> {listing.rating.toFixed(1)}
                        </span>
                      </td>
                      {/* Bookings */}
                      <td className="px-4 py-3">
                        <span className="font-semibold text-dark">{bookingCountMap[listing.id] ?? 0}</span>
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 justify-end">
                          <Link
                            href={`/listings/${listing.id}`}
                            className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-dark transition-colors"
                            title="View listing"
                          >
                            <Eye size={15} />
                          </Link>
                          <Link
                            href={`/host/edit-listing/${listing.id}`}
                            className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-dark transition-colors"
                            title="Edit listing"
                          >
                            <Edit3 size={15} />
                          </Link>
                          <button
                            onClick={() => setDeleteId(listing.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 transition-colors"
                            title="Delete listing"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ── Recent Bookings ─────────────────────────────────────────── */}
      {bookings.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold text-dark">Recent Bookings</h2>
            <span className="text-sm text-muted">{bookings.length} total</span>
          </div>

          <div className="border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface border-b border-border">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Property</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Guest</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Dates</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Amount</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-surface/50 transition-colors">
                      {/* Property */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={b.propertyImage}
                            alt={b.propertyTitle}
                            className="w-10 h-9 rounded-lg object-cover shrink-0"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/200/150'; }}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/listings/${b.propertyId}`}
                              className="font-medium text-dark hover:text-primary transition-colors truncate block max-w-[160px]"
                            >
                              {b.propertyTitle}
                            </Link>
                            <p className="text-xs text-muted truncate max-w-[160px]">{b.propertyLocation}</p>
                          </div>
                        </div>
                      </td>
                      {/* Guest */}
                      <td className="px-4 py-3 text-dark whitespace-nowrap">{b.guestName}</td>
                      {/* Dates */}
                      <td className="px-4 py-3 text-dark whitespace-nowrap">
                        {formatDateShort(b.checkIn)} – {formatDateShort(b.checkOut)}
                      </td>
                      {/* Amount */}
                      <td className="px-4 py-3 font-semibold text-dark whitespace-nowrap">
                        {formatCurrency(b.totalPrice)}
                      </td>
                      {/* Status */}
                      <td className="px-4 py-3">
                        <Badge variant={b.status}>
                          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Show all / collapse */}
          {bookings.length > 5 && (
            <button
              onClick={() => setShowAllBkgs((v) => !v)}
              className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
            >
              <TrendingUp size={14} />
              {showAllBkgs
                ? 'Show fewer bookings'
                : `View all ${bookings.length} bookings ›`}
            </button>
          )}
        </section>
      )}

      {/* ── Delete confirmation modal ────────────────────────────────── */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete listing?"
        description={
          deletingListing
            ? `Are you sure you want to delete "${deletingListing.title}"? All associated booking records will remain but the listing will no longer be visible.`
            : undefined
        }
        confirmLabel="Yes, Delete"
        confirmVariant="danger"
        cancelLabel="Keep Listing"
        onConfirm={handleConfirmDelete}
        loading={deleting}
        size="sm"
      />
    </div>
  );
}

// ── Listing Grid Card ─────────────────────────────────────────────────────

interface ListingGridCardProps {
  listing:      Property;
  bookingCount: number;
  onDelete:     (id: string) => void;
}

function ListingGridCard({ listing, bookingCount, onDelete }: ListingGridCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow duration-200">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.images[0]}
          alt={listing.title}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/400/300'; }}
        />

        {/* Booking count badge */}
        {bookingCount > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-dark/80 text-white text-xs font-semibold px-2 py-1 rounded-full backdrop-blur-sm">
            {bookingCount} booking{bookingCount !== 1 ? 's' : ''}
          </div>
        )}

        {/* 3-dot menu */}
        <div ref={menuRef} className="absolute top-2.5 right-2.5">
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
            className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center hover:bg-white transition-colors"
            aria-label="Listing options"
          >
            <MoreVertical size={14} className="text-dark" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1.5 bg-white border border-border rounded-2xl shadow-widget py-1 w-44 z-20">
              <Link
                href={`/host/edit-listing/${listing.id}`}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-dark hover:bg-surface transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <Edit3 size={14} className="text-muted" /> Edit listing
              </Link>
              <Link
                href={`/listings/${listing.id}`}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-dark hover:bg-surface transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <Eye size={14} className="text-muted" /> View as guest
              </Link>
              <div className="my-1 border-t border-border" />
              <button
                onClick={() => { setMenuOpen(false); onDelete(listing.id); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 size={14} /> Delete listing
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-dark text-sm leading-snug line-clamp-1">
          {listing.title}
        </h3>

        <p className="flex items-center gap-1 text-xs text-muted">
          <MapPin size={11} className="shrink-0" />
          <span className="truncate">{listing.location}</span>
          <span>·</span>
          <span>{listing.category}</span>
        </p>

        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-dark">
            {formatCurrency(listing.pricePerNight)}
            <span className="font-normal text-xs text-muted"> / night</span>
          </p>
          <div className="flex items-center gap-1 text-xs text-dark">
            <Star size={11} className="fill-dark text-dark" />
            <span className="font-medium">{listing.rating.toFixed(1)}</span>
            <span className="text-muted">· {listing.reviewCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted pt-0.5">
          <span className="flex items-center gap-1"><Users size={11} /> {listing.maxGuests} guests</span>
          <span className="flex items-center gap-1"><BedDouble size={11} /> {listing.bedrooms} bed</span>
          <span className="flex items-center gap-1"><Bath size={11} /> {listing.bathrooms} bath</span>
        </div>
      </div>

      {/* Card footer */}
      <div className="px-4 pb-4 flex items-center gap-2">
        <Link
          href={`/host/edit-listing/${listing.id}`}
          className="flex-1 text-center py-2 text-xs font-semibold border border-border rounded-xl text-dark hover:bg-surface hover:border-dark/40 transition-all"
        >
          Edit
        </Link>
        <Link
          href={`/listings/${listing.id}`}
          className="flex-1 text-center py-2 text-xs font-semibold border border-border rounded-xl text-dark hover:bg-surface hover:border-dark/40 transition-all"
        >
          View
        </Link>
        <button
          onClick={() => onDelete(listing.id)}
          className="flex-1 py-2 text-xs font-semibold border border-red-200 rounded-xl text-red-500 hover:bg-red-50 hover:border-red-400 transition-all"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

// ── Guard page wrapper ────────────────────────────────────────────────────

function GuardPage({
  icon, title, subtitle, btnLabel, btnHref,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  btnLabel: string;
  btnHref: string;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-16">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center mb-5">
          {icon}
        </div>
        <h2 className="text-xl font-semibold text-dark mb-2">{title}</h2>
        <p className="text-sm text-muted max-w-sm mb-6">{subtitle}</p>
        <Link
          href={btnHref}
          className="px-6 py-2.5 bg-dark text-white text-sm font-semibold rounded-full hover:bg-primary transition-colors"
        >
          {btnLabel}
        </Link>
      </div>
    </div>
  );
}
