'use client';
import { useRouter } from 'next/navigation';
import { Home, ArrowLeft, Search } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function NotFound() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-gradient-to-b from-surface to-white">

      {/* Animated house icon */}
      <div className="relative mb-6">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-primary/10 scale-150 animate-pulse" />
        <div className="relative w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
          <Home size={48} className="text-primary/40" />
        </div>
      </div>

      {/* Giant 404 watermark */}
      <h1 className="text-[6rem] md:text-[8rem] font-black text-primary/10 leading-none mb-2 select-none">
        404
      </h1>

      {/* Copy */}
      <h2 className="text-2xl md:text-3xl font-bold text-dark mb-3">
        Page Not Found
      </h2>
      <p className="text-muted max-w-md mb-10 leading-relaxed">
        Oops! The page you&apos;re looking for doesn&apos;t exist. It may have
        been moved or the URL might be wrong.
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          size="lg"
          icon={<ArrowLeft size={16} />}
          onClick={() => router.back()}
        >
          Go Back
        </Button>
        <Button
          variant="primary"
          size="lg"
          icon={<Search size={16} />}
          onClick={() => router.push('/')}
        >
          Browse Properties
        </Button>
      </div>

      {/* Helpful links */}
      <div className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
        {[
          { label: 'Home',          href: '/'               },
          { label: 'All Listings',  href: '/listings'       },
          { label: 'My Bookings',   href: '/bookings'       },
          { label: 'Host Dashboard',href: '/host/dashboard' },
        ].map(({ label, href }) => (
          <a
            key={href}
            href={href}
            className="hover:text-primary transition-colors hover:underline underline-offset-2"
          >
            {label}
          </a>
        ))}
      </div>
    </main>
  );
}
