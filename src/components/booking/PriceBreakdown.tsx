import { Info } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PriceBreakdownProps {
  pricePerNight: number;
  nights:        number;
  subtotal:      number;
  serviceFee:    number;
  total:         number;
}

export default function PriceBreakdown({
  pricePerNight,
  nights,
  subtotal,
  serviceFee,
  total,
}: PriceBreakdownProps) {
  return (
    <div className="space-y-3 pt-4 border-t border-border">
      {/* Per-night × nights */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-dark underline underline-offset-2 cursor-default">
          {formatCurrency(pricePerNight)} × {nights} night{nights !== 1 ? 's' : ''}
        </span>
        <span className="text-dark">{formatCurrency(subtotal)}</span>
      </div>

      {/* Service fee */}
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 text-dark">
          <span className="underline underline-offset-2 cursor-default">Service fee</span>
          <span
            title="Helps keep StayEase running and supports our team"
            className="text-muted cursor-help"
          >
            <Info size={13} />
          </span>
        </span>
        <span className="text-dark">{formatCurrency(serviceFee)}</span>
      </div>

      {/* Separator */}
      <div className="border-t border-border" />

      {/* Total */}
      <div className="flex items-center justify-between">
        <span className="text-dark font-semibold">Total</span>
        <span className="text-dark font-semibold">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
