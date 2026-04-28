'use client';
import ListingForm from '@/components/host/ListingForm';

export default function AddListingPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-28 pb-16">
      <h1 className="text-2xl md:text-3xl font-bold text-dark mb-1">List your property</h1>
      <p className="text-muted mb-8 text-sm">
        Share your space with travellers around Bangladesh and beyond.
      </p>
      <ListingForm mode="create" />
    </div>
  );
}
