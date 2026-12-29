const VARIANTS = {
  neutral: 'border-line bg-paper text-ink-soft',
  surface: 'border-line bg-surface text-ink-soft',
  accent: 'border-accent/20 bg-accent-soft text-accent-dark',
  moss: 'border-moss/20 bg-moss-soft text-moss',
  ink: 'border-ink bg-ink text-paper',
  outline: 'border-line-strong text-ink-soft',
};

export default function Badge({ variant = 'neutral', className = '', children, ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${VARIANTS[variant] ?? VARIANTS.neutral} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
