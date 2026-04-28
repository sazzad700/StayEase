import React from 'react';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  label:       string;
  value:       string;
  onChange:    (date: string) => void;
  min?:        string;
  max?:        string;
  disabled?:   boolean;
  error?:      string;
  placeholder?: string;
  className?:  string;
}

export default function DatePicker({
  label,
  value,
  onChange,
  min,
  max,
  disabled = false,
  error,
  placeholder,
  className,
}: DatePickerProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </label>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'border rounded-lg px-3 py-2 text-sm text-dark w-full',
          'focus:outline-none focus:ring-2 focus:ring-primary/30',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors duration-150',
          error ? 'border-red-500 focus:ring-red-200' : 'border-border hover:border-dark'
        )}
      />
      {error && (
        <p className="text-xs text-red-500 mt-0.5">{error}</p>
      )}
    </div>
  );
}
