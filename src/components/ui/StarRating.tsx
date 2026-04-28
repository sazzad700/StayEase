'use client';
import React, { useState, useId } from 'react';
import { cn } from '@/lib/utils';

type StarSize = 'sm' | 'md' | 'lg';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: StarSize;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const sizeMap: Record<StarSize, number> = { sm: 12, md: 16, lg: 20 };

function StarIcon({
  filled,
  partial,
  size,
  gradId,
}: {
  filled: boolean;
  partial?: number;
  size: number;
  gradId: string;
}) {
  const PATH =
    'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

  if (partial !== undefined && partial > 0 && partial < 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset={`${partial * 100}%`} stopColor="#FF385C" />
            <stop offset={`${partial * 100}%`} stopColor="#D1D5DB" />
          </linearGradient>
        </defs>
        <path d={PATH} fill={`url(#${gradId})`} stroke="none" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d={PATH} fill={filled ? '#FF385C' : '#D1D5DB'} stroke="none" />
    </svg>
  );
}

export default function StarRating({
  rating,
  reviewCount,
  size = 'md',
  interactive = false,
  onChange,
  className,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const uid = useId();
  const px = sizeMap[size];
  const displayRating = hovered ?? rating;

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled  = displayRating >= star;
        const partial = !filled && displayRating > star - 1
          ? displayRating - (star - 1)
          : undefined;

        return (
          <span
            key={star}
            onMouseEnter={() => interactive && setHovered(star)}
            onMouseLeave={() => interactive && setHovered(null)}
            onClick={() => interactive && onChange?.(star)}
            className={interactive ? 'cursor-pointer' : ''}
          >
            <StarIcon
              filled={filled}
              partial={partial}
              size={px}
              gradId={`${uid}-star-${star}`}
            />
          </span>
        );
      })}
      {reviewCount !== undefined && (
        <span className={cn('ml-1 text-muted', size === 'sm' ? 'text-xs' : 'text-sm')}>
          ({reviewCount})
        </span>
      )}
    </span>
  );
}
