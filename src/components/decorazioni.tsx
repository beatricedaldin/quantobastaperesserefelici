export function Pennellata({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden className={className}>
      <path d="M3 11C58 5 121 3 178 5c42 1 82 3 119 1-36 4-76 4-118 4-58 0-116 2-174 5z" fill="currentColor" />
    </svg>
  );
}

export function PiattoDipinto({ className = '' }: { className?: string }) {
  const giro = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);
  return (
    <svg viewBox="0 0 400 400" aria-hidden className={className}>
      <circle cx="200" cy="200" r="188" fill="var(--color-carta)" />
      <circle cx="200" cy="200" r="176" fill="none" stroke="var(--color-viola)" strokeWidth="3" />
      {giro(24).map((a) => (
        <g key={a} transform={`rotate(${a} 200 200)`}>
          <path d="M200 36c9 8 9 20 0 29-9-9-9-21 0-29z" fill="var(--color-rosa)" />
          <circle cx="222" cy="52" r="3.5" fill="var(--color-bosco)" />
        </g>
      ))}
      <circle cx="200" cy="200" r="122" fill="none" stroke="var(--color-viola)" strokeWidth="1.5" strokeDasharray="2 7" />
      {giro(8).map((a) => (
        <ellipse key={a} cx="200" cy="150" rx="17" ry="40" fill="var(--color-giallo)" transform={`rotate(${a} 200 200)`} />
      ))}
      <circle cx="200" cy="200" r="30" fill="var(--color-arancio)" />
      {giro(8).map((a) => (
        <circle key={a} cx="200" cy="105" r="6" fill="var(--color-bosco)" transform={`rotate(${a + 22.5} 200 200)`} />
      ))}
    </svg>
  );
}
