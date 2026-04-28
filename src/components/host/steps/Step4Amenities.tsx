import {
  Wifi, Wind, Thermometer, Utensils, RefreshCcw,
  Tv, Waves, Car, Dumbbell, Building2,
  Leaf, Flame, Droplets, PawPrint, Check,
} from 'lucide-react';
import { ALL_AMENITIES } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { Amenity } from '@/lib/types';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
}

const ICONS: Record<Amenity, React.ReactNode> = {
  'WiFi':             <Wifi        size={20} />,
  'Air Conditioning': <Wind        size={20} />,
  'Heating':          <Thermometer size={20} />,
  'Kitchen':          <Utensils    size={20} />,
  'Washing Machine':  <RefreshCcw  size={20} />,
  'TV':               <Tv          size={20} />,
  'Pool':             <Waves       size={20} />,
  'Parking':          <Car         size={20} />,
  'Gym':              <Dumbbell    size={20} />,
  'Balcony':          <Building2   size={20} />,
  'Garden':           <Leaf        size={20} />,
  'BBQ Grill':        <Flame       size={20} />,
  'Hot Tub':          <Droplets    size={20} />,
  'Fireplace':        <Flame       size={20} />,
  'Pet Friendly':     <PawPrint    size={20} />,
};

export default function Step4Amenities({ data, onChange, errors }: StepProps) {
  const selected = (data.amenities as Amenity[]) ?? [];

  const toggle = (a: Amenity) => {
    const next = selected.includes(a)
      ? selected.filter((x) => x !== a)
      : [...selected, a];
    onChange({ amenities: next });
  };

  return (
    <div>
      <p className="text-sm text-muted mb-5">
        Select all that apply. At least 1 required.
        <span className="ml-2 font-semibold text-dark">{selected.length} selected</span>
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {ALL_AMENITIES.map((a) => {
          const on = selected.includes(a);
          return (
            <button
              key={a}
              type="button"
              onClick={() => toggle(a)}
              className={cn(
                'relative flex flex-col items-start gap-2.5 p-4 rounded-xl border-2 transition-all duration-150 text-left',
                on
                  ? 'border-dark bg-surface shadow-sm'
                  : 'border-border hover:border-dark/40'
              )}
            >
              {/* Check mark */}
              {on && (
                <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-dark flex items-center justify-center">
                  <Check size={11} className="text-white" strokeWidth={2.5} />
                </span>
              )}
              <span className={cn('transition-colors', on ? 'text-dark' : 'text-muted')}>
                {ICONS[a]}
              </span>
              <span className={cn('text-xs font-semibold leading-tight', on ? 'text-dark' : 'text-dark/80')}>
                {a}
              </span>
            </button>
          );
        })}
      </div>

      {errors.amenities && (
        <p className="text-xs text-red-500 mt-3">{errors.amenities}</p>
      )}
    </div>
  );
}
