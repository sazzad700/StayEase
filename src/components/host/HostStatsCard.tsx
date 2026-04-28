import { cn } from '@/lib/utils';

interface HostStatsCardProps {
  icon:   React.ReactNode;
  value:  string | number;
  label:  string;
  trend?: string;
  accent?: string; // Tailwind bg class for icon background, e.g. 'bg-primary/10'
}

export default function HostStatsCard({
  icon,
  value,
  label,
  trend,
  accent = 'bg-primary/10 text-primary',
}: HostStatsCardProps) {
  return (
    <div className="bg-white border border-border rounded-2xl p-5 shadow-card flex flex-col gap-3">
      {/* Icon */}
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', accent)}>
        {icon}
      </div>
      {/* Value */}
      <div>
        <p className="text-2xl md:text-3xl font-bold text-dark leading-none">{value}</p>
        <p className="text-xs text-muted mt-1">{label}</p>
        {trend && (
          <p className="text-xs text-primary font-medium mt-1">{trend}</p>
        )}
      </div>
    </div>
  );
}
