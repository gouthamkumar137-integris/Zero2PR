export function BrandMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1d1c19" />
      <g
        transform="translate(4 4)"
        stroke="#fffdf9"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="18" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M13 6h3a2 2 0 0 1 2 2v7" />
        <path d="M6 9v6" />
      </g>
      <circle cx="25" cy="25" r="4.5" fill="#b84324" stroke="#1d1c19" strokeWidth="2" />
    </svg>
  );
}

export default function Logo({ inverted = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark />
      <span
        className={`text-[17px] font-semibold leading-none tracking-tight ${
          inverted ? 'text-paper' : 'text-ink'
        }`}
      >
        ContribQuest
      </span>
    </span>
  );
}
