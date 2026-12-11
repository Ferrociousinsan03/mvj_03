/** Ghost Paper mark: a sheet of paper whose lower edge becomes a ghost's wavy hem. */
export function GhostMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="ghost-mark">
      <defs>
        <linearGradient id="gp-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--logo-a)" />
          <stop offset="1" stopColor="var(--logo-b)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#gp-grad)" />
      <path
        d="M18 50V22a14 14 0 0 1 14-14h6l8 8v34l-4.7-3.5L36.6 50 32 46.5 27.4 50l-4.7-3.5Z"
        fill="var(--logo-ink)"
      />
      <path d="M38 8v8h8" fill="none" stroke="var(--logo-b)" strokeWidth="2.5" strokeLinejoin="round" opacity=".55" />
      <circle cx="27" cy="26" r="2.6" fill="var(--logo-a)" />
      <circle cx="37" cy="26" r="2.6" fill="var(--logo-a)" />
      <path d="M25 34h14M25 39h9" stroke="var(--logo-b)" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
export function BrandWordmark({ tagline = true }: { tagline?: boolean }) {
  return (
    <span className="brand-text">
      Ghost<span>Paper</span>
      {tagline && <small>EXAM INTEGRITY · SECURED</small>}
    </span>
  );
}
