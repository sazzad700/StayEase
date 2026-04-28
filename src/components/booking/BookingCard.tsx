'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Calendar, Users, ExternalLink, RotateCcw, XCircle } from 'lucide-react';
import { formatCurrency, formatDateShort, calcNights, formatDate, cn } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import type { Booking, BookingStatus } from '@/lib/types';

interface BookingCardProps {
  booking:  Booking;
  onCancel: (id: string) => void;
}

const STATUS_LABEL: Record<BookingStatus, string> = {
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  const [priceHover, setPriceHover] = useState(false);

  const nights   = calcNights(booking.checkIn, booking.checkOut);
  const subtotal = booking.totalPrice - booking.serviceFee;

  return (
    <div className={cn(
      'border border-border rounded-2xl overflow-hidden bg-white transition-shadow duration-200',
      booking.status === 'cancelled' ? 'opacity-70' : 'hover:shadow-card'
    )}>
      <div className="flex flex-col sm:flex-row">

        {/* ── Property image ──────────────────────────────────────────── */}
        <Link
          href={`/listings/${booking.propertyId}`}
          className="sm:w-36 md:w-44 shrink-0 block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={booking.propertyImage}
            alt={booking.propertyTitle}
            className="w-full h-48 sm:h-full object-cover hover:brightness-90 transition-all duration-200"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/400/300';
            }}
          />
        </Link>

        {/* ── Card body ───────────────────────────────────────────────── */}
        <div className="flex-1 p-4 md:p-5 flex flex-col justify-between gap-3 min-w-0">

          {/* Top row: title + badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={`/listings/${booking.propertyId}`}
                className="text-base font-semibold text-dark hover:text-primary transition-colors leading-snug line-clamp-1 block"
              >
                {booking.propertyTitle}
              </Link>
              <p className="flex items-center gap-1 text-xs text-muted mt-0.5">
                <MapPin size={11} className="shrink-0" />
                <span className="truncate">{booking.propertyLocation}</span>
              </p>
            </div>
            <Badge variant={booking.status} className="shrink-0">
              {STATUS_LABEL[booking.status]}
            </Badge>
          </div>

          {/* Details row */}
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            <div className="flex items-center gap-1.5 text-sm text-dark">
              <Calendar size={13} className="text-muted shrink-0" />
              <span>
                {formatDateShort(booking.checkIn)} – {formatDateShort(booking.checkOut)}
              </span>
              <span className="text-muted text-xs">
                ({nights} night{nights !== 1 ? 's' : ''})
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-dark">
              <Users size={13} className="text-muted shrink-0" />
              <span>{booking.guests} guest{booking.guests !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {/* Bottom row: price + meta + actions */}
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              {/* Price with hover tooltip */}
              <div
                className="relative inline-block"
                onMouseEnter={() => setPriceHover(true)}
                onMouseLeave={() => setPriceHover(false)}
              >
                <p className="text-base font-semibold text-dark cursor-default underline underline-offset-2 decoration-dashed decoration-muted/50">
                  {formatCurrency(booking.totalPrice)} total
                </p>

                {/* Price breakdown tooltip */}
                {priceHover && (
                  <div className="absolute bottom-full left-0 mb-2 z-20 bg-dark text-white text-xs rounded-xl p-3 w-56 shadow-widget pointer-events-none">
                    <div className="space-y-1.5">
                      <div className="flex justify-between gap-4">
                        <span className="text-white/80">
                          {formatCurrency(booking.pricePerNight)} × {nights} night{nights !== 1 ? 's' : ''}
                        </span>
                        <span className="font-medium whitespace-nowrap">{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-white/80">Service fee</span>
                        <span className="font-medium">{formatCurrency(booking.serviceFee)}</span>
                      </div>
                      <div className="border-t border-white/20 pt-1.5 flex justify-between gap-4">
                        <span className="font-semibold">Total</span>
                        <span className="font-semibold">{formatCurrency(booking.totalPrice)}</span>
                      </div>
                    </div>
                    {/* Arrow */}
                    <div className="absolute top-full left-4 w-2.5 h-2.5 bg-dark rotate-45 -translate-y-[5px]" />
                  </div>
                )}
              </div>

              <p className="text-xs text-muted mt-0.5">
                Booked on {formatDate(booking.bookedAt)}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/listings/${booking.propertyId}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-dark hover:bg-surface hover:border-dark/40 transition-all duration-150"
              >
                <ExternalLink size={13} /> View Property
              </Link>

              {booking.status === 'confirmed' && (
                <button
                  onClick={() => onCancel(booking.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 hover:border-red-400 transition-all duration-150"
                >
                  <XCircle size={13} /> Cancel Booking
                </button>
              )}

              {booking.status === 'completed' && (
                <Link
                  href={`/listings/${booking.propertyId}`}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
                >
                  <RotateCcw size={13} /> Book Again
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
