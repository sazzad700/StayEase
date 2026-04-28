import { Property, Booking, User, Review } from './types';
import { generateId } from './utils';

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  PROPERTIES: 'stayease_properties',
  BOOKINGS:   'stayease_bookings',
  USER:       'stayease_current_user',
  REVIEWS:    'stayease_reviews',
  LIKED:      'stayease_liked',
  SEEDED:     'stayease_seeded',
} as const;

// ─── Safe localStorage Primitives (SSR Guard) ─────────────────────────────────

function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or private browsing restrictions — fail silently
  }
}

function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch { /* ignore */ }
}

// ─── Properties ───────────────────────────────────────────────────────────────

export function getAllProperties(): Property[] {
  return getItem<Property[]>(KEYS.PROPERTIES) ?? [];
}

export function getPropertyById(id: string): Property | null {
  return getAllProperties().find((p) => p.id === id) ?? null;
}

export function getPropertiesByHost(hostId: string): Property[] {
  return getAllProperties().filter((p) => p.hostId === hostId);
}

export function saveProperty(property: Omit<Property, 'id' | 'createdAt'>): Property {
  const all = getAllProperties();
  const newProp: Property = {
    ...property,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  setItem(KEYS.PROPERTIES, [...all, newProp]);
  return newProp;
}

export function updateProperty(id: string, updates: Partial<Property>): Property | null {
  const all = getAllProperties();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...updates };
  setItem(KEYS.PROPERTIES, all);
  return all[idx];
}

export function deleteProperty(id: string): void {
  setItem(KEYS.PROPERTIES, getAllProperties().filter((p) => p.id !== id));
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export function getAllBookings(): Booking[] {
  return getItem<Booking[]>(KEYS.BOOKINGS) ?? [];
}

export function getBookingById(id: string): Booking | null {
  return getAllBookings().find((b) => b.id === id) ?? null;
}

export function getBookingsByGuest(guestId: string): Booking[] {
  return getAllBookings().filter((b) => b.guestId === guestId);
}

export function getBookingsByProperty(propertyId: string): Booking[] {
  return getAllBookings().filter((b) => b.propertyId === propertyId);
}

export function getBookingsByHost(hostId: string): Booking[] {
  const hostPropertyIds = getPropertiesByHost(hostId).map((p) => p.id);
  return getAllBookings().filter((b) => hostPropertyIds.includes(b.propertyId));
}

export function saveBooking(booking: Omit<Booking, 'id' | 'bookedAt'>): Booking {
  const all = getAllBookings();
  const newBooking: Booking = {
    ...booking,
    id: generateId(),
    bookedAt: new Date().toISOString(),
  };
  setItem(KEYS.BOOKINGS, [...all, newBooking]);
  return newBooking;
}

export function cancelBooking(id: string): void {
  const all = getAllBookings();
  const idx = all.findIndex((b) => b.id === id);
  if (idx !== -1) {
    all[idx] = { ...all[idx], status: 'cancelled' };
    setItem(KEYS.BOOKINGS, all);
  }
}

export function deleteUserBookings(guestId: string): void {
  setItem(KEYS.BOOKINGS, getAllBookings().filter((b) => b.guestId !== guestId));
}

// ─── Current User ─────────────────────────────────────────────────────────────

export function getCurrentUser(): User | null {
  return getItem<User>(KEYS.USER);
}

export function saveCurrentUser(user: Omit<User, 'id'>): User {
  const existing = getCurrentUser();
  const saved: User = { id: existing?.id ?? generateId(), ...user };
  setItem(KEYS.USER, saved);
  return saved;
}

export function clearCurrentUser(): void {
  removeItem(KEYS.USER);
}

// ─── Reviews ──────────────────────────────────────────────────────────────────

export function getAllReviews(): Review[] {
  return getItem<Review[]>(KEYS.REVIEWS) ?? [];
}

export function getReviewsByProperty(propertyId: string): Review[] {
  return getAllReviews().filter((r) => r.propertyId === propertyId);
}

export function saveReview(review: Omit<Review, 'id'>): Review {
  const all = getAllReviews();
  const newReview: Review = { ...review, id: generateId() };
  setItem(KEYS.REVIEWS, [...all, newReview]);
  return newReview;
}

// ─── Liked / Wishlist ─────────────────────────────────────────────────────────

export function getLikedPropertyIds(): string[] {
  return getItem<string[]>(KEYS.LIKED) ?? [];
}

export function isPropertyLiked(id: string): boolean {
  return getLikedPropertyIds().includes(id);
}

export function toggleLikedProperty(id: string): boolean {
  const liked = getLikedPropertyIds();
  const isLiked = liked.includes(id);
  setItem(KEYS.LIKED, isLiked ? liked.filter((l) => l !== id) : [...liked, id]);
  return !isLiked;
}

// ─── Seed Guard ───────────────────────────────────────────────────────────────

export function isSeeded(): boolean {
  return getItem<boolean>(KEYS.SEEDED) === true;
}

export function markSeeded(): void {
  setItem(KEYS.SEEDED, true);
}

export function seedProperties(properties: Property[]): void {
  setItem(KEYS.PROPERTIES, properties);
  markSeeded();
}

export function seedReviews(reviews: Review[]): void {
  setItem(KEYS.REVIEWS, reviews);
}

// ─── Full Data Wipe ───────────────────────────────────────────────────────────

export function clearUserData(guestId: string): void {
  clearCurrentUser();
  deleteUserBookings(guestId);
  removeItem(KEYS.LIKED);
}
