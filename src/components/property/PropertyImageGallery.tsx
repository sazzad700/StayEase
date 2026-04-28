'use client';
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import PropertyImageCarousel from './PropertyImageCarousel';

interface PropertyImageGalleryProps {
  images: string[];
  title:  string;
}

export default function PropertyImageGallery({ images, title }: PropertyImageGalleryProps) {
  const [modalOpen,    setModalOpen]    = useState(false);
  const [activeIndex,  setActiveIndex]  = useState(0);
  const total = images.length;

  const openModal = (idx: number) => { setActiveIndex(idx); setModalOpen(true); };
  const closeModal = useCallback(() => setModalOpen(false), []);

  const goPrev = useCallback(() => setActiveIndex((i) => (i - 1 + total) % total), [total]);
  const goNext = useCallback(() => setActiveIndex((i) => (i + 1) % total), [total]);

  // Keyboard navigation
  useEffect(() => {
    if (!modalOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'Escape')     closeModal();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [modalOpen, goPrev, goNext, closeModal]);

  // Lock body scroll when modal open
  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [modalOpen]);

  // ── Mobile: single image carousel ─────────────────────────────────────────
  const MobileGallery = (
    <div className="md:hidden relative">
      <PropertyImageCarousel images={images} title={title} priority />
      {/* Show all button overlay on mobile */}
      <button
        onClick={() => openModal(0)}
        className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs font-semibold text-dark border border-dark/20 shadow-sm hover:bg-white transition-colors"
      >
        <LayoutGrid size={12} /> All photos
      </button>
    </div>
  );

  // ── Desktop: 5-image mosaic grid ──────────────────────────────────────────
  const DesktopGallery = (
    <div className="hidden md:block relative rounded-2xl overflow-hidden">
      <div className="grid grid-cols-4 grid-rows-2 gap-1.5 h-[420px] lg:h-[480px]">

        {/* Hero image — spans left 2 cols × 2 rows */}
        <div
          className="col-span-2 row-span-2 overflow-hidden cursor-pointer group"
          onClick={() => openModal(0)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[0]}
            alt={`${title} — photo 1`}
            className="w-full h-full object-cover group-hover:brightness-90 transition-all duration-300"
            loading="eager"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/800/600'; }}
          />
        </div>

        {/* 4 thumbnails — right 2 cols × 2 rows */}
        {(images.slice(1, 5).concat(
          // pad with first image if fewer than 5 total
          Array(Math.max(0, 5 - images.length)).fill(images[0])
        ) as string[]).map((src, i) => (
          <div
            key={i}
            className="overflow-hidden cursor-pointer group"
            onClick={() => openModal(i + 1 < images.length ? i + 1 : 0)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${title} — photo ${i + 2}`}
              className="w-full h-full object-cover group-hover:brightness-90 transition-all duration-300"
              loading="lazy"
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/800/600'; }}
            />
          </div>
        ))}
      </div>

      {/* "Show all photos" button — bottom-right */}
      <button
        onClick={() => openModal(0)}
        className="absolute bottom-4 right-4 flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-dark border border-dark/30 shadow-card hover:shadow-card-hover hover:bg-gray-50 transition-all duration-150"
      >
        <LayoutGrid size={14} /> Show all photos
      </button>
    </div>
  );

  // ── Fullscreen modal ──────────────────────────────────────────────────────
  const FullscreenModal = modalOpen && (
    <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-4 shrink-0">
        <span className="text-white/70 text-sm font-medium">
          {activeIndex + 1} / {total}
        </span>
        <h2 className="text-white text-sm font-semibold truncate max-w-sm text-center absolute left-1/2 -translate-x-1/2">
          {title}
        </h2>
        <button
          onClick={closeModal}
          aria-label="Close gallery"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <X size={18} className="text-white" />
        </button>
      </div>

      {/* Image area */}
      <div className="flex-1 flex items-center justify-center relative px-14 pb-4 min-h-0">
        {/* Prev button */}
        <button
          onClick={goPrev}
          aria-label="Previous photo"
          disabled={activeIndex === 0}
          className={cn(
            'absolute left-3 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors z-10',
            activeIndex === 0 && 'opacity-30 pointer-events-none'
          )}
        >
          <ChevronLeft size={22} className="text-white" />
        </button>

        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={activeIndex}
          src={images[activeIndex]}
          alt={`${title} — photo ${activeIndex + 1}`}
          className="max-w-full max-h-full object-contain rounded-xl select-none"
          style={{ maxHeight: 'calc(100vh - 140px)' }}
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/1200/800'; }}
        />

        {/* Next button */}
        <button
          onClick={goNext}
          aria-label="Next photo"
          disabled={activeIndex === total - 1}
          className={cn(
            'absolute right-3 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors z-10',
            activeIndex === total - 1 && 'opacity-30 pointer-events-none'
          )}
        >
          <ChevronRight size={22} className="text-white" />
        </button>
      </div>

      {/* Thumbnail strip */}
      {total > 1 && (
        <div className="shrink-0 px-5 pb-5 flex gap-2 justify-center overflow-x-auto no-scrollbar">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={cn(
                'shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-150',
                i === activeIndex ? 'border-white opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {MobileGallery}
      {DesktopGallery}
      {FullscreenModal}
    </>
  );
}
