import Link from 'next/link';
import { Home, Globe, Share2, MessageSquare, Heart } from 'lucide-react';

// ─── Category quick links ─────────────────────────────────────────────────────

const CATEGORIES = [
  { label: 'Beach',       emoji: '🏖️' },
  { label: 'Mountain',    emoji: '⛰️' },
  { label: 'City',        emoji: '🏙️' },
  { label: 'Countryside', emoji: '🌾' },
  { label: 'Cabin',       emoji: '🏕️' },
  { label: 'Lake',        emoji: '🏞️' },
  { label: 'Desert',      emoji: '🏜️' },
];

// ─── Footer columns ───────────────────────────────────────────────────────────

const FOOTER_COLUMNS = [
  {
    heading: 'Support',
    links: [
      { label: 'Help Centre',       href: '#' },
      { label: 'Cancellation',      href: '#' },
      { label: 'Safety Information', href: '#' },
      { label: 'Accessibility',     href: '#' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'Newsroom',          href: '#' },
      { label: 'Generosity',        href: '#' },
      { label: 'New Features',      href: '#' },
      { label: 'Forum',             href: '#' },
    ],
  },
  {
    heading: 'Hosting',
    links: [
      { label: 'List your home',    href: '/host/add-listing' },
      { label: 'AirCover',          href: '#' },
      { label: 'Explore hosting',   href: '/host/dashboard' },
      { label: 'Responsible hosting', href: '#' },
    ],
  },
  {
    heading: 'StayEase',
    links: [
      { label: 'Careers',           href: '#' },
      { label: 'Press',             href: '#' },
      { label: 'Investors',         href: '#' },
      { label: 'About us',          href: '#' },
    ],
  },
];

const BOTTOM_LINKS = [
  { label: 'Privacy',  href: '#' },
  { label: 'Terms',    href: '#' },
  { label: 'Sitemap',  href: '#' },
  { label: 'Company',  href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">

        {/* ── Category quick links ──────────────────────────────────────────── */}
        <div className="py-6 border-b border-border">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">
            Browse by type
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(({ label, emoji }) => (
              <Link
                key={label}
                href={`/listings?category=${label}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-sm text-dark hover:border-dark hover:bg-surface transition-colors"
              >
                <span>{emoji}</span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── 4-column info grid ────────────────────────────────────────────── */}
        <div className="py-8 grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-border">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-sm font-semibold text-dark mb-3">{col.heading}</h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted hover:text-dark hover:underline transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ────────────────────────────────────────────────────── */}
        <div className="py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left: copyright + logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-1.5 text-primary font-bold text-sm">
              <Home size={16} /> StayEase
            </Link>
            <span className="text-muted text-sm">© 2026 StayEase, Inc.</span>
          </div>

          {/* Centre: legal links */}
          <div className="flex items-center gap-1 flex-wrap justify-center">
            {BOTTOM_LINKS.map((link, i) => (
              <span key={link.label} className="flex items-center">
                {i > 0 && <span className="mx-1.5 text-muted text-xs">·</span>}
                <Link
                  href={link.href}
                  className="text-sm text-muted hover:text-dark hover:underline transition-colors"
                >
                  {link.label}
                </Link>
              </span>
            ))}
          </div>

          {/* Right: language + socials */}
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 text-sm text-dark hover:text-primary transition-colors">
              <Globe size={14} /> English
            </button>
            <div className="flex items-center gap-2">
              <SocialIcon href="#" label="Share">
                <Share2 size={14} />
              </SocialIcon>
              <SocialIcon href="#" label="Community">
                <MessageSquare size={14} />
              </SocialIcon>
              <SocialIcon href="#" label="Favourites">
                <Heart size={14} />
              </SocialIcon>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="p-1.5 rounded-full border border-border text-muted hover:text-dark hover:border-dark transition-colors"
    >
      {children}
    </a>
  );
}
