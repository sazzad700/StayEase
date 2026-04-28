'use client';
import { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, Star, Zap } from 'lucide-react';
import { getAllProperties } from '@/lib/storage';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { cn } from '@/lib/utils';
import type { Property, PropertyCategory } from '@/lib/types';
import SearchBar from '@/components/layout/SearchBar';
import CategoryBar from '@/components/filters/CategoryBar';
import PropertyGrid from '@/components/property/PropertyGrid';

export default function HomePage() {
  const [properties,       setProperties]       = useState<Property[]>([]);
  const [loading,          setLoading]          = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<PropertyCategory | null>(null);
  const scrollY = useScrollPosition();

  useEffect(() => {
    const timer = setTimeout(() => {
      setProperties(getAllProperties());
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(
    () => selectedCategory
      ? properties.filter((p) => p.category === selectedCategory)
      : properties,
    [properties, selectedCategory]
  );

  // Dynamic stats from seed data
  const totalDestinations = useMemo(
    () => new Set(properties.map((p) => p.city)).size,
    [properties]
  );
  const avgRating = useMemo(() => {
    if (!properties.length) return 0;
    return properties.reduce((s, p) => s + p.rating, 0) / properties.length;
  }, [properties]);

  const showScrollTop = scrollY > 500;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════════════ */}
      <section
        className="relative flex flex-col items-center justify-center min-h-[600px] md:min-h-[660px] overflow-hidden"
        style={{
          backgroundImage: `url('https://picsum.photos/seed/hero-stayease/1600/900')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 35%',
        }}
      >
        {/* Multi-layer gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20 pointer-events-none" />

        <div className="relative z-10 w-full max-w-4xl mx-auto px-4 pt-28 pb-14 text-center">

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-3 mb-7 flex-wrap">
            {[
              { icon: <Star size={14} className="text-yellow-400 fill-yellow-400" />, label: 'Top-rated stays' },
              { icon: <ShieldCheck size={14} className="text-emerald-400" />,           label: 'Verified properties' },
              { icon: <Zap size={14} className="text-blue-300" />,                      label: 'Instant booking' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full border border-white/20 shadow-sm">
                {icon} {label}
              </div>
            ))}
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-bold text-white leading-tight drop-shadow-lg">
            Find your next{' '}
            <span className="text-primary drop-shadow-none">perfect stay</span>
          </h1>
          <p className="mt-4 text-base md:text-lg text-white/85 max-w-xl mx-auto leading-relaxed">
            Handpicked properties across Bangladesh &amp; beyond — beach villas,
            mountain retreats, city apartments &amp; countryside escapes.
          </p>

          {/* Search bar — responsive */}
          <div className="mt-8">
            <SearchBar variant="hero" />
          </div>

          {/* Popular destinations */}
          <div className="mt-5 flex items-center justify-center gap-x-3 gap-y-1.5 flex-wrap">
            <span className="text-white/60 text-xs font-medium uppercase tracking-wide">Trending:</span>
            {["Cox's Bazar", 'Bandarban', 'Sajek', 'Srimangal', 'Rangamati'].map((dest) => (
              <a
                key={dest}
                href={`/listings?location=${encodeURIComponent(dest)}`}
                className="text-white/90 text-sm hover:text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-all"
              >
                {dest}
              </a>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-50 animate-bounce pointer-events-none">
          <div className="w-0.5 h-7 bg-white rounded-full" />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-3 divide-x divide-border text-center">
            {[
              { value: loading ? '…' : `${properties.length}+`,          label: 'Properties' },
              { value: loading ? '…' : `${totalDestinations}`,           label: 'Destinations' },
              { value: loading ? '…' : `${avgRating.toFixed(1)} ★`,      label: 'Avg. rating' },
            ].map(({ value, label }) => (
              <div key={label} className="px-4">
                <p className="text-xl md:text-2xl font-bold text-dark">{value}</p>
                <p className="text-xs text-muted mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          CATEGORY BAR (sticky)
      ══════════════════════════════════════════════════════════════════ */}
      <CategoryBar selected={selectedCategory} onChange={setSelectedCategory} />

      {/* ══════════════════════════════════════════════════════════════════
          PROPERTY GRID
      ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-dark">
              {selectedCategory ? `${selectedCategory} properties` : 'All properties'}
            </h2>
            {!loading && (
              <p className="text-sm text-muted mt-0.5">
                {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
              </p>
            )}
          </div>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-sm text-primary hover:text-primary-hover font-medium underline underline-offset-2 transition-colors"
            >
              Clear filter
            </button>
          )}
        </div>

        <PropertyGrid properties={filtered} loading={loading} />
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════════ */}
      {!loading && properties.length > 0 && (
        <section className="bg-surface border-t border-border">
          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 text-center">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">Simple process</p>
            <h2 className="text-2xl md:text-3xl font-bold text-dark mb-2">How StayEase works</h2>
            <p className="text-muted text-sm mb-12 max-w-md mx-auto">
              Finding and booking your ideal stay takes just three steps.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {[
                { step: '01', emoji: '🔍', title: 'Search', desc: 'Enter your destination, travel dates, and number of guests to discover available properties.' },
                { step: '02', emoji: '🏡', title: 'Choose',  desc: 'Compare properties, browse photos, check amenities, and read verified guest reviews.' },
                { step: '03', emoji: '✅', title: 'Book',    desc: 'Reserve instantly. Your booking is confirmed and visible in your personal bookings dashboard.' },
              ].map(({ step, emoji, title, desc }) => (
                <div key={step} className="flex flex-col items-center gap-4 group">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-white border border-border shadow-card group-hover:shadow-card-hover group-hover:-translate-y-1 transition-all duration-200 flex items-center justify-center text-2xl">
                      {emoji}
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">
                      {step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-dark mb-1.5">{title}</h3>
                    <p className="text-sm text-muted leading-relaxed max-w-xs mx-auto">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SCROLL-TO-TOP
      ══════════════════════════════════════════════════════════════════ */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        className={cn(
          'fixed bottom-6 right-6 z-50 w-10 h-10 rounded-full bg-dark text-white shadow-widget',
          'flex items-center justify-center text-lg font-bold',
          'transition-all duration-300 hover:bg-primary hover:scale-110 active:scale-95',
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        )}
      >
        ↑
      </button>
    </>
  );
}
