'use client';
import { useState } from 'react';
import { cn, getInitials, formatDate } from '@/lib/utils';
import StarRating from '@/components/ui/StarRating';
import type { Review } from '@/lib/types';

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="py-5 border-b border-border last:border-0">
      {/* Header: avatar + name + date */}
      <div className="flex items-center gap-3 mb-3">
        {review.guestAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={review.guestAvatar}
            alt={review.guestName}
            className="w-10 h-10 rounded-full object-cover shrink-0 bg-surface"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-semibold text-primary">
              {getInitials(review.guestName)}
            </span>
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-dark leading-tight">{review.guestName}</p>
          <p className="text-xs text-muted">{formatDate(review.date)}</p>
        </div>
      </div>

      {/* Stars */}
      <StarRating rating={review.rating} size="sm" className="mb-2" />

      {/* Comment */}
      <p className={cn(
        'text-sm text-dark leading-relaxed',
        !expanded && 'line-clamp-3'
      )}>
        {review.comment}
      </p>
      {review.comment.length > 180 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-xs font-semibold text-dark underline underline-offset-2 hover:text-primary transition-colors"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  );
}
