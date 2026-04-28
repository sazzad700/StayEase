import React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant =
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'host'
  | 'guest'
  | 'both'
  | 'default';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  confirmed: 'bg-green-100 text-green-700 border border-green-200',
  cancelled: 'bg-red-100   text-red-700   border border-red-200',
  completed: 'bg-gray-100  text-gray-600  border border-gray-200',
  host:      'bg-green-100 text-green-700',
  guest:     'bg-blue-100  text-blue-700',
  both:      'bg-purple-100 text-purple-700',
  default:   'bg-surface   text-muted     border border-border',
};

export default function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
