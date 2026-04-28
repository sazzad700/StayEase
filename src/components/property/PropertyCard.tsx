'use client';
import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Heart, Star, MapPin } from 'lucide-react';
import { isPropertyLiked, toggleLikedProperty } from '@/lib/storage';
import { formatCurrency, cn } from '@/lib/utils';
import type { Property } from '@/lib/types';
import PropertyImageCarousel from './PropertyImageCarousel';

interface PropertyCardProps {
  property: Property;
  priority?: boolean;
}

export default function PropertyCard({ property, priority = false }: PropertyCardProps) {
  const [liked, setLiked] = useState(() => {
    if (typeof window === 'undefined') return false;
    return isPropertyLiked(property.id);
  });

  const handleLike = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setLiked(toggleLikedProperty(property.id));
    },
    [property.id]
  );

  return (
    <Link
      href={`/listings/${property.id}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xl transition-transform duration-200 hover:-translate-y-1"
    >
      {/* ── Image ─────────────────────────────────────────────────────────── */}
      <div className="relative">
        <PropertyImageCarousel
          images={property.images}
          title={property.title}
          priority={priority}
        />

        {/* Heart / Wishlist */}
        <button
          onClick={handleLike}
          aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2.5 right-2.5 z-10 p-1 rounded-full transition-transform duration-150 hover:scale-110 active:scale-95"
        >
          <Heart
            size={22}
            strokeWidth={2}
            className={cn(
              'drop-shadow transition-all duration-200',
              liked
                ? 'fill-primary stroke-primary'
                : 'fill-black/25 stroke-white hover:fill-black/40'
            )}
          />
        </button>

        {/* Rating badge — top-left */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-sm rounded-full px-2 py-0.5 shadow-sm">
          <Star size={10} className="fill-dark text-dark shrink-0" />
          <span className="text-xs font-semibold text-dark leading-none">
            {property.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* ── Card body ─────────────────────────────────────────────────────── */}
      <div className="mt-2.5 space-y-0.5">

        {/* Title + review count */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-dark leading-snug line-clamp-1 flex-1 group-hover:text-primary transition-colors duration-150">
            {property.title}
          </h3>
          <span className="text-xs text-muted whitespace-nowrap shrink-0 mt-px">
            ★ {property.reviewCount}
          </span>
        </div>

        {/* Location */}
        <p className="flex items-center gap-1 text-xs text-muted">
          <MapPin size={11} className="shrink-0 text-muted/70" />
          <span className="truncate">{property.location}</span>
        </p>

        {/* Category badge + guests */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <span className="inline-block text-xs bg-surface text-muted px-1.5 py-0.5 rounded-md font-medium">
            {property.category}
          </span>
          <span className="text-xs text-muted">·</span>
          <span className="text-xs text-muted">{property.bedrooms} bed · {property.maxGuests} guests</span>
        </div>

        {/* Price */}
        <p className="text-sm font-semibold text-dark pt-1">
          {formatCurrency(property.pricePerNight)}{' '}
          <span className="text-xs font-normal text-muted">/ night</span>
        </p>
      </div>
    </Link>
  );
}
