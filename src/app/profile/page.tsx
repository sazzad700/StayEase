'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Info, Trash2, UserCircle2 } from 'lucide-react';
import { getCurrentUser, saveCurrentUser, clearCurrentUser, deleteUserBookings } from '@/lib/storage';
import { getInitials, cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface FormState {
  name:   string;
  email:  string;
  avatar: string;
  role:   UserRole;
}

const ROLE_OPTIONS: { value: UserRole; emoji: string; label: string; sub: string }[] = [
  { value: 'guest', emoji: '👤', label: 'Book stays',           sub: 'Guest'          },
  { value: 'host',  emoji: '🏠', label: 'List my property',     sub: 'Host'           },
  { value: 'both',  emoji: '🔄', label: 'Book & list',          sub: 'Guest & Host'   },
];

const ROLE_BADGE_CLASS: Record<UserRole, string> = {
  guest: 'bg-blue-100 text-blue-700',
  host:  'bg-green-100 text-green-700',
  both:  'bg-purple-100 text-purple-700',
};

function FormField({
  label, error, hint, note, children,
}: {
  label: string; error?: string; hint?: string; note?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-dark mb-1.5">{label}</label>
      {children}
      {hint  && !error && <p className="text-xs text-muted mt-1.5">{hint}</p>}
      {note  && !error && (
        <p className="flex items-center gap-1 text-xs text-muted mt-1.5">
          <Info size={11} /> {note}
        </p>
      )}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const toast  = useToast();

  const [form,              setForm]              = useState<FormState>({ name: '', email: '', avatar: '', role: 'guest' });
  const [isExisting,        setIsExisting]        = useState(false);
  const [loading,           setLoading]           = useState(true);
  const [saving,            setSaving]            = useState(false);
  const [errors,            setErrors]            = useState<Partial<Record<keyof FormState, string>>>({});
  const [avatarPreviewError,setAvatarPreviewError]= useState(false);
  const [clearModal,        setClearModal]        = useState(false);
  const [clearing,          setClearing]          = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setForm({ name: user.name, email: user.email, avatar: user.avatar ?? '', role: user.role });
      setIsExisting(true);
    }
    setLoading(false);
  }, []);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => { const n = { ...prev }; delete n[key]; return n; });
    if (key === 'avatar') setAvatarPreviewError(false);
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      errs.name = 'Name must be at least 2 characters.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Please enter a valid email address.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    const saved = saveCurrentUser({
      name:   form.name.trim(),
      email:  form.email.trim(),
      avatar: form.avatar.trim() || `https://i.pravatar.cc/150?u=${encodeURIComponent(form.email)}`,
      role:   form.role,
    });
    setSaving(false);

    if (isExisting) {
      toast.success('Profile updated!');
      setIsExisting(true);
    } else {
      toast.success('Profile created! Welcome to StayEase 🎉');
      if (saved.role === 'host' || saved.role === 'both') {
        router.push('/host/dashboard');
      } else {
        router.push('/');
      }
    }
  };

  const handleClearData = async () => {
    const user = getCurrentUser();
    setClearing(true);
    await new Promise((r) => setTimeout(r, 500));
    if (user) deleteUserBookings(user.id);
    clearCurrentUser();
    setClearing(false);
    setClearModal(false);
    toast.info('Your data has been cleared.');
    router.push('/');
  };

  // Avatar display
  const showImg = form.avatar.trim() !== '' && !avatarPreviewError;
  const initials = getInitials(form.name || 'You');

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 md:px-6 pt-28 pb-16 animate-pulse">
        <div className="grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 h-80 bg-gray-200 rounded-2xl" />
          <div className="lg:col-span-3 space-y-5">
            <div className="h-8 w-48 bg-gray-200 rounded" />
            {[1,2,3].map((i) => <div key={i} className="h-12 bg-gray-200 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 pt-24 pb-16">
      <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">

        {/* ── LEFT PANEL — Avatar preview ──────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="bg-surface border border-border rounded-2xl p-8 flex flex-col items-center text-center gap-4 sticky top-[104px]">

            {/* Avatar */}
            <div className="relative">
              {showImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.avatar}
                  alt={form.name || 'Avatar'}
                  className="w-28 h-28 rounded-full object-cover ring-4 ring-white shadow-card"
                  onError={() => setAvatarPreviewError(true)}
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-primary flex items-center justify-center ring-4 ring-white shadow-card">
                  {form.name ? (
                    <span className="text-3xl font-bold text-white">{initials}</span>
                  ) : (
                    <UserCircle2 size={48} className="text-white/70" />
                  )}
                </div>
              )}
              {/* Online dot */}
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-green-400 border-2 border-white" />
            </div>

            {/* Name + email */}
            <div>
              <h3 className="text-lg font-semibold text-dark">
                {form.name || 'Your Name'}
              </h3>
              {form.email && (
                <p className="text-sm text-muted mt-0.5">{form.email}</p>
              )}
            </div>

            {/* Role badge */}
            <span className={cn(
              'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
              ROLE_BADGE_CLASS[form.role]
            )}>
              {form.role === 'guest' ? 'Guest'
                : form.role === 'host' ? 'Host'
                : 'Guest & Host'}
            </span>

            <p className="text-xs text-muted mt-2 leading-relaxed">
              This is how you appear across StayEase to hosts and guests.
            </p>
          </div>
        </div>

        {/* ── RIGHT PANEL — Form ────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Page header */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-dark">
              {isExisting ? 'Edit Profile' : 'Create Your Profile'}
            </h1>
            <p className="text-muted text-sm mt-1">
              {isExisting
                ? 'Update your personal information and preferences.'
                : 'Set up your profile to start booking or hosting on StayEase.'}
            </p>
          </div>

          {/* Form card */}
          <div className="bg-white border border-border rounded-2xl p-6 space-y-5 shadow-card">

            {/* Name */}
            <FormField label="Full Name" error={errors.name}>
              <input
                type="text"
                value={form.name}
                maxLength={50}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Karim Hossain"
                className={cn(
                  'w-full border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 transition-all',
                  errors.name ? 'border-red-400 focus:ring-red-200' : 'border-border focus:ring-primary/20 focus:border-primary'
                )}
              />
            </FormField>

            {/* Email */}
            <FormField
              label="Email Address"
              error={errors.email}
              note="Used for display only — no emails are sent."
            >
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="e.g. karim@example.com"
                className={cn(
                  'w-full border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 transition-all',
                  errors.email ? 'border-red-400 focus:ring-red-200' : 'border-border focus:ring-primary/20 focus:border-primary'
                )}
              />
            </FormField>

            {/* Avatar URL */}
            <FormField
              label="Profile Photo URL"
              hint="Paste any image URL. Try https://i.pravatar.cc/150?img=1 (change 1–70)"
            >
              <input
                type="url"
                value={form.avatar}
                onChange={(e) => updateField('avatar', e.target.value)}
                placeholder="https://i.pravatar.cc/150?img=5"
                className="w-full border border-border rounded-xl px-4 py-3 text-sm text-dark placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              {form.avatar && avatarPreviewError && (
                <p className="text-xs text-amber-600 mt-1">
                  Could not load image — initials will be used instead.
                </p>
              )}
            </FormField>

            {/* Role */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-3">
                I want to…
              </label>
              <div className="grid grid-cols-3 gap-3">
                {ROLE_OPTIONS.map(({ value, emoji, label, sub }) => {
                  const selected = form.role === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => updateField('role', value)}
                      className={cn(
                        'flex flex-col items-center gap-2 py-4 px-2 rounded-xl border-2 text-center transition-all duration-150',
                        selected
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border hover:border-dark/40 hover:bg-surface'
                      )}
                    >
                      <span className="text-2xl leading-none">{emoji}</span>
                      <span className={cn('text-xs font-semibold leading-tight', selected ? 'text-primary' : 'text-dark')}>
                        {label}
                      </span>
                      <span className="text-[10px] text-muted">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Save button */}
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleSave}
            loading={saving}
          >
            {isExisting ? 'Save Changes' : 'Create Profile'}
          </Button>

          {/* Danger zone (edit mode only) */}
          {isExisting && (
            <div className="mt-8 pt-8 border-t border-border">
              <h3 className="text-sm font-semibold text-dark mb-1 flex items-center gap-2">
                <span className="text-red-500">⚠</span> Danger Zone
              </h3>
              <p className="text-xs text-muted mb-4">
                Removes your profile, all bookings, and preferences from this device. This cannot be undone.
              </p>
              <button
                onClick={() => setClearModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 border border-red-200 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 hover:border-red-400 transition-all"
              >
                <Trash2 size={14} /> Clear All My Data
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clear data confirmation modal */}
      <Modal
        open={clearModal}
        onClose={() => setClearModal(false)}
        title="Clear all data?"
        description="This will permanently delete your profile and all booking history from this browser. Properties and reviews will remain. This action cannot be undone."
        confirmLabel="Yes, Clear Everything"
        confirmVariant="danger"
        cancelLabel="Keep My Data"
        onConfirm={handleClearData}
        loading={clearing}
        size="sm"
      />
    </div>
  );
}
