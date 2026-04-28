import { Rocket, Save } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Amenity, PropertyCategory } from '@/lib/types';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
  mode:     'create' | 'edit';
  onSubmit: () => void;
  loading:  boolean;
}

function Row({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-3 border-b border-border last:border-0">
      <span className="text-base shrink-0 w-6">{icon}</span>
      <div className="flex gap-4 flex-wrap flex-1 min-w-0">
        <span className="text-sm text-muted w-28 shrink-0">{label}</span>
        <span className="text-sm font-medium text-dark flex-1">{value}</span>
      </div>
    </div>
  );
}

export default function Step6Review({ data, mode, onSubmit, loading }: StepProps) {
  const title       = (data.title         as string)          ?? '';
  const description = (data.description   as string)          ?? '';
  const category    = (data.category      as PropertyCategory) ?? '';
  const location    = (data.location      as string)          ?? '';
  const address     = (data.address       as string)          ?? '';
  const bedrooms    = (data.bedrooms      as number)          ?? 0;
  const bathrooms   = (data.bathrooms     as number)          ?? 0;
  const maxGuests   = (data.maxGuests     as number)          ?? 0;
  const price       = (data.pricePerNight as number)          ?? 0;
  const amenities   = (data.amenities     as Amenity[])       ?? [];
  const images      = (data.images        as string[]).filter(Boolean) ?? [];

  // Amenities display: first 4 + "+N more"
  const amenityDisplay = amenities.length <= 4
    ? amenities.join(', ')
    : `${amenities.slice(0, 4).join(', ')} (+${amenities.length - 4} more)`;

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border rounded-2xl px-4 py-2">
        <Row icon="🏠" label="Title"       value={title || '—'} />
        <Row icon="📝" label="Description" value={
          description.length > 100
            ? description.slice(0, 100) + '…'
            : description || '—'
        } />
        <Row icon="📂" label="Category"    value={category || '—'} />
        <Row icon="📍" label="Location"    value={location || '—'} />
        {address && <Row icon="🗺️" label="Address" value={address} />}
        <Row icon="🛏️" label="Bedrooms"    value={`${bedrooms} bedroom${bedrooms !== 1 ? 's' : ''} · ${bathrooms} bathroom${bathrooms !== 1 ? 's' : ''} · ${maxGuests} max guests`} />
        <Row icon="💰" label="Price"       value={`${formatCurrency(price)} / night`} />
        <Row icon="✅" label="Amenities"   value={amenities.length ? amenityDisplay : '—'} />
        <Row icon="🖼️" label="Photos"      value={images.length ? `${images.length} photo${images.length !== 1 ? 's' : ''} added` : '—'} />
      </div>

      {/* Image thumbnails preview strip */}
      {images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt={`Preview ${i + 1}`}
              className="h-16 w-24 object-cover rounded-lg border border-border shrink-0"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ))}
        </div>
      )}

      {/* Submit button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-all duration-150 hover:shadow-md active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : mode === 'create' ? (
          <Rocket size={16} />
        ) : (
          <Save size={16} />
        )}
        {loading
          ? 'Saving…'
          : mode === 'create' ? 'Publish Listing' : 'Save Changes'}
      </button>
    </div>
  );
}
