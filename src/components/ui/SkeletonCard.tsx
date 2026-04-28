import React from 'react';

interface SkeletonCardProps {
  count?: number;
}

function SingleSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Image placeholder */}
      <div className="w-full aspect-[4/3] bg-gray-200 rounded-xl mb-3" />
      {/* Title + review count */}
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-12 mt-0.5" />
      </div>
      {/* Location */}
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-1.5" />
      {/* Meta */}
      <div className="h-3 bg-gray-200 rounded w-2/5 mb-2" />
      {/* Price */}
      <div className="h-4 bg-gray-200 rounded w-1/3" />
    </div>
  );
}

export default function SkeletonCard({ count = 1 }: SkeletonCardProps) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <SingleSkeleton key={i} />
      ))}
    </>
  );
}
