import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepIndicatorProps {
  current: number;
  total:   number;
  labels:  string[];
}

export default function StepIndicator({ current, total, labels }: StepIndicatorProps) {
  const progress = Math.round(((current - 1) / (total - 1)) * 100);

  return (
    <div className="mb-8">
      {/* Step counter text */}
      <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">
        Step {current} of {total}
      </p>

      {/* Circle indicators */}
      <div className="flex items-center justify-between relative mb-2">
        {/* Connecting line */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-border -translate-y-1/2 z-0" />
        <div
          className="absolute top-1/2 left-0 h-px bg-primary -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />

        {Array.from({ length: total }, (_, i) => {
          const step   = i + 1;
          const done   = step < current;
          const active = step === current;
          return (
            <div
              key={step}
              className={cn(
                'relative z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 shrink-0',
                done   ? 'bg-primary border-primary text-white'
                : active ? 'bg-white border-primary text-primary ring-4 ring-primary/20'
                : 'bg-white border-border text-muted'
              )}
            >
              {done ? (
                <Check size={13} strokeWidth={2.5} />
              ) : (
                <span className="text-xs font-bold">{step}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex items-start justify-between">
        {labels.map((label, i) => {
          const step   = i + 1;
          const done   = step < current;
          const active = step === current;
          return (
            <span
              key={label}
              className={cn(
                'text-[10px] font-medium text-center w-8 leading-tight',
                done || active ? 'text-primary' : 'text-muted'
              )}
            >
              {label}
            </span>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="mt-4 h-1.5 w-full bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
