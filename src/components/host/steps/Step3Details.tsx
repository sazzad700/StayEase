import { Minus, Plus } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
}

function Stepper({
  label, sublabel, value, min, max, unit, field, onChange,
}: {
  label: string; sublabel: string; value: number;
  min: number; max: number; unit: string;
  field: string; onChange: (u: Record<string, unknown>) => void;
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-semibold text-dark">{label}</p>
        <p className="text-xs text-muted mt-0.5">{sublabel}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange({ [field]: Math.max(min, value - 1) })}
          disabled={value <= min}
          className="w-9 h-9 rounded-full border-2 border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30"
        >
          <Minus size={14} />
        </button>
        <span className="text-base font-semibold text-dark w-8 text-center tabular-nums">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange({ [field]: Math.min(max, value + 1) })}
          disabled={value >= max}
          className="w-9 h-9 rounded-full border-2 border-border flex items-center justify-center hover:border-dark transition-colors disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
        <span className="text-xs text-muted w-10">{unit}{value !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}

export default function Step3Details({ data, onChange, errors }: StepProps) {
  const bedrooms     = (data.bedrooms     as number) ?? 1;
  const bathrooms    = (data.bathrooms    as number) ?? 1;
  const maxGuests    = (data.maxGuests    as number) ?? 2;
  const pricePerNight = (data.pricePerNight as number) ?? 2000;

  return (
    <div className="space-y-6">
      {/* Steppers */}
      <div className="border border-border rounded-2xl px-4">
        <Stepper label="Bedrooms"   sublabel="How many bedrooms can guests use?" value={bedrooms}  min={0} max={20} unit="bedroom"  field="bedrooms"  onChange={onChange} />
        <Stepper label="Bathrooms"  sublabel="How many bathrooms are available?" value={bathrooms} min={0} max={10} unit="bathroom" field="bathrooms" onChange={onChange} />
        <Stepper label="Max Guests" sublabel="How many guests can stay at once?"  value={maxGuests} min={1} max={30} unit="guest"    field="maxGuests" onChange={onChange} />
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-semibold text-dark mb-1.5">
          Price per night (BDT)
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-dark">৳</span>
          <input
            type="number"
            value={pricePerNight}
            min={500}
            max={500000}
            onChange={(e) => onChange({ pricePerNight: Math.max(500, Number(e.target.value)) })}
            className={cn(
              'w-full border rounded-xl pl-8 pr-4 py-3 text-sm text-dark focus:outline-none focus:ring-2 transition-all',
              errors.pricePerNight
                ? 'border-red-400 focus:ring-red-200'
                : 'border-border focus:ring-primary/20 focus:border-primary'
            )}
          />
        </div>
        {errors.pricePerNight && (
          <p className="text-xs text-red-500 mt-1">{errors.pricePerNight}</p>
        )}
        <p className="text-xs text-muted mt-1.5">
          Average properties in Bangladesh range from ৳2,000 to ৳15,000/night
        </p>

        {/* Live preview */}
        {pricePerNight >= 500 && (
          <div className="mt-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
            <span className="text-xs text-green-700">
              Guests will see:{' '}
              <span className="font-bold">{formatCurrency(pricePerNight)} / night</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
