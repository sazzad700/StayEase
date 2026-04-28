'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Waves, Mountain, Building2, Wheat,
  TreePine, Droplets, Sun,
} from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import { DEFAULT_FILTER_STATE, ALL_AMENITIES, ALL_CATEGORIES } from '@/lib/types';
import type { FilterState, PropertyCategory, Amenity } from '@/lib/types';

interface FilterSidebarProps {
  filters:        FilterState;
  onChange:       (f: FilterState) => void;
  maxPriceInData: number;
  filteredCount:  number;
  open:           boolean;
  onClose:        () => void;
}

const CATEGORY_ICONS: Record<PropertyCategory, React.ReactNode> = {
  Beach:       <Waves     size={14} />,
  Mountain:    <Mountain  size={14} />,
  City:        <Building2 size={14} />,
  Countryside: <Wheat     size={14} />,
  Cabin:       <TreePine  size={14} />,
  Lake:        <Droplets  size={14} />,
  Desert:      <Sun       size={14} />,
};

// ── Section wrapper ────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-5 border-b border-border last:border-0">
      <h3 className="text-sm font-semibold text-dark mb-4">{title}</h3>
      {children}
    </div>
  );
}

// ── Dual-thumb range slider ────────────────────────────────────────────────
interface RangeSliderProps {
  min:      number;
  max:      number;
  minVal:   number;
  maxVal:   number;
  onChange: (min: number, max: number) => void;
}

function RangeSlider({ min, max, minVal, maxVal, onChange }: RangeSliderProps) {
  const minRef   = useRef<HTMLInputElement>(null);
  const maxRef   = useRef<HTMLInputElement>(null);
  const rangeRef = useRef<number[]>([minVal, maxVal]);

  const minPercent = useCallback(
    (val: number) => Math.round(((val - min) / (max - min)) * 100),
    [min, max]
  );

  const commit = () => {
    onChange(rangeRef.current[0], rangeRef.current[1]);
  };

  return (
    <div className="mt-1">
      {/* Price labels */}
      <div className="flex justify-between text-sm font-medium text-dark mb-3">
        <span>{formatCurrency(minVal)}</span>
        <span>{formatCurrency(maxVal)}</span>
      </div>

      {/* Track + thumbs */}
      <div className="relative h-5 flex items-center">
        {/* Grey base track */}
        <div className="absolute w-full h-1 rounded-full bg-border" />
        {/* Coloured fill between thumbs */}
        <div
          className="absolute h-1 rounded-full bg-dark"
          style={{
            left:  `${minPercent(minVal)}%`,
            width: `${minPercent(maxVal) - minPercent(minVal)}%`,
          }}
        />

        {/* Min thumb input */}
        <input
          ref={minRef}
          type="range"
          min={min}
          max={max}
          step={500}
          value={minVal}
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), maxVal - 500);
            rangeRef.current[0] = val;
            onChange(val, rangeRef.current[1]);
          }}
          onMouseUp={commit}
          onTouchEnd={commit}
          className="absolute w-full h-full appearance-none bg-transparent cursor-pointer
            pointer-events-none
            [&::-webkit-slider-thumb]:pointer-events-auto
            [&::-moz-range-thumb]:pointer-events-auto
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-dark
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:active:cursor-grabbing
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-dark
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:cursor-grab"
          style={{ zIndex: minVal > max - 500 ? 5 : 3 }}
        />

        {/* Max thumb input */}
        <input
          ref={maxRef}
          type="range"
          min={min}
          max={max}
          step={500}
          value={maxVal}
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), minVal + 500);
            rangeRef.current[1] = val;
            onChange(rangeRef.current[0], val);
          }}
          onMouseUp={commit}
          onTouchEnd={commit}
          className="absolute w-full h-full appearance-none bg-transparent cursor-pointer
            pointer-events-none
            [&::-webkit-slider-thumb]:pointer-events-auto
            [&::-moz-range-thumb]:pointer-events-auto
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-dark
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:active:cursor-grabbing
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-dark
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:cursor-grab"
          style={{ zIndex: 4 }}
        />
      </div>
    </div>
  );
}

// ── Main sidebar ───────────────────────────────────────────────────────────
export default function FilterSidebar({
  filters,
  onChange,
  maxPriceInData,
  filteredCount,
  open,
  onClose,
}: FilterSidebarProps) {
  // Local draft state so we can "apply" on mobile
  const [draft, setDraft] = useState<FilterState>(filters);

  // Keep draft in sync when filters change externally (e.g. URL param pre-select)
  useEffect(() => { setDraft(filters); }, [filters]);

  const resetDraft = () =>
    setDraft({ ...DEFAULT_FILTER_STATE, maxPrice: maxPriceInData });

  const applyAndClose = () => { onChange(draft); onClose(); };

  // Desktop: apply immediately; mobile: wait for "Show" button
  const update = (next: FilterState) => {
    setDraft(next);
    // On desktop the sidebar is always visible, apply live
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onChange(next);
    }
  };

  const toggleCategory = (cat: PropertyCategory) => {
    const cats = draft.categories.includes(cat)
      ? draft.categories.filter((c) => c !== cat)
      : [...draft.categories, cat];
    update({ ...draft, categories: cats });
  };

  const toggleAmenity = (a: Amenity) => {
    const ams = draft.amenities.includes(a)
      ? draft.amenities.filter((x) => x !== a)
      : [...draft.amenities, a];
    update({ ...draft, amenities: ams });
  };

  const BEDROOM_OPTIONS = [null, 1, 2, 3, 4] as const;

  // ── Sidebar content ──────────────────────────────────────────────────────
  const SidebarBody = (
    <div className="flex-1 overflow-y-auto px-5">

      {/* ── Price Range ──────────────────────────────────────────────── */}
      <Section title="Price per night">
        <RangeSlider
          min={0}
          max={maxPriceInData}
          minVal={draft.minPrice}
          maxVal={draft.maxPrice}
          onChange={(mn, mx) => update({ ...draft, minPrice: mn, maxPrice: mx })}
        />
      </Section>

      {/* ── Property Type ────────────────────────────────────────────── */}
      <Section title="Property type">
        <div className="grid grid-cols-2 gap-2">
          {ALL_CATEGORIES.map((cat) => {
            const active = draft.categories.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150',
                  active
                    ? 'border-dark bg-dark text-white'
                    : 'border-border text-dark hover:border-dark/50'
                )}
              >
                <span className={active ? 'text-white' : 'text-muted'}>
                  {CATEGORY_ICONS[cat]}
                </span>
                {cat}
              </button>
            );
          })}
        </div>
      </Section>

      {/* ── Bedrooms ─────────────────────────────────────────────────── */}
      <Section title="Bedrooms">
        <div className="flex gap-2">
          {BEDROOM_OPTIONS.map((val) => {
            const isActive = draft.bedrooms === val;
            return (
              <button
                key={val ?? 'any'}
                onClick={() => update({ ...draft, bedrooms: val })}
                className={cn(
                  'flex-1 py-2 rounded-full border text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'border-dark bg-dark text-white'
                    : 'border-border text-dark hover:border-dark/50'
                )}
              >
                {val === null ? 'Any' : `${val}+`}
              </button>
            );
          })}
        </div>
      </Section>

      {/* ── Amenities ────────────────────────────────────────────────── */}
      <Section title="Amenities">
        <div className="grid grid-cols-1 gap-2">
          {ALL_AMENITIES.map((amenity) => {
            const checked = draft.amenities.includes(amenity);
            return (
              <label
                key={amenity}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <span
                  className={cn(
                    'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all duration-150',
                    checked
                      ? 'bg-dark border-dark'
                      : 'border-border group-hover:border-dark/50'
                  )}
                >
                  {checked && (
                    <svg viewBox="0 0 10 8" className="w-2.5 h-2.5 fill-none stroke-white stroke-2">
                      <polyline points="1,4 4,7 9,1" />
                    </svg>
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAmenity(amenity)}
                  className="sr-only"
                />
                <span className="text-sm text-dark">{amenity}</span>
              </label>
            );
          })}
        </div>
      </Section>
    </div>
  );

  // ── Sticky bottom actions ────────────────────────────────────────────────
  const BottomActions = (
    <div className="px-5 py-4 border-t border-border bg-white flex items-center gap-3">
      <button
        onClick={resetDraft}
        className="flex-1 py-2.5 text-sm font-medium text-dark border border-border rounded-xl hover:bg-surface transition-colors"
      >
        Clear all
      </button>
      <button
        onClick={applyAndClose}
        className="flex-1 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl transition-colors"
      >
        Show {filteredCount} {filteredCount === 1 ? 'result' : 'results'}
      </button>
    </div>
  );

  // ── Desktop sidebar ──────────────────────────────────────────────────────
  const DesktopSidebar = (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 border border-border rounded-2xl overflow-hidden self-start sticky top-[100px] max-h-[calc(100vh-120px)]">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="text-base font-semibold text-dark">Filters</h2>
      </div>
      {SidebarBody}
      <div className="px-5 py-4 border-t border-border">
        <button
          onClick={resetDraft}
          className="w-full py-2.5 text-sm font-medium text-muted hover:text-dark underline underline-offset-2 transition-colors"
        >
          Clear all filters
        </button>
      </div>
    </aside>
  );

  // ── Mobile bottom sheet ──────────────────────────────────────────────────
  const MobileSheet = (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl lg:hidden',
          'flex flex-col max-h-[88vh] transition-transform duration-300 ease-out shadow-widget',
          open ? 'translate-y-0' : 'translate-y-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
      >
        {/* Sheet header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
          <div className="w-8 h-1 bg-border rounded-full absolute top-3 left-1/2 -translate-x-1/2" />
          <h2 className="text-base font-semibold text-dark">Filters</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface flex items-center justify-center transition-colors"
          >
            <X size={16} className="text-dark" />
          </button>
        </div>

        {SidebarBody}
        {BottomActions}
      </div>
    </>
  );

  return (
    <>
      {DesktopSidebar}
      {MobileSheet}
    </>
  );
}
