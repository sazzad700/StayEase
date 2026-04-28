'use client';
import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import Button from './Button';
import { cn } from '@/lib/utils';

interface ModalProps {
  open:            boolean;
  onClose:         () => void;
  title:           string;
  description?:    string;
  confirmLabel?:   string;
  confirmVariant?: 'primary' | 'danger';
  cancelLabel?:    string;
  onConfirm?:      () => void;
  loading?:        boolean;
  children?:       React.ReactNode;
  size?:           'sm' | 'md' | 'lg';
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  confirmLabel   = 'Confirm',
  confirmVariant = 'primary',
  cancelLabel    = 'Cancel',
  onConfirm,
  loading        = false,
  children,
  size           = 'md',
}: ModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  const maxWidthClass = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg' }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          'relative bg-white rounded-2xl shadow-widget w-full p-6',
          'animate-in fade-in zoom-in-95 duration-200',
          maxWidthClass
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2 id="modal-title" className="text-lg font-semibold text-dark pr-4">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-muted hover:text-dark transition-colors shrink-0 -mt-0.5"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        {description && (
          <p className="text-sm text-muted mb-6 leading-relaxed">{description}</p>
        )}
        {children && <div className="mb-6">{children}</div>}

        {/* Footer */}
        {onConfirm && (
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" size="md" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button
              variant={confirmVariant}
              size="md"
              onClick={onConfirm}
              loading={loading}
            >
              {confirmLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
