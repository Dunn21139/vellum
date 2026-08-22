export function VellumMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="currentColor" />
      <path
        d="M8 8h11.2c2.4 0 4.2 1.8 4.2 4.1v11.2c0 .9-.8 1.5-1.6 1.2-1.3-.6-2.7-.9-4.1-.9H8V8Z"
        fill="var(--color-bg)"
      />
      <path
        d="M11 13h8.5M11 17h6.5"
        stroke="var(--color-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
