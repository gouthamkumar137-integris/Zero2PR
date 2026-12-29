import Container from './Container';

export default function PageHeader({ eyebrow, title, description, aside, children }) {
  return (
    <section className="border-b border-line bg-paper">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-3 text-balance font-display text-4xl leading-[1.04] tracking-[-0.01em] text-ink sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
                {description}
              </p>
            )}
            {children}
          </div>
          {aside && <div className="w-full lg:w-auto">{aside}</div>}
        </div>
      </Container>
    </section>
  );
}
