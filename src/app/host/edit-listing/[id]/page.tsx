'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getPropertyById } from '@/lib/storage';
import type { Property } from '@/lib/types';
import ListingForm from '@/components/host/ListingForm';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function EditListingPage() {
  const { id }   = useParams();
  const router   = useRouter();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const prop = getPropertyById(id as string);
    if (!prop) { router.replace('/host/dashboard'); return; }
    setProperty(prop);
    setLoading(false);
  }, [id, router]);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-28 pb-16">
      <h1 className="text-2xl md:text-3xl font-bold text-dark mb-1">Edit listing</h1>
      <p className="text-muted mb-8 text-sm">
        Update your property details. Changes are saved to your dashboard.
      </p>
      {property && <ListingForm mode="edit" initialData={property} />}
    </div>
  );
}
