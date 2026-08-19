/** Marca de CAFETEANDO: grano de café estilizado + logotipo. */

export function GranoDeCafe({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <ellipse
        cx="12"
        cy="12"
        rx="7"
        ry="10"
        transform="rotate(-32 12 12)"
        fill="currentColor"
      />
      <path
        d="M7.2 5.6c2.6 2.4 3.4 8.6 1.2 12.9"
        stroke="var(--color-crema)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function Logotipo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <GranoDeCafe className="size-[0.8em] translate-y-[0.06em] text-cobre" />
      <span className="titular tracking-[0.01em]">
        Cafe<span className="text-cobre">teando</span>
      </span>
    </span>
  );
}
