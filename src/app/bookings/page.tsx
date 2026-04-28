'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { CalendarDays, UserCircle2 } from 'lucide-react';
import {
  getCurrentUser, getBookingsByGuest,
  cancelBooking as cancelBookingInStorage,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';
import type { Booking, BookingStatus, User } from '@/lib/types';
import BookingCard from '@/components/booking/BookingCard';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';

type TabKey = 'all' | BookingStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all',       label: 'All'       },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function BookingsPage() {
  const toast = useToast();

  const [bookings,     setBookings]     = useState<Booking[]>([]);
  const [user,         setUser]         = useState<User | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [needsProfile, setNeedsProfile] = useState(false);
  const [activeTab,    setActiveTab]    = useState<TabKey>('all');
  const [cancelId,     setCancelId]     = useState<string | null>(null);
  const [cancelling,   setCancelling]   = useState(false);

  const loadData = () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setNeedsProfile(true);
      setLoading(false);
      return;
    }
    setUser(currentUser);
    const raw = getBookingsByGuest(currentUser.id);
    raw.sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
    setBookings(raw);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  // ── Tab counts ─────────────────────────────────────────────────────────────
  const tabCounts = useMemo<Record<TabKey, number>>(() => ({
    all:       bookings.length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  }), [bookings]);

  const displayed = activeTab === 'all'
    ? bookings
    : bookings.filter((b) => b.status === activeTab);

  // ── Summary stats ──────────────────────────────────────────────────────────
  const totalSpent = useMemo(
    () => bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalPrice, 0),
    [bookings]
  );

  // ── Cancel flow ────────────────────────────────────────────────────────────
  const cancellingBooking = bookings.find((b) => b.id === cancelId);

  const handleConfirmCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    await new Promise((r) => setTimeout(r, 500));
    cancelBookingInStorage(cancelId);
    loadData();
    setCancelling(false);
    setCancelId(null);
    toast.success('Booking cancelled successfully.');
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 pt-28 pb-16 animate-pulse space-y-4">
        <div className="h-8 w-48 bg-gray-200 rounded" />
        <div className="h-4 w-72 bg-gray-200 rounded" />
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-200 rounded-2xl" />)}
        </div>
        {[1, 2].map((i) => <div key={i} className="h-36 bg-gray-200 rounded-2xl" />)}
      </div>
    );
  }

  // ── No profile state ───────────────────────────────────────────────────────
  if (needsProfile) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 pt-28 pb-16">
        <PageHeader title="My Bookings" />
        <EmptyState
          icon={<UserCircle2 size={40} className="text-muted" />}
          title="Set up your profile first"
          subtitle="To view and manage your bookings, please create a guest profile."
          action={{ label: 'Set Up Profile', href: '/profile' }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 pt-24 pb-16">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-dark">My Bookings</h1>
        <p className="text-muted mt-1">
          Hello, <span className="font-medium text-dark">{user?.name}</span>!{' '}
          {bookings.length > 0
            ? 'Here are your upcoming and past stays.'
            : 'Start exploring and book your first stay!'}
        </p>
      </div>

      {/* ── Summary stats strip ────────────────────────────────────── */}
      {bookings.length > 0 && (
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-8">
          {[
            { value: bookings.length,                  label: 'Total Stays'   },
            { value: tabCounts.confirmed,              label: 'Upcoming'      },
            { value: formatCurrency(totalSpent),       label: 'Total Spent'   },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="bg-white border border-border rounded-2xl px-4 py-4 text-center shadow-sm"
            >
              <p className="text-xl md:text-2xl font-bold text-dark">{value}</p>
              <p className="text-xs text-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Status tabs ────────────────────────────────────────────── */}
      {bookings.length > 0 && (
        <div className="flex gap-0 border-b border-border mb-6 overflow-x-auto no-scrollbar">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all duration-150 border-b-2 -mb-px ${
                activeTab === key
                  ? 'border-dark text-dark'
                  : 'border-transparent text-muted hover:text-dark hover:border-muted/40'
              }`}
            >
              {label}
              {tabCounts[key] > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  activeTab === key
                    ? 'bg-dark text-white'
                    : 'bg-surface text-muted'
                }`}>
                  {tabCounts[key]}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* ── Booking list ────────────────────────────────────────────── */}
      {bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={40} className="text-muted" />}
          title="No bookings yet"
          subtitle="Start exploring properties and book your first stay!"
          action={{ label: 'Browse Properties', href: '/listings' }}
        />
      ) : displayed.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted text-sm">No {activeTab} bookings.</p>
          <button
            onClick={() => setActiveTab('all')}
            className="mt-3 text-sm font-medium text-primary hover:underline"
          >
            View all bookings
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={(id) => setCancelId(id)}
            />
          ))}
        </div>
      )}

      {/* ── Cancel confirmation modal ────────────────────────────────── */}
      <Modal
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        title="Cancel booking?"
        description={
          cancellingBooking
            ? `Are you sure you want to cancel your stay at "${cancellingBooking.propertyTitle}"? This action cannot be undone.`
            : undefined
        }
        confirmLabel="Yes, Cancel"
        confirmVariant="danger"
        cancelLabel="Keep Booking"
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        size="sm"
      />
    </div>
  );
}

// ── Helper components ─────────────────────────────────────────────────────

function PageHeader({ title }: { title: string }) {
  return <h1 className="text-2xl md:text-3xl font-bold text-dark mb-8">{title}</h1>;
}

function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon:     React.ReactNode;
  title:    string;
  subtitle: string;
  action:   { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center mb-5">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-dark mb-1">{title}</h3>
      <p className="text-sm text-muted max-w-sm mb-6">{subtitle}</p>
      <Link
        href={action.href}
        className="px-6 py-2.5 bg-dark text-white text-sm font-semibold rounded-full hover:bg-primary transition-colors"
      >
        {action.label}
      </Link>
    </div>
  );
}
