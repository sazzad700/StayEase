'use client';
import { useState } from 'react';
import { Plus, X, ImageOff, Eye } from 'lucide-react';

interface StepProps {
  data:     Record<string, unknown>;
  onChange: (u: Record<string, unknown>) => void;
  errors:   Record<string, string>;
}

const MAX_IMAGES = 5;
const PLACEHOLDER = 'https://picsum.photos/seed/property/800/600';

function ImageRow({
  url, index, total, onChange, onRemove,
}: {
  url: string; index: number; total: number;
  onChange: (url: string) => void;
  onRemove: () => void;
}) {
  const [preview, setPreview] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-muted w-14 shrink-0">Image {index + 1}</span>
        <input
          type="url"
          value={url}
          onChange={(e) => { onChange(e.target.value); setImgError(false); setPreview(false); }}
          placeholder={`${PLACEHOLDER.replace('property', `img${index + 1}`)}`}
          className="flex-1 border border-border rounded-xl px-3 py-2.5 text-sm text-dark placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-w-0"
        />
        {url && (
          <button
            type="button"
            onClick={() => setPreview((v) => !v)}
            className="shrink-0 p-2 rounded-xl border border-border hover:bg-surface transition-colors text-muted hover:text-dark"
            title="Toggle preview"
          >
            <Eye size={14} />
          </button>
        )}
        {total > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 p-2 rounded-xl border border-red-200 hover:bg-red-50 transition-colors text-red-400 hover:text-red-600"
            title="Remove image"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Inline preview */}
      {preview && url && (
        <div className="ml-14 relative">
          {imgError ? (
            <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              <ImageOff size={14} /> Invalid URL — image could not load
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt="Preview"
              className="w-full max-w-sm h-36 object-cover rounded-xl border border-border"
              onError={() => setImgError(true)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function Step5Images({ data, onChange, errors }: StepProps) {
  const images = (data.images as string[]).length > 0 ? (data.images as string[]) : [''];

  const updateImage = (idx: number, val: string) => {
    const next = [...images];
    next[idx] = val;
    onChange({ images: next });
  };

  const addImage = () => {
    if (images.length < MAX_IMAGES) onChange({ images: [...images, ''] });
  };

  const removeImage = (idx: number) => {
    const next = images.filter((_, i) => i !== idx);
    onChange({ images: next.length ? next : [''] });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Paste image URLs from the web. At least 1 required. Up to {MAX_IMAGES} photos.
      </p>

      <div className="space-y-4">
        {images.map((url, i) => (
          <ImageRow
            key={i}
            url={url}
            index={i}
            total={images.length}
            onChange={(v) => updateImage(i, v)}
            onRemove={() => removeImage(i)}
          />
        ))}
      </div>

      {images.length < MAX_IMAGES && (
        <button
          type="button"
          onClick={addImage}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
        >
          <Plus size={15} /> Add another image URL
        </button>
      )}

      {errors.images && (
        <p className="text-xs text-red-500">{errors.images}</p>
      )}

      {/* Tip box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-700">
        <strong>Tip:</strong> Use public image URLs. Try{' '}
        <span className="font-mono">https://picsum.photos/seed/beach/800/600</span> for demo images.
      </div>
    </div>
  );
}
