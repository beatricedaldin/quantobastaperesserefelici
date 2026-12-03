const DISEGNI: Record<string, React.ReactNode> = {
  tazza: (
    <>
      <path d="M14 22h30v18a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z" />
      <path d="M44 27h4a6 6 0 0 1 0 12h-4" />
      <path d="M24 33c2-3 6-3 8 0M23 40c3 3 9 3 12 0" />
      <path d="M24 10c-2 3 2 5 0 8M32 10c-2 3 2 5 0 8" />
    </>
  ),
  tazzina: (
    <>
      <path d="M18 28h24v8a12 12 0 0 1-24 0z" />
      <path d="M42 31h3a4 4 0 0 1 0 8h-4" />
      <path d="M10 50c6 4 38 4 44 0" />
      <path d="M26 34l2 3 3-3 3 3" />
      <path d="M27 16c-2 3 2 5 0 8M33 16c-2 3 2 5 0 8" />
    </>
  ),
  ritrattino: (
    <>
      <rect x="12" y="10" width="40" height="46" rx="3" />
      <rect x="18" y="16" width="28" height="34" rx="14" />
      <circle cx="32" cy="29" r="5" />
      <path d="M23 46c2-6 16-6 18 0" />
    </>
  ),
  fuoriporta: (
    <>
      <path d="M32 8v8" />
      <circle cx="32" cy="8" r="2" />
      <path d="M14 18h36v26H14z" />
      <path d="M20 26h24M20 32h16M20 38h20" />
      <path d="M22 44c0 6 4 10 10 10s10-4 10-10" />
    </>
  ),
  'pallina-natale': (
    <>
      <path d="M28 10h8v6h-8z" />
      <path d="M32 6v4" />
      <circle cx="32" cy="36" r="20" />
      <path d="M13 32c12 5 26 5 38 0M14 42c11 4 25 4 36 0" />
      <path d="M30 26l2-3 2 3M26 37h0M38 37h0" />
    </>
  ),
  piatto: (
    <>
      <circle cx="32" cy="32" r="24" />
      <circle cx="32" cy="32" r="15" />
      <path d="M32 24c3 3 3 5 0 8-3-3-3-5 0-8zM32 40c-3-3-3-5 0-8 3 3 3 5 0 8zM24 32c3-3 5-3 8 0-3 3-5 3-8 0zM40 32c-3 3-5 3-8 0 3-3 5-3 8 0z" />
    </>
  ),
};

const PENNELLO = (
  <>
    <path d="M48 12L28 32" />
    <path d="M28 32c-6-2-12 2-12 8 0 3-2 6-6 8 8 3 18 0 20-6 1-3 1-6-2-10z" />
  </>
);

/** Disegno a linea per lo slug della creazione; per gli slug nuovi usa un pennello generico. */
export function DisegnoCreazione({ slug, className = 'h-10 w-10' }: { slug: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {DISEGNI[slug] ?? PENNELLO}
    </svg>
  );
}

export const TINTE = [
  'bg-rosa-chiaro',
  'bg-giallo-chiaro',
  'bg-menta-chiaro',
  'bg-viola-chiaro',
  'bg-pesca',
  'bg-cielo-chiaro',
] as const;

export const tinta = (i: number) => TINTE[i % TINTE.length];
