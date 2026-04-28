import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
}

function Field({
  label, value, placeholder, error, onChange, hint,
}: {
  label: string; value: string; placeholder: string;
  error?: string; hint?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-dark mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 transition-all',
          error ? 'border-red-400 focus:ring-red-200' : 'border-border focus:ring-primary/20 focus:border-primary'
        )}
      />
      {hint  && !error && <p className="text-xs text-muted mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function Step2Location({ data, onChange, errors }: StepProps) {
  const city    = (data.city    as string) ?? '';
  const country = (data.country as string) ?? 'Bangladesh';
  const address = (data.address as string) ?? '';

  const updateCity = (v: string) => {
    onChange({ city: v, location: v && country ? `${v}, ${country}` : v || country });
  };
  const updateCountry = (v: string) => {
    onChange({ country: v, location: city && v ? `${city}, ${v}` : city || v });
  };
  const updateAddress = (v: string) => onChange({ address: v });

  const preview = city && country ? `${city}, ${country}` : city || country || '';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field
          label="City"
          value={city}
          placeholder="e.g. Cox's Bazar"
          error={errors.city}
          onChange={updateCity}
        />
        <Field
          label="Country"
          value={country}
          placeholder="e.g. Bangladesh"
          error={errors.country}
          onChange={updateCountry}
        />
      </div>

      <Field
        label="Street address"
        value={address}
        placeholder="e.g. 45 Marine Drive, Kolatoli Beach"
        error={errors.address}
        hint="Exact address is shared with guests only after booking."
        onChange={updateAddress}
      />

      {/* Composed location preview */}
      {preview && (
        <div className="flex items-center gap-2 bg-surface border border-border rounded-xl px-4 py-3">
          <MapPin size={15} className="text-primary shrink-0" />
          <div>
            <p className="text-[10px] text-muted font-semibold uppercase tracking-wide">
              This will appear as:
            </p>
            <p className="text-sm font-medium text-dark">{preview}</p>
          </div>
        </div>
      )}
    </div>
  );
}
