'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Star, MapPin, Share2, Heart,
  Users, BedDouble, Bath, Calendar, ShieldCheck,
} from 'lucide-react';
import { getPropertyById, getReviewsByProperty, isPropertyLiked, toggleLikedProperty } from '@/lib/storage';
import { formatCurrency, getInitials, cn } from '@/lib/utils';
import type { Property, Review } from '@/lib/types';
import PropertyImageGallery from '@/components/property/PropertyImageGallery';
import AmenitiesList from '@/components/property/AmenitiesList';
import ReviewCard from '@/components/property/ReviewCard';
import BookingWidget from '@/components/booking/BookingWidget';
import StarRating from '@/components/ui/StarRating';
import { useToast } from '@/components/ui/Toast';

const REVIEWS_VISIBLE = 4;

export default function PropertyDetailPage() {
  const { id }   = useParams();
  const router   = useRouter();
  const toast    = useToast();

  const [property,     setProperty]     = useState<Property | null>(null);
  const [reviews,      setReviews]      = useState<Review[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [liked,        setLiked]        = useState(false);
  const [showAllRevs,  setShowAllRevs]  = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    const prop = getPropertyById(id as string);
    if (!prop) { router.replace('/not-found'); return; }
    setProperty(prop);
    setReviews(getReviewsByProperty(id as string));
    setLiked(isPropertyLiked(id as string));
    setLoading(false);
  }, [id, router]);

  const handleLike = () => {
    if (!property) return;
    const next = toggleLikedProperty(property.id);
    setLiked(next);
    toast.info(next ? 'Saved to your wishlist' : 'Removed from wishlist');
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.info('Link copied to clipboard!');
    }
  };

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading || !property) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-16 animate-pulse">
        <div className="h-6 w-32 bg-gray-200 rounded mb-6" />
        <div className="h-8 w-3/4 bg-gray-200 rounded mb-3" />
        <div className="h-4 w-48 bg-gray-200 rounded mb-6" />
        <div className="w-full h-[420px] bg-gray-200 rounded-2xl mb-8" />
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded w-full" />
            ))}
          </div>
          <div className="lg:col-span-5">
            <div className="h-64 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // Rating distribution for reviews
  const ratingCounts = [5, 4, 3, 2, 1].map((r) => ({
    star:  r,
    count: reviews.filter((rv) => Math.round(rv.rating) === r).length,
  }));

  const visibleReviews = showAllRevs ? reviews : reviews.slice(0, REVIEWS_VISIBLE);
  const hostYear = new Date(property.createdAt).getFullYear();

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16">

      {/* ── Back button ───────────────────────────────────────────────── */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-dark hover:text-primary transition-colors mb-5 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to results
      </button>

      {/* ── Title row ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 mb-1">
        <h1 className="text-2xl md:text-3xl font-semibold text-dark leading-snug flex-1">
          {property.title}
        </h1>
        <div className="flex items-center gap-1 shrink-0 mt-1">
          <Star size={14} className="fill-dark text-dark" />
          <span className="text-sm font-semibold text-dark">{property.rating.toFixed(1)}</span>
          <span className="text-sm text-muted">· {property.reviewCount} reviews</span>
        </div>
      </div>

      {/* Location + action buttons */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <p className="flex items-center gap-1.5 text-sm text-dark underline underline-offset-2 cursor-default">
          <MapPin size={14} className="shrink-0 text-primary" />
          {property.location}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-dark hover:bg-surface transition-colors underline underline-offset-2"
          >
            <Share2 size={15} /> Share
          </button>
          <button
            onClick={handleLike}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-dark hover:bg-surface transition-colors underline underline-offset-2"
          >
            <Heart
              size={15}
              className={cn(liked ? 'fill-primary text-primary' : '')}
            />
            {liked ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* ── Image Gallery ──────────────────────────────────────────────── */}
      <div className="mb-10">
        <PropertyImageGallery images={property.images} title={property.title} />
      </div>

      {/* ── Main two-column layout ────────────────────────────────────── */}
      <div className="grid lg:grid-cols-12 gap-x-14 gap-y-10 items-start">

        {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
        <div className="lg:col-span-7 space-y-8">

          {/* Host info */}
          <div className="flex items-center gap-4 pb-8 border-b border-border">
            <div className="relative shrink-0">
              {property.hostAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={property.hostAvatar}
                  alt={property.hostName}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-white shadow-sm"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-white shadow-sm">
                  <span className="text-lg font-bold text-primary">{getInitials(property.hostName)}</span>
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-green-400 border-2 border-white" />
            </div>
            <div>
              <p className="text-base font-semibold text-dark">
                Hosted by {property.hostName}
              </p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <p className="text-sm text-muted">Member since {hostYear}</p>
                <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
                  <ShieldCheck size={10} /> Superhost
                </span>
              </div>
            </div>
          </div>

          {/* Property quick stats */}
          <div className="flex flex-wrap gap-6 pb-8 border-b border-border">
            {[
              { icon: <Users size={18} />,    label: `Up to ${property.maxGuests} guests` },
              { icon: <BedDouble size={18} />, label: `${property.bedrooms} bedroom${property.bedrooms !== 1 ? 's' : ''}` },
              { icon: <Bath size={18} />,      label: `${property.bathrooms} bathroom${property.bathrooms !== 1 ? 's' : ''}` },
              { icon: <Calendar size={18} />,  label: property.category },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-dark">
                <span className="text-muted">{icon}</span> {label}
              </div>
            ))}
          </div>

          {/* Price per night (mobile highlight) */}
          <div className="lg:hidden flex items-center justify-between py-3 px-4 bg-surface rounded-xl border border-border">
            <span className="text-sm text-muted">Price per night</span>
            <span className="text-lg font-bold text-dark">{formatCurrency(property.pricePerNight)}</span>
          </div>

          {/* Description */}
          <div className="pb-8 border-b border-border">
            <h2 className="text-xl font-semibold text-dark mb-4">About this place</h2>
            <p className={cn(
              'text-sm text-dark leading-relaxed whitespace-pre-line',
              !descExpanded && 'line-clamp-3'
            )}>
              {property.description}
            </p>
            {property.description.length > 200 && (
              <button
                onClick={() => setDescExpanded((v) => !v)}
                className="mt-3 flex items-center gap-1 text-sm font-semibold text-dark underline underline-offset-2 hover:text-primary transition-colors"
              >
                {descExpanded ? 'Show less ↑' : 'Show more ↓'}
              </button>
            )}
          </div>

          {/* Amenities */}
          <div className="pb-8 border-b border-border">
            <h2 className="text-xl font-semibold text-dark mb-5">What this place offers</h2>
            <AmenitiesList amenities={property.amenities} />
          </div>

          {/* Booking widget — mobile position (before reviews) */}
          <div className="lg:hidden">
            <h2 className="text-xl font-semibold text-dark mb-4">Reserve</h2>
            <BookingWidget property={property} />
          </div>

          {/* Reviews */}
          <div className="pb-8">
            <div className="flex items-center gap-3 mb-6">
              <StarRating rating={property.rating} size="md" />
              <h2 className="text-xl font-semibold text-dark">
                {property.rating.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
              </h2>
            </div>

            {/* Rating distribution bars */}
            {reviews.length > 0 && (
              <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5">
                {ratingCounts.map(({ star, count }) => (
                  <div key={star} className="flex items-center gap-2 text-xs text-muted">
                    <span className="w-3 text-right shrink-0">{star}</span>
                    <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-dark rounded-full"
                        style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }}
                      />
                    </div>
                    <span className="w-6 shrink-0">{count}</span>
                  </div>
                ))}
              </div>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-muted">No reviews yet — be the first to stay here!</p>
            ) : (
              <>
                <div className="divide-y divide-border">
                  {visibleReviews.map((r) => <ReviewCard key={r.id} review={r} />)}
                </div>
                {reviews.length > REVIEWS_VISIBLE && (
                  <button
                    onClick={() => setShowAllRevs((v) => !v)}
                    className="mt-5 px-5 py-2.5 border border-dark rounded-xl text-sm font-semibold text-dark hover:bg-surface transition-colors"
                  >
                    {showAllRevs
                      ? 'Show fewer reviews'
                      : `Show all ${reviews.length} reviews`}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Map placeholder */}
          <div className="pb-4">
            <h2 className="text-xl font-semibold text-dark mb-5">Where you&apos;ll be</h2>
            <div className="w-full h-52 bg-surface border border-border rounded-2xl flex flex-col items-center justify-center gap-3 text-muted">
              <MapPin size={32} className="text-muted/50" />
              <div className="text-center">
                <p className="text-sm font-medium text-dark">{property.location}</p>
                <p className="text-xs text-muted mt-0.5">Exact location shared after booking</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN — Sticky Booking Widget ─────────────────────── */}
        <div className="hidden lg:block lg:col-span-5">
          <div className="sticky top-[104px]">
            <BookingWidget property={property} />
          </div>
        </div>
      </div>
    </div>
  );
}
