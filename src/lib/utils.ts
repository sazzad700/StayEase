import { PriceBreakdown } from './types';

// ─── ID Generation ────────────────────────────────────────────────────────────

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// ─── Date Helpers ─────────────────────────────────────────────────────────────

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function calcNights(checkIn: string, checkOut: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(1, Math.round(diff / msPerDay));
}

export function getMinCheckOut(checkIn: string): string {
  const d = new Date(checkIn);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateRange(checkIn: string, checkOut: string): string {
  const inDate  = new Date(checkIn);
  const outDate = new Date(checkOut);
  const sameMonth = inDate.getMonth() === outDate.getMonth() &&
                    inDate.getFullYear() === outDate.getFullYear();
  if (sameMonth) {
    return `${inDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} – ${outDate.getDate()}, ${outDate.getFullYear()}`;
  }
  return `${formatDateShort(checkIn)} – ${formatDateShort(checkOut)}, ${outDate.getFullYear()}`;
}

export function formatRelativeDate(dateStr: string): string {
  const date  = new Date(dateStr);
  const now   = new Date();
  const diff  = now.getTime() - date.getTime();
  const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30)  return `${days} days ago`;
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  }
  return formatDate(dateStr);
}

// ─── Price Helpers ────────────────────────────────────────────────────────────

export function calcServiceFee(subtotal: number): number {
  return Math.round(subtotal * 0.14);
}

export function calcTotalPrice(pricePerNight: number, nights: number): PriceBreakdown {
  const subtotal   = pricePerNight * nights;
  const serviceFee = calcServiceFee(subtotal);
  return { nights, subtotal, serviceFee, total: subtotal + serviceFee };
}

export function formatCurrency(amount: number): string {
  // Use ৳ directly — Intl BDT locale varies wildly across Windows browsers
  return `৳${new Intl.NumberFormat('en-US').format(Math.round(amount))}`;
}

// ─── String Helpers ───────────────────────────────────────────────────────────

export function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
}

// ─── Number Helpers ───────────────────────────────────────────────────────────

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

// ─── Class Name Utility ───────────────────────────────────────────────────────

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
