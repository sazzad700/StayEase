import { Home } from 'lucide-react';
import type { Property } from '@/lib/types';
import PropertyCard from './PropertyCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

interface PropertyGridProps {
  properties: Property[];
  loading:    boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export default function PropertyGrid({
  properties,
  loading,
  emptyTitle    = 'No properties found',
  emptySubtitle = 'Try selecting a different category or adjusting your filters.',
}: PropertyGridProps) {
  if (!loading && properties.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center">
          <Home size={36} className="text-muted" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-dark">{emptyTitle}</h3>
          <p className="text-sm text-muted mt-1 max-w-sm">{emptySubtitle}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-8">
      {loading
        ? <SkeletonCard count={8} />
        : properties.map((p, i) => (
            <PropertyCard key={p.id} property={p} priority={i < 4} />
          ))
      }
    </div>
  );
}
