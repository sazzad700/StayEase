'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, ArrowLeft, Search } from 'lucide-react';
import { getAllProperties } from '@/lib/storage';
import { formatDateShort, cn } from '@/lib/utils';
import { DEFAULT_FILTER_STATE } from '@/lib/types';
import type { Property, PropertyCategory, FilterState, SortOption } from '@/lib/types';
import PropertyCard from '@/components/property/PropertyCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import FilterSidebar from '@/components/filters/FilterSidebar';
import SortDropdown from '@/components/filters/SortDropdown';
import ActiveFilters from '@/components/filters/ActiveFilters';

// Wrap the page body so useSearchParams works inside Suspense
export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsContent />
    </Suspense>
  );
}

function ListingsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-28 pb-16">
      <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-2" />
      <div className="h-4 w-40 bg-gray-200 rounded animate-pulse mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-8">
        <SkeletonCard count={6} />
      </div>
    </div>
  );
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const [allProperties,  setAllProperties]  = useState<Property[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [filters,        setFilters]        = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [sortOption,     setSortOption]     = useState<SortOption>('rating-desc');
  const [sidebarOpen,    setSidebarOpen]    = useState(false);

  // URL params
  const urlLocation = searchParams.get('location') ?? '';
  const urlCheckIn  = searchParams.get('checkin')  ?? '';
  const urlCheckOut = searchParams.get('checkout') ?? '';
  const urlGuests   = Number(searchParams.get('guests') ?? 0);

  // Load + pre-select category from URL
  useEffect(() => {
    const data = getAllProperties();
    setAllProperties(data);

    const maxP = Math.max(...data.map((p) => p.pricePerNight), 50000);
    const cat  = searchParams.get('category') as PropertyCategory | null;

    setFilters({
      ...DEFAULT_FILTER_STATE,
      maxPrice:   maxP,
      categories: cat ? [cat] : [],
    });
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxPriceInData = useMemo(
    () => Math.max(...allProperties.map((p) => p.pricePerNight), 50000),
    [allProperties]
  );

  // ── Filtering + sorting ──────────────────────────────────────────────────
  const filtered = useMemo<Property[]>(() => {
    let result = [...allProperties];

    // Location search
    if (urlLocation) {
      const q = urlLocation.toLowerCase();
      result = result.filter(
        (p) =>
          p.location.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      );
    }

    // Price range
    result = result.filter(
      (p) => p.pricePerNight >= filters.minPrice && p.pricePerNight <= filters.maxPrice
    );

    // Categories
    if (filters.categories.length > 0) {
      result = result.filter((p) => filters.categories.includes(p.category));
    }

    // Amenities (must have ALL selected)
    if (filters.amenities.length > 0) {
      result = result.filter((p) =>
        filters.amenities.every((a) => p.amenities.includes(a))
      );
    }

    // Bedrooms
    if (filters.bedrooms !== null) {
      result = result.filter((p) => p.bedrooms >= (filters.bedrooms as number));
    }

    // Guests
    if (urlGuests > 0) {
      result = result.filter((p) => p.maxGuests >= urlGuests);
    }

    // Sort
    if (sortOption === 'price-asc')   result.sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sortOption === 'price-desc')  result.sort((a, b) => b.pricePerNight - a.pricePerNight);
    if (sortOption === 'rating-desc') result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [allProperties, filters, sortOption, urlLocation, urlGuests]);

  // ── Search summary text ──────────────────────────────────────────────────
  const summaryParts: string[] = [];
  if (urlCheckIn && urlCheckOut) {
    summaryParts.push(`${formatDateShort(urlCheckIn)} – ${formatDateShort(urlCheckOut)}`);
  }
  if (urlGuests > 0) summaryParts.push(`${urlGuests} guest${urlGuests > 1 ? 's' : ''}`);

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.amenities.length > 0 ||
    filters.bedrooms !== null ||
    filters.minPrice > DEFAULT_FILTER_STATE.minPrice ||
    filters.maxPrice < maxPriceInData;

  return (
    <>
      {/* ── Top bar ─────────────────────────────────────────────────── */}
      <div className="sticky top-[80px] z-30 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">

          {/* Left: back + title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full hover:bg-surface transition-colors shrink-0"
              aria-label="Go back"
            >
              <ArrowLeft size={18} className="text-dark" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base md:text-lg font-semibold text-dark truncate leading-tight">
                {urlLocation ? `Stays in ${urlLocation}` : 'All properties'}
              </h1>
              {!loading && (
                <p className="text-xs text-muted leading-tight">
                  {filtered.length} {filtered.length === 1 ? 'property' : 'properties'}
                  {summaryParts.length > 0 && ` · ${summaryParts.join(' · ')}`}
                </p>
              )}
            </div>
          </div>

          {/* Right: sort + mobile filter button */}
          <div className="flex items-center gap-2 shrink-0">
            <SortDropdown value={sortOption} onChange={setSortOption} />
            <button
              onClick={() => setSidebarOpen(true)}
              className={cn(
                'lg:hidden flex items-center gap-2 border rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150',
                hasActiveFilters
                  ? 'border-dark bg-dark text-white'
                  : 'border-border text-dark hover:border-dark/40'
              )}
            >
              <SlidersHorizontal size={14} />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-5 h-5 rounded-full bg-white text-dark text-xs font-bold flex items-center justify-center">
                  {
                    filters.categories.length +
                    filters.amenities.length +
                    (filters.bedrooms !== null ? 1 : 0) +
                    (filters.minPrice > DEFAULT_FILTER_STATE.minPrice || filters.maxPrice < maxPriceInData ? 1 : 0)
                  }
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
            <ActiveFilters
              filters={filters}
              onChange={setFilters}
              maxPriceInData={maxPriceInData}
            />
          </div>
        )}
      </div>

      {/* ── Main content ────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-16">
        <div className="flex gap-6 items-start">

          {/* Filter sidebar */}
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            maxPriceInData={maxPriceInData}
            filteredCount={filtered.length}
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Property grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-8">
                <SkeletonCard count={6} />
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                hasFilters={hasActiveFilters || !!urlLocation}
                onClear={() => {
                  setFilters({ ...DEFAULT_FILTER_STATE, maxPrice: maxPriceInData });
                  router.push('/listings');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-8">
                {filtered.map((p, i) => (
                  <PropertyCard key={p.id} property={p} priority={i < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────
function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center mb-5">
        <Search size={32} className="text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-dark mb-1">No exact matches</h3>
      <p className="text-sm text-muted max-w-sm mb-6">
        {hasFilters
          ? 'Try removing some filters or broadening your search to see more results.'
          : 'Try searching in a different location or adjusting your dates.'}
      </p>
      {hasFilters && (
        <button
          onClick={onClear}
          className="px-6 py-2.5 bg-dark text-white text-sm font-semibold rounded-full hover:bg-primary transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
