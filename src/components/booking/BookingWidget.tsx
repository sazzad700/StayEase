'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, CheckCircle, ArrowRight } from 'lucide-react';
import { saveBooking, getCurrentUser } from '@/lib/storage';
import { today, getMinCheckOut, calcTotalPrice, formatCurrency, calcNights, cn } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import StarRating from '@/components/ui/StarRating';
import PriceBreakdown from './PriceBreakdown';
import type { Property } from '@/lib/types';

interface BookingWidgetProps {
  property: Property;
}

export default function BookingWidget({ property }: BookingWidgetProps) {
  const router   = useRouter();
  const toast    = useToast();

  const [checkIn,   setCheckIn]   = useState('');
  const [checkOut,  setCheckOut]  = useState('');
  const [guests,    setGuests]    = useState(1);
  const [loading,   setLoading]   = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    if (checkOut && checkOut <= val) setCheckOut('');
  };

  const nights = checkIn && checkOut ? calcNights(checkIn, checkOut) : 0;
  const breakdown = useMemo(
    () => (nights > 0 ? calcTotalPrice(property.pricePerNight, nights) : null),
    [property.pricePerNight, nights]
  );

  const handleReserve = async () => {
    if (!checkIn || !checkOut) {
      toast.error('Please select your check-in and check-out dates.');
      return;
    }
    const user = getCurrentUser();
    if (!user) {
      toast.error('Please set up your profile first.');
      router.push('/profile');
      return;
    }
    setLoading(true);
    // Small simulated delay for UX feedback
    await new Promise((r) => setTimeout(r, 600));
    saveBooking({
      propertyId:       property.id,
      propertyTitle:    property.title,
      propertyImage:    property.images[0],
      propertyLocation: property.location,
      guestId:          user.id,
      guestName:        user.name,
      checkIn,
      checkOut,
      guests,
      pricePerNight:    property.pricePerNight,
      totalPrice:       breakdown!.total,
      serviceFee:       breakdown!.serviceFee,
      status:           'confirmed',
    });
    toast.success('Booking confirmed! 🎉');
    setConfirmed(true);
    setLoading(false);
    setTimeout(() => router.push('/bookings'), 1200);
  };

  // ── Post-booking confirmation state ───────────────────────────────────────
  if (confirmed) {
    return (
      <div className="border border-border rounded-2xl p-6 text-center space-y-3 shadow-card">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
          <CheckCircle size={28} className="text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-dark">Booking Confirmed!</h3>
        <p className="text-sm text-muted">Redirecting you to your bookings…</p>
        <button
          onClick={() => router.push('/bookings')}
          className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors mx-auto"
        >
          View in My Bookings <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  // ── Date segment style ────────────────────────────────────────────────────
  const dateSegment = 'flex flex-col gap-1 flex-1 px-3 py-2.5 cursor-pointer';

  return (
    <div className="border border-border rounded-2xl p-5 shadow-card space-y-4">
      {/* Price + rating header */}
      <div className="flex items-start justify-between">
        <p className="text-xl font-bold text-dark">
          {formatCurrency(property.pricePerNight)}{' '}
          <span className="text-sm font-normal text-muted">/ night</span>
        </p>
        <div className="flex items-center gap-1">
          <StarRating rating={property.rating} size="sm" />
          <span className="text-xs text-muted ml-1">{property.reviewCount}</span>
        </div>
      </div>

      {/* Date fields */}
      <div className="border border-border rounded-xl overflow-hidden">
        <div className="flex divide-x divide-border">
          {/* Check-in */}
          <div className={dateSegment}>
            <label className="text-[10px] font-bold uppercase tracking-widest text-dark">
              Check in
            </label>
            <input
              type="date"
              value={checkIn}
              min={today()}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="text-sm text-dark bg-transparent focus:outline-none w-full cursor-pointer"
              style={{ colorScheme: 'light' }}
            />
          </div>
          {/* Check-out */}
          <div className={dateSegment}>
            <label className="text-[10px] font-bold uppercase tracking-widest text-dark">
              Check out
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn ? getMinCheckOut(checkIn) : today()}
              onChange={(e) => setCheckOut(e.target.value)}
              className="text-sm text-dark bg-transparent focus:outline-none w-full cursor-pointer"
              style={{ colorScheme: 'light' }}
            />
          </div>
        </div>

        {/* Guests */}
        <div className="border-t border-border px-3 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-dark mb-1.5">
            Guests
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-dark">
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                disabled={guests <= 1}
                aria-label="Remove guest"
                className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-dark disabled:opacity-30 transition-colors"
              >
                <Minus size={13} />
              </button>
              <span className="text-sm font-semibold text-dark w-4 text-center tabular-nums">
                {guests}
              </span>
              <button
                onClick={() => setGuests((g) => Math.min(property.maxGuests, g + 1))}
                disabled={guests >= property.maxGuests}
                aria-label="Add guest"
                className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-dark disabled:opacity-30 transition-colors"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>
          <p className="text-xs text-muted mt-1">
            Up to {property.maxGuests} guests
          </p>
        </div>
      </div>

      {/* Reserve button */}
      <button
        onClick={handleReserve}
        disabled={loading}
        className={cn(
          'w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all duration-150',
          'flex items-center justify-center gap-2',
          loading
            ? 'bg-primary/70 cursor-not-allowed'
            : 'bg-primary hover:bg-primary-hover hover:shadow-md active:scale-[0.98]'
        )}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Confirming…
          </>
        ) : (
          'Reserve'
        )}
      </button>
      <p className="text-center text-xs text-muted">You won&apos;t be charged yet</p>

      {/* Price breakdown (only when dates are selected) */}
      {breakdown && (
        <PriceBreakdown
          pricePerNight={property.pricePerNight}
          nights={nights}
          subtotal={breakdown.subtotal}
          serviceFee={breakdown.serviceFee}
          total={breakdown.total}
        />
      )}
    </div>
  );
}
