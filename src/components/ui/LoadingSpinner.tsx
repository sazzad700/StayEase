import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type SpinnerSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  size?:     SpinnerSize;
  fullPage?: boolean;
  label?:    string;
  className?: string;
}

const sizeMap: Record<SpinnerSize, number> = { sm: 16, md: 24, lg: 40 };

export default function LoadingSpinner({
  size = 'md',
  fullPage = false,
  label,
  className,
}: LoadingSpinnerProps) {
  const spinner = (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <Loader2 size={sizeMap[size]} className="animate-spin text-primary" />
      {label && <p className="text-sm text-muted">{label}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
