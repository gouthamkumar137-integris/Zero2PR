export default function ProgressBar({ value = 0, label = 'Progress', size = 'md', className = '' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={`w-full overflow-hidden rounded-full bg-paper-deep ${
        size === 'sm' ? 'h-1.5' : 'h-2'
      } ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${
          clamped === 100 ? 'bg-moss' : 'bg-accent'
        }`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
