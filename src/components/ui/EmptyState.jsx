export default function EmptyState({
  icon: Icon,
  title,
  titleAs: Title = 'h2',
  description,
  action,
  secondaryAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-12 text-center sm:px-10 sm:py-14 ${className}`}
    >
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-paper text-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <Title className="mt-5 text-balance font-display text-2xl leading-tight text-ink sm:text-3xl">
        {title}
      </Title>
      {description && (
        <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-ink-soft sm:text-base">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
