'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getCurrentUser, saveProperty, updateProperty } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import type { Property, PropertyCategory, Amenity } from '@/lib/types';
import StepIndicator from './StepIndicator';
import Step1Basics   from './steps/Step1Basics';
import Step2Location from './steps/Step2Location';
import Step3Details  from './steps/Step3Details';
import Step4Amenities from './steps/Step4Amenities';
import Step5Images   from './steps/Step5Images';
import Step6Review   from './steps/Step6Review';

interface ListingFormProps {
  mode:         'create' | 'edit';
  initialData?: Property;
}

type FormData = Record<string, unknown>;

const STEP_LABELS = ['Basics', 'Location', 'Details', 'Amenities', 'Photos', 'Review'];
const TOTAL_STEPS = 6;

function buildInitial(init?: Property): FormData {
  return {
    title:         init?.title         ?? '',
    description:   init?.description   ?? '',
    category:      init?.category      ?? 'City' as PropertyCategory,
    location:      init?.location      ?? '',
    city:          init?.city          ?? '',
    country:       init?.country       ?? 'Bangladesh',
    address:       init?.address       ?? '',
    pricePerNight: init?.pricePerNight ?? 2000,
    bedrooms:      init?.bedrooms      ?? 1,
    bathrooms:     init?.bathrooms     ?? 1,
    maxGuests:     init?.maxGuests     ?? 2,
    amenities:     init?.amenities     ?? [] as Amenity[],
    images:        init?.images        ?? [''],
    rating:        init?.rating        ?? 0,
    reviewCount:   init?.reviewCount   ?? 0,
  };
}

function validateStep(step: number, data: FormData): Record<string, string> {
  const errs: Record<string, string> = {};
  const title       = (data.title       as string) ?? '';
  const description = (data.description as string) ?? '';
  const city        = (data.city        as string) ?? '';
  const country     = (data.country     as string) ?? '';
  const address     = (data.address     as string) ?? '';
  const price       = (data.pricePerNight as number) ?? 0;
  const amenities   = (data.amenities   as Amenity[]) ?? [];
  const images      = (data.images      as string[]) ?? [];

  if (step === 1) {
    if (title.trim().length < 10)       errs.title       = 'Title must be at least 10 characters.';
    if (description.trim().length < 50) errs.description = 'Description must be at least 50 characters.';
  }
  if (step === 2) {
    if (!city.trim())    errs.city    = 'City is required.';
    if (!country.trim()) errs.country = 'Country is required.';
    if (!address.trim()) errs.address = 'Street address is required.';
  }
  if (step === 3) {
    if (price < 500) errs.pricePerNight = 'Price must be at least ৳500.';
  }
  if (step === 4) {
    if (amenities.length === 0) errs.amenities = 'Please select at least one amenity.';
  }
  if (step === 5) {
    const validImages = images.filter((u) => u.trim() !== '');
    if (validImages.length === 0) errs.images = 'Please add at least one image URL.';
  }
  return errs;
}

export default function ListingForm({ mode, initialData }: ListingFormProps) {
  const router = useRouter();
  const toast  = useToast();

  const [formData,     setFormData]     = useState<FormData>(buildInitial(initialData));
  const [currentStep,  setCurrentStep]  = useState(1);
  const [errors,       setErrors]       = useState<Record<string, string>>({});
  const [submitting,   setSubmitting]   = useState(false);

  const update = (updates: FormData) => {
    setFormData((prev) => ({ ...prev, ...updates }));
    // Clear errors for updated fields
    const clearedKeys = Object.keys(updates);
    setErrors((prev) => {
      const next = { ...prev };
      clearedKeys.forEach((k) => delete next[k]);
      return next;
    });
  };

  const handleNext = () => {
    const errs = validateStep(currentStep, formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setCurrentStep((s) => Math.min(TOTAL_STEPS, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrors({});
    setCurrentStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    const user = getCurrentUser();
    if (!user) {
      toast.error('Please set up your profile first.');
      router.push('/profile');
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));

    const cleanImages = ((formData.images as string[]) ?? []).filter((u) => u.trim() !== '');

    const payload = {
      ...(formData as Omit<Property, 'id' | 'createdAt'>),
      images:     cleanImages.length ? cleanImages : ['https://picsum.photos/seed/property/800/600'],
      hostId:     user.id,
      hostName:   user.name,
      hostAvatar: user.avatar,
    };

    if (mode === 'create') {
      saveProperty(payload);
      toast.success('Listing published! 🏠');
    } else {
      updateProperty(initialData!.id, payload);
      toast.success('Listing updated! ✏️');
    }

    setSubmitting(false);
    router.push('/host/dashboard');
  };

  const stepProps = { data: formData, onChange: update, errors };

  return (
    <div>
      <StepIndicator current={currentStep} total={TOTAL_STEPS} labels={STEP_LABELS} />

      {/* Step content */}
      <div className="bg-white border border-border rounded-2xl p-6 mb-6 shadow-card">
        <h2 className="text-lg font-semibold text-dark mb-5">
          {['Basics', 'Location', 'Property details', 'Amenities', 'Photos', 'Review & publish'][currentStep - 1]}
        </h2>

        {currentStep === 1 && <Step1Basics   {...stepProps} />}
        {currentStep === 2 && <Step2Location  {...stepProps} />}
        {currentStep === 3 && <Step3Details   {...stepProps} />}
        {currentStep === 4 && <Step4Amenities {...stepProps} />}
        {currentStep === 5 && <Step5Images    {...stepProps} />}
        {currentStep === 6 && (
          <Step6Review
            {...stepProps}
            mode={mode}
            onSubmit={handleSubmit}
            loading={submitting}
          />
        )}
      </div>

      {/* Navigation buttons (hidden on step 6 — submit is inside the step) */}
      {currentStep < 6 && (
        <div className={cn('flex gap-3', currentStep === 1 ? 'justify-end' : 'justify-between')}>
          {currentStep > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-2 px-5 py-2.5 border border-border rounded-xl text-sm font-medium text-dark hover:bg-surface hover:border-dark/40 transition-all"
            >
              <ArrowLeft size={15} /> Back
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-semibold transition-all hover:shadow-md active:scale-[0.98]"
          >
            Next <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Back button on step 6 */}
      {currentStep === 6 && (
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-2 px-5 py-2.5 border border-border rounded-xl text-sm font-medium text-dark hover:bg-surface hover:border-dark/40 transition-all"
        >
          <ArrowLeft size={15} /> Back
        </button>
      )}
    </div>
  );
}
