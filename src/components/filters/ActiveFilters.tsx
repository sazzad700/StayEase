'use client';
import { X } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { DEFAULT_FILTER_STATE } from '@/lib/types';
import type { FilterState } from '@/lib/types';

interface ActiveFiltersProps {
  filters:  FilterState;
  onChange: (f: FilterState) => void;
  maxPriceInData: number;
}

export default function ActiveFilters({ filters, onChange, maxPriceInData }: ActiveFiltersProps) {
  const chips: { label: string; onRemove: () => void }[] = [];

  // Price range chip
  const priceChanged =
    filters.minPrice > DEFAULT_FILTER_STATE.minPrice ||
    filters.maxPrice < maxPriceInData;
  if (priceChanged) {
    chips.push({
      label: `${formatCurrency(filters.minPrice)} – ${formatCurrency(filters.maxPrice)}`,
      onRemove: () => onChange({ ...filters, minPrice: DEFAULT_FILTER_STATE.minPrice, maxPrice: maxPriceInData }),
    });
  }

  // Category chips
  filters.categories.forEach((cat) => {
    chips.push({
      label: cat,
      onRemove: () =>
        onChange({ ...filters, categories: filters.categories.filter((c) => c !== cat) }),
    });
  });

  // Bedrooms chip
  if (filters.bedrooms !== null) {
    chips.push({
      label: `${filters.bedrooms}+ bedrooms`,
      onRemove: () => onChange({ ...filters, bedrooms: null }),
    });
  }

  // Amenity chips
  filters.amenities.forEach((a) => {
    chips.push({
      label: a,
      onRemove: () =>
        onChange({ ...filters, amenities: filters.amenities.filter((x) => x !== a) }),
    });
  });

  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap py-3 border-b border-border">
      {chips.map(({ label, onRemove }) => (
        <span
          key={label}
          className="flex items-center gap-1.5 bg-dark text-white text-xs font-medium px-3 py-1.5 rounded-full"
        >
          {label}
          <button
            onClick={onRemove}
            aria-label={`Remove ${label} filter`}
            className="hover:opacity-70 transition-opacity"
          >
            <X size={11} />
          </button>
        </span>
      ))}

      <button
        onClick={() => onChange({ ...DEFAULT_FILTER_STATE, maxPrice: maxPriceInData })}
        className="text-xs text-muted hover:text-dark underline underline-offset-2 transition-colors ml-1"
      >
        Clear all
      </button>
    </div>
  );
}
