'use client';
import { useState } from 'react';
import {
  Wifi, Wind, Thermometer, Utensils, RefreshCcw,
  Tv, Waves, Car, Dumbbell, Building2,
  Leaf, Flame, Droplets, PawPrint, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Amenity } from '@/lib/types';

interface AmenitiesListProps {
  amenities: Amenity[];
}

const AMENITY_ICONS: Record<Amenity, React.ReactNode> = {
  'WiFi':              <Wifi        size={18} />,
  'Air Conditioning':  <Wind        size={18} />,
  'Heating':           <Thermometer size={18} />,
  'Kitchen':           <Utensils    size={18} />,
  'Washing Machine':   <RefreshCcw  size={18} />,
  'TV':                <Tv          size={18} />,
  'Pool':              <Waves       size={18} />,
  'Parking':           <Car         size={18} />,
  'Gym':               <Dumbbell    size={18} />,
  'Balcony':           <Building2   size={18} />,
  'Garden':            <Leaf        size={18} />,
  'BBQ Grill':         <Flame       size={18} />,
  'Hot Tub':           <Droplets    size={18} />,
  'Fireplace':         <Flame       size={18} />,
  'Pet Friendly':      <PawPrint    size={18} />,
};

const VISIBLE_COUNT = 10;

function AmenityItem({ amenity }: { amenity: Amenity }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="text-dark shrink-0">{AMENITY_ICONS[amenity]}</span>
      <span className="text-sm text-dark">{amenity}</span>
    </div>
  );
}

export default function AmenitiesList({ amenities }: AmenitiesListProps) {
  const [showModal, setShowModal] = useState(false);
  const visible = amenities.slice(0, VISIBLE_COUNT);
  const hasMore = amenities.length > VISIBLE_COUNT;

  return (
    <>
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0">
          {visible.map((a) => <AmenityItem key={a} amenity={a} />)}
        </div>

        {hasMore && (
          <button
            onClick={() => setShowModal(true)}
            className="mt-5 px-5 py-2.5 border border-dark rounded-xl text-sm font-semibold text-dark hover:bg-surface transition-colors"
          >
            Show all {amenities.length} amenities
          </button>
        )}
      </div>

      {/* All amenities modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-widget">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <h3 className="text-lg font-semibold text-dark">
                What this place offers
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-9 h-9 rounded-full hover:bg-surface flex items-center justify-center transition-colors"
              >
                <X size={18} className="text-dark" />
              </button>
            </div>
            {/* All amenities list */}
            <div className="overflow-y-auto px-6 py-4">
              <div className={cn(
                'grid gap-x-8 gap-y-1',
                amenities.length > 8 ? 'grid-cols-2' : 'grid-cols-1'
              )}>
                {amenities.map((a) => <AmenityItem key={a} amenity={a} />)}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
