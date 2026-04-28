'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Users, X, Minus, Plus } from 'lucide-react';
import { getAllProperties } from '@/lib/storage';
import { today, getMinCheckOut, formatDateShort, cn } from '@/lib/utils';
import type { SearchParams } from '@/lib/types';

interface SearchBarProps {
  variant:        'hero' | 'compact';
  onSearch?:      (params: SearchParams) => void;
  initialValues?: SearchParams;
  onClose?:       () => void;
}

type ActiveField = 'location' | 'checkin' | 'checkout' | 'guests' | null;

export default function SearchBar({ variant, onSearch, initialValues, onClose }: SearchBarProps) {
  const router = useRouter();

  const [location,     setLocation]     = useState(initialValues?.location ?? '');
  const [checkIn,      setCheckIn]      = useState(initialValues?.checkIn  ?? '');
  const [checkOut,     setCheckOut]     = useState(initialValues?.checkOut ?? '');
  const [guests,       setGuests]       = useState(initialValues?.guests   ?? 1);
  const [activeField,  setActiveField]  = useState<ActiveField>(null);
  const [suggestions,  setSuggestions]  = useState<string[]>([]);
  const [allLocations, setAllLocations] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const props = getAllProperties();
    setAllLocations(Array.from(new Set(props.map((p) => p.location))));
  }, []);

  useEffect(() => {
    if (!location.trim()) { setSuggestions([]); return; }
    setSuggestions(
      allLocations
        .filter((l) => l.toLowerCase().includes(location.toLowerCase()))
        .slice(0, 5)
    );
  }, [location, allLocations]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveField(null);
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = useCallback(() => {
    const params = new URLSearchParams();
    if (location)   params.set('location', location);
    if (checkIn)    params.set('checkin',  checkIn);
    if (checkOut)   params.set('checkout', checkOut);
    if (guests > 1) params.set('guests',   String(guests));
    setActiveField(null);
    onSearch?.({ location, checkIn, checkOut, guests });
    router.push(`/listings?${params.toString()}`);
    onClose?.();
  }, [location, checkIn, checkOut, guests, onSearch, onClose, router]);

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    if (checkOut && checkOut <= val) setCheckOut('');
    setActiveField('checkout');
  };

  const clearAll = () => {
    setLocation(''); setCheckIn(''); setCheckOut(''); setGuests(1);
    setActiveField(null);
  };

  // ── Shared compact form (used in navbar dropdown + mobile hero) ───────────
  const CompactForm = (
    <div className="space-y-3">
      {/* Where */}
      <div className="relative">
        <label className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1.5">Where</label>
        <div className={cn(
          'flex items-center gap-2 border rounded-xl px-3 py-2.5 bg-white transition-all duration-150',
          activeField === 'location' ? 'border-dark ring-2 ring-dark/10' : 'border-border hover:border-dark/40'
        )}>
          <MapPin size={14} className="text-muted shrink-0" />
          <input
            type="text"
            value={location}
            onChange={(e) => { setLocation(e.target.value); setActiveField('location'); }}
            onFocus={() => setActiveField('location')}
            placeholder="Search destinations"
            className="bg-transparent text-sm text-dark placeholder-muted/60 focus:outline-none flex-1 min-w-0"
          />
          {location && (
            <button onClick={() => setLocation('')} className="text-muted hover:text-dark transition-colors">
              <X size={12} />
            </button>
          )}
        </div>
        {activeField === 'location' && suggestions.length > 0 && (
          <div className="absolute left-0 top-full mt-1.5 bg-white rounded-2xl shadow-widget border border-border z-50 w-full py-1.5 overflow-hidden">
            {suggestions.map((s) => (
              <button
                key={s}
                onMouseDown={() => { setLocation(s); setSuggestions([]); setActiveField('checkin'); }}
                className="w-full text-left px-4 py-2.5 text-sm text-dark hover:bg-surface flex items-center gap-2.5 transition-colors"
              >
                <MapPin size={12} className="text-muted shrink-0" /> {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-2">
        {([
          { id: 'checkin' as ActiveField, label: 'Check in', value: checkIn, min: today(), onChange: handleCheckInChange },
          { id: 'checkout' as ActiveField, label: 'Check out', value: checkOut, min: checkIn ? getMinCheckOut(checkIn) : today(), onChange: (v: string) => { setCheckOut(v); setActiveField('guests'); } },
        ] as const).map(({ id, label, value, min, onChange }) => (
          <div key={id}>
            <label className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1.5">{label}</label>
            <div className={cn(
              'flex items-center gap-2 border rounded-xl px-3 py-2.5 bg-white transition-all duration-150',
              activeField === id ? 'border-dark ring-2 ring-dark/10' : 'border-border hover:border-dark/40'
            )}>
              <Calendar size={14} className="text-muted shrink-0" />
              <input
                type="date"
                value={value}
                min={min}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setActiveField(id)}
                className="bg-transparent text-sm text-dark focus:outline-none w-full"
                style={{ colorScheme: 'light' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Guests */}
      <div>
        <label className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1.5">Guests</label>
        <div className={cn(
          'flex items-center gap-3 border rounded-xl px-3 py-2.5 bg-white transition-all duration-150',
          activeField === 'guests' ? 'border-dark ring-2 ring-dark/10' : 'border-border hover:border-dark/40'
        )} onClick={() => setActiveField('guests')}>
          <Users size={14} className="text-muted shrink-0" />
          <button
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
            disabled={guests <= 1}
            className="w-6 h-6 rounded-full border border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30"
          >
            <Minus size={10} />
          </button>
          <span className="text-sm font-semibold text-dark w-4 text-center tabular-nums">{guests}</span>
          <button
            onClick={() => setGuests((g) => Math.min(16, g + 1))}
            disabled={guests >= 16}
            className="w-6 h-6 rounded-full border border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30"
          >
            <Plus size={10} />
          </button>
          <span className="text-sm text-muted">{guests === 1 ? 'guest' : 'guests'}</span>
        </div>
      </div>

      {/* CTA */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={clearAll}
          className="flex-1 py-2.5 text-sm font-medium text-dark border border-border rounded-xl hover:bg-surface transition-colors"
        >
          Clear all
        </button>
        <button
          onClick={handleSubmit}
          className="flex-1 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl transition-colors flex items-center justify-center gap-1.5"
        >
          <Search size={13} /> Search
        </button>
      </div>
    </div>
  );

  // ── Compact variant (navbar dropdown) ────────────────────────────────────
  if (variant === 'compact') {
    return (
      <div ref={containerRef} className="w-full">
        <div className="bg-white rounded-2xl border border-border/60 shadow-widget p-4">
          {CompactForm}
        </div>
      </div>
    );
  }

  // ── Hero variant ─────────────────────────────────────────────────────────
  return (
    <div ref={containerRef} className="relative w-full max-w-3xl mx-auto">

      {/* ─── Desktop pill ─────────────────────────────────────────────── */}
      <div className={cn(
        'hidden md:flex bg-white rounded-full shadow-[0_4px_24px_rgba(0,0,0,0.18)]',
        'transition-shadow duration-200 overflow-hidden',
        activeField ? 'shadow-[0_8px_36px_rgba(0,0,0,0.26)]' : ''
      )}>

        {/* WHERE */}
        <div
          className={cn(
            'relative flex flex-col justify-center px-6 py-4 flex-1 min-w-0 cursor-text',
            activeField === 'location' ? 'bg-white rounded-full shadow-sm' : 'hover:bg-gray-50'
          )}
          onClick={() => setActiveField('location')}
        >
          <p className="text-[11px] font-bold text-dark uppercase tracking-widest mb-0.5">Where</p>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onFocus={() => setActiveField('location')}
            placeholder="Search destinations"
            className="bg-transparent text-sm text-dark placeholder-muted/70 focus:outline-none w-full truncate"
          />
          {/* Suggestion dropdown */}
          {activeField === 'location' && suggestions.length > 0 && (
            <div className="absolute left-0 top-full mt-3 bg-white rounded-2xl shadow-widget border border-border z-50 w-72 py-1.5 overflow-hidden">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onMouseDown={() => { setLocation(s); setSuggestions([]); setActiveField('checkin'); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-dark hover:bg-surface flex items-center gap-2.5 transition-colors"
                >
                  <MapPin size={13} className="text-muted shrink-0" /> {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <Divider />

        {/* CHECK IN — invisible native input overlaid on styled text */}
        <DateSegment
          label="Check in"
          value={checkIn}
          min={today()}
          placeholder="Add date"
          isActive={activeField === 'checkin'}
          onClick={() => setActiveField('checkin')}
          onChange={handleCheckInChange}
        />

        <Divider />

        {/* CHECK OUT */}
        <DateSegment
          label="Check out"
          value={checkOut}
          min={checkIn ? getMinCheckOut(checkIn) : today()}
          placeholder="Add date"
          isActive={activeField === 'checkout'}
          onClick={() => setActiveField('checkout')}
          onChange={(v) => { setCheckOut(v); setActiveField('guests'); }}
        />

        <Divider />

        {/* WHO + SEARCH BUTTON */}
        <div
          className={cn(
            'flex items-center gap-3 pl-5 pr-2.5 py-2 cursor-pointer',
            activeField === 'guests' ? 'bg-white rounded-full shadow-sm' : 'hover:bg-gray-50'
          )}
          onClick={() => setActiveField('guests')}
        >
          <div className="flex flex-col justify-center">
            <p className="text-[11px] font-bold text-dark uppercase tracking-widest mb-0.5">Who</p>
            <p className={cn('text-sm whitespace-nowrap', guests > 0 ? 'text-dark' : 'text-muted/70')}>
              {guests > 1 ? `${guests} guests` : 'Add guests'}
            </p>
          </div>
          {/* Guest stepper — appears when active */}
          {activeField === 'guests' && (
            <div className="flex items-center gap-2">
              <button
                onMouseDown={(e) => { e.preventDefault(); setGuests((g) => Math.max(1, g - 1)); }}
                disabled={guests <= 1}
                className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30 shrink-0"
              >
                <Minus size={11} />
              </button>
              <span className="text-sm font-semibold text-dark w-4 text-center tabular-nums">{guests}</span>
              <button
                onMouseDown={(e) => { e.preventDefault(); setGuests((g) => Math.min(16, g + 1)); }}
                disabled={guests >= 16}
                className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30 shrink-0"
              >
                <Plus size={11} />
              </button>
            </div>
          )}
          {/* Search button */}
          <button
            onMouseDown={(e) => { e.preventDefault(); handleSubmit(); }}
            aria-label="Search"
            className={cn(
              'flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-semibold',
              'rounded-full transition-all duration-150 hover:scale-105 active:scale-95 shadow-md shrink-0',
              activeField === 'guests' ? 'px-4 py-3 text-sm' : 'p-3.5'
            )}
          >
            <Search size={16} />
            {activeField === 'guests' && <span>Search</span>}
          </button>
        </div>
      </div>

      {/* ─── Mobile stacked card ──────────────────────────────────────── */}
      <div className="md:hidden bg-white rounded-2xl shadow-widget p-4">
        {CompactForm}
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────

function Divider() {
  return <div className="w-px bg-border/50 self-stretch my-3 shrink-0" />;
}

interface DateSegmentProps {
  label:     string;
  value:     string;
  min:       string;
  placeholder: string;
  isActive:  boolean;
  onClick:   () => void;
  onChange:  (val: string) => void;
}

function DateSegment({ label, value, min, placeholder, isActive, onClick, onChange }: DateSegmentProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn(
        'relative flex flex-col justify-center px-6 py-4 cursor-pointer min-w-[130px]',
        isActive ? 'bg-white rounded-full shadow-sm' : 'hover:bg-gray-50'
      )}
      onClick={() => { onClick(); inputRef.current?.showPicker?.(); }}
    >
      <p className="text-[11px] font-bold text-dark uppercase tracking-widest mb-0.5">{label}</p>
      {/* Styled display text */}
      <p className={cn('text-sm pointer-events-none select-none', value ? 'text-dark font-medium' : 'text-muted/70')}>
        {value ? formatDateShort(value) : placeholder}
      </p>
      {/* Invisible native date input, full coverage so click triggers picker */}
      <input
        ref={inputRef}
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        style={{ colorScheme: 'light' }}
      />
    </div>
  );
}
