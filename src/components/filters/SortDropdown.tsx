'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SortOption } from '@/lib/types';

interface SortDropdownProps {
  value:    SortOption;
  onChange: (sort: SortOption) => void;
}

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'rating-desc', label: 'Top Rated'          },
  { value: 'price-asc',   label: 'Price: Low to High' },
  { value: 'price-desc',  label: 'Price: High to Low' },
];

export default function SortDropdown({ value, onChange }: SortDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const currentLabel = OPTIONS.find((o) => o.value === value)?.label ?? 'Sort';

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex items-center gap-2 border rounded-xl px-4 py-2.5 text-sm font-medium',
          'transition-all duration-150 whitespace-nowrap',
          open
            ? 'border-dark bg-white shadow-sm'
            : 'border-border bg-white hover:border-dark/40 hover:shadow-sm'
        )}
      >
        <span className="text-dark">{currentLabel}</span>
        <ChevronDown
          size={14}
          className={cn('text-muted transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      {/* Dropdown panel */}
      <div
        className={cn(
          'absolute right-0 top-full mt-2 bg-white border border-border rounded-2xl shadow-widget z-50 py-1.5 min-w-[200px]',
          'transition-all duration-150 origin-top-right',
          open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        )}
      >
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => { onChange(opt.value); setOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors text-left',
              opt.value === value
                ? 'text-dark font-semibold bg-surface'
                : 'text-dark hover:bg-surface'
            )}
          >
            <span>{opt.label}</span>
            {opt.value === value && <Check size={14} className="text-primary shrink-0" />}
          </button>
        ))}
      </div>
    </div>
  );
}
