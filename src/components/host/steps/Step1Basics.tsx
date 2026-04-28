import { cn } from '@/lib/utils';
import { ALL_CATEGORIES } from '@/lib/types';
import type { PropertyCategory } from '@/lib/types';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
}

const CATEGORY_META: Record<PropertyCategory, { emoji: string; desc: string }> = {
  Beach:       { emoji: '🏖️', desc: 'Oceanside' },
  Mountain:    { emoji: '⛰️', desc: 'Highland'  },
  City:        { emoji: '🏙️', desc: 'Urban'     },
  Countryside: { emoji: '🌾', desc: 'Rural'     },
  Cabin:       { emoji: '🏕️', desc: 'Forest'    },
  Lake:        { emoji: '🏞️', desc: 'Lakeside'  },
  Desert:      { emoji: '🏜️', desc: 'Arid'      },
};

export default function Step1Basics({ data, onChange, errors }: StepProps) {
  const title       = (data.title       as string) ?? '';
  const description = (data.description as string) ?? '';
  const category    = (data.category    as PropertyCategory) ?? 'City';

  return (
    <div className="space-y-7">
      {/* Title */}
      <div>
        <label className="block text-sm font-semibold text-dark mb-1.5">
          Give your place a name
        </label>
        <div className="relative">
          <input
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="e.g. Sunset Beach Villa with Ocean Views"
            className={cn(
              'w-full border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 transition-all',
              errors.title ? 'border-red-400 focus:ring-red-200' : 'border-border focus:ring-primary/20 focus:border-primary'
            )}
          />
          <span className="absolute right-3 bottom-3 text-xs text-muted tabular-nums">
            {title.length}/80
          </span>
        </div>
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold text-dark mb-1.5">
          Describe your place
        </label>
        <div className="relative">
          <textarea
            value={description}
            maxLength={1000}
            rows={5}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Tell guests what makes your place special — the views, the vibe, nearby attractions..."
            className={cn(
              'w-full border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 transition-all resize-none',
              errors.description ? 'border-red-400 focus:ring-red-200' : 'border-border focus:ring-primary/20 focus:border-primary'
            )}
          />
          <span className="absolute right-3 bottom-3 text-xs text-muted tabular-nums">
            {description.length}/1000
          </span>
        </div>
        {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
        {description.length > 0 && description.length < 50 && (
          <p className="text-xs text-amber-500 mt-1">{50 - description.length} more characters needed</p>
        )}
      </div>

      {/* Category picker */}
      <div>
        <label className="block text-sm font-semibold text-dark mb-3">Property type</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ALL_CATEGORIES.map((cat) => {
            const { emoji, desc } = CATEGORY_META[cat];
            const selected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChange({ category: cat })}
                className={cn(
                  'flex flex-col items-center gap-2 py-4 px-2 rounded-xl border-2 transition-all duration-150 cursor-pointer',
                  selected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-dark/40 hover:bg-surface'
                )}
              >
                <span className="text-2xl leading-none">{emoji}</span>
                <span className={cn('text-xs font-semibold', selected ? 'text-primary' : 'text-dark')}>
                  {cat}
                </span>
                <span className="text-[10px] text-muted">{desc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
