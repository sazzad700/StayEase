'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import {
  LayoutGrid, Waves, Mountain, Building2,
  Wheat, TreePine, Droplets, Sun,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PropertyCategory } from '@/lib/types';

interface CategoryBarProps {
  selected: PropertyCategory | null;
  onChange: (category: PropertyCategory | null) => void;
}

interface CategoryItem {
  label: PropertyCategory | 'All';
  icon:  React.ReactNode;
}

const CATEGORIES: CategoryItem[] = [
  { label: 'All',         icon: <LayoutGrid size={20} /> },
  { label: 'Beach',       icon: <Waves      size={20} /> },
  { label: 'Mountain',    icon: <Mountain   size={20} /> },
  { label: 'City',        icon: <Building2  size={20} /> },
  { label: 'Countryside', icon: <Wheat      size={20} /> },
  { label: 'Cabin',       icon: <TreePine   size={20} /> },
  { label: 'Lake',        icon: <Droplets   size={20} /> },
  { label: 'Desert',      icon: <Sun        size={20} /> },
];

export default function CategoryBar({ selected, onChange }: CategoryBarProps) {
  const scrollRef            = useRef<HTMLDivElement>(null);
  const [canScrollLeft,  setCanScrollLeft]  = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    // small delay so the DOM has measured widths
    const id = setTimeout(updateScrollState, 100);
    const el = scrollRef.current;
    el?.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      clearTimeout(id);
      el?.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -240 : 240, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-[80px] z-40 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="relative">

          {/* Left gradient fade + arrow */}
          <div
            className={cn(
              'absolute left-0 top-0 bottom-0 z-10 flex items-center',
              'transition-opacity duration-200',
              canScrollLeft ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
          >
            <div className="w-12 h-full bg-gradient-to-r from-white to-transparent" />
            <button
              onClick={() => scroll('left')}
              aria-label="Scroll categories left"
              className="absolute left-0 w-8 h-8 rounded-full bg-white border border-border shadow-card flex items-center justify-center hover:shadow-md hover:scale-110 transition-all duration-150"
            >
              <ChevronLeft size={14} className="text-dark" />
            </button>
          </div>

          {/* Scrollable category row */}
          <div
            ref={scrollRef}
            className="flex overflow-x-auto no-scrollbar"
          >
            {CATEGORIES.map(({ label, icon }) => {
              const isActive = label === 'All' ? selected === null : selected === label;
              return (
                <button
                  key={label}
                  onClick={() => onChange(label === 'All' ? null : (label as PropertyCategory))}
                  className={cn(
                    'flex flex-col items-center gap-1.5 px-4 py-3.5 cursor-pointer whitespace-nowrap',
                    'border-b-2 transition-all duration-150 shrink-0 focus:outline-none',
                    isActive
                      ? 'border-dark text-dark'
                      : 'border-transparent text-muted/70 hover:text-dark hover:border-muted/40'
                  )}
                >
                  <span>{icon}</span>
                  <span className={cn(
                    'text-xs font-medium transition-colors',
                    isActive ? 'text-dark' : 'text-muted'
                  )}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right gradient fade + arrow */}
          <div
            className={cn(
              'absolute right-0 top-0 bottom-0 z-10 flex items-center justify-end',
              'transition-opacity duration-200',
              canScrollRight ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
          >
            <div className="w-12 h-full bg-gradient-to-l from-white to-transparent" />
            <button
              onClick={() => scroll('right')}
              aria-label="Scroll categories right"
              className="absolute right-0 w-8 h-8 rounded-full bg-white border border-border shadow-card flex items-center justify-center hover:shadow-md hover:scale-110 transition-all duration-150"
            >
              <ChevronRight size={14} className="text-dark" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
