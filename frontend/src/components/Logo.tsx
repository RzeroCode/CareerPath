export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#1E3A5F" />
      <path d="M8 23c4 0 4-7 8-7s4-7 8-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="8" cy="23" r="2.5" fill="#34D399" />
      <circle cx="24" cy="9" r="2.5" fill="#fff" />
    </svg>
  )
}
