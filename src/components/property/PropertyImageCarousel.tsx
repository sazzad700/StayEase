'use client';
import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PropertyImageCarouselProps {
  images: string[];
  title:  string;
  priority?: boolean;
}

export default function PropertyImageCarousel({
  images,
  title,
  priority = false,
}: PropertyImageCarouselProps) {
  const [current, setCurrent] = useState(0);
  const total = images.length;

  const prev = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((c) => (c - 1 + total) % total);
  }, [total]);

  const next = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((c) => (c + 1) % total);
  }, [total]);

  const goTo = useCallback((e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent(idx);
  }, []);

  return (
    <div className="group relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-surface">
      {/* Image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[current]}
        alt={`${title} — photo ${current + 1} of ${total}`}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading={priority ? 'eager' : 'lazy'}
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            'https://picsum.photos/seed/fallback/800/600';
        }}
      />

      {/* Prev button */}
      {total > 1 && (
        <button
          onClick={prev}
          aria-label="Previous image"
          className={cn(
            'absolute left-2 top-1/2 -translate-y-1/2 z-10',
            'w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center',
            'opacity-0 group-hover:opacity-100 transition-opacity duration-200',
            'hover:bg-white hover:scale-110 active:scale-95',
            current === 0 && 'pointer-events-none opacity-0'
          )}
        >
          <ChevronLeft size={14} className="text-dark" />
        </button>
      )}

      {/* Next button */}
      {total > 1 && (
        <button
          onClick={next}
          aria-label="Next image"
          className={cn(
            'absolute right-2 top-1/2 -translate-y-1/2 z-10',
            'w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center',
            'opacity-0 group-hover:opacity-100 transition-opacity duration-200',
            'hover:bg-white hover:scale-110 active:scale-95',
            current === total - 1 && 'pointer-events-none opacity-0'
          )}
        >
          <ChevronRight size={14} className="text-dark" />
        </button>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => goTo(e, i)}
              aria-label={`Go to image ${i + 1}`}
              className={cn(
                'rounded-full transition-all duration-200',
                i === current
                  ? 'w-3 h-1.5 bg-white'
                  : 'w-1.5 h-1.5 bg-white/60 hover:bg-white/90'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
