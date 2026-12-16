import { useState } from 'react';

export default function InstitutionalLogo({ className = 'h-16 w-16', title = 'Escudo institucional del CNA' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`grid place-items-center rounded-full bg-navy font-display text-sm font-bold text-gold ring-2 ring-gold/70 ${className}`}
        role="img"
        aria-label={title}
      >
        CNA
      </div>
    );
  }

  return (
    <img
      src="/images/logo-cna.svg"
      alt={title}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
