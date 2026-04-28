// ─── Property ─────────────────────────────────────────────────────────────────

export interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  city: string;
  country: string;
  address: string;
  pricePerNight: number;
  category: PropertyCategory;
  images: string[];
  hostId: string;
  hostName: string;
  hostAvatar: string;
  rating: number;
  reviewCount: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: Amenity[];
  createdAt: string;
}

export type PropertyCategory =
  | 'Beach'
  | 'Mountain'
  | 'City'
  | 'Countryside'
  | 'Cabin'
  | 'Lake'
  | 'Desert';

export const ALL_CATEGORIES: PropertyCategory[] = [
  'Beach',
  'Mountain',
  'City',
  'Countryside',
  'Cabin',
  'Lake',
  'Desert',
];

export type Amenity =
  | 'WiFi'
  | 'Air Conditioning'
  | 'Heating'
  | 'Kitchen'
  | 'Washing Machine'
  | 'TV'
  | 'Pool'
  | 'Parking'
  | 'Gym'
  | 'Balcony'
  | 'Garden'
  | 'BBQ Grill'
  | 'Hot Tub'
  | 'Fireplace'
  | 'Pet Friendly';

export const ALL_AMENITIES: Amenity[] = [
  'WiFi',
  'Air Conditioning',
  'Heating',
  'Kitchen',
  'Washing Machine',
  'TV',
  'Pool',
  'Parking',
  'Gym',
  'Balcony',
  'Garden',
  'BBQ Grill',
  'Hot Tub',
  'Fireplace',
  'Pet Friendly',
];

// ─── Booking ──────────────────────────────────────────────────────────────────

export interface Booking {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyLocation: string;
  guestId: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  pricePerNight: number;
  totalPrice: number;
  serviceFee: number;
  status: BookingStatus;
  bookedAt: string;
}

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export type UserRole = 'guest' | 'host' | 'both';

// ─── Review ───────────────────────────────────────────────────────────────────

export interface Review {
  id: string;
  propertyId: string;
  guestName: string;
  guestAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

// ─── Search / Filter ──────────────────────────────────────────────────────────

export interface SearchParams {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

export interface FilterState {
  minPrice: number;
  maxPrice: number;
  categories: PropertyCategory[];
  amenities: Amenity[];
  bedrooms: number | null;
}

export const DEFAULT_FILTER_STATE: FilterState = {
  minPrice: 0,
  maxPrice: 50000,
  categories: [],
  amenities: [],
  bedrooms: null,
};

export type SortOption = 'price-asc' | 'price-desc' | 'rating-desc';

// ─── Price Calculation ────────────────────────────────────────────────────────

export interface PriceBreakdown {
  nights: number;
  subtotal: number;
  serviceFee: number;
  total: number;
}
