import { ArrowRight, GitPullRequest } from 'lucide-react';
import Container from '../ui/Container';
import { ButtonLink } from '../ui/Button';

export default function ClosingCta() {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-2xl bg-ink px-6 py-10 text-paper sm:px-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                Your first pull request
              </p>
              <h2 className="mt-4 text-balance font-display text-4xl leading-[1.05] text-paper sm:text-5xl">
                Your first pull request is closer than you think.
              </h2>
              <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-paper/75 sm:text-base">
                Pick a mission, follow the steps, and put something real in front of a
                maintainer. Your profile — or your first feature — could be live today.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ButtonLink to="/missions/add-profile" size="lg">
                Start Your Journey
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/missions" size="lg" variant="on-dark">
                Explore Missions
              </ButtonLink>
            </div>
          </div>

          <div
            className="pointer-events-none absolute -right-12 -top-12 hidden h-52 w-52 items-center justify-center rounded-full border border-paper/10 lg:flex"
            aria-hidden="true"
          >
            <GitPullRequest className="h-16 w-16 text-paper/10" strokeWidth={1.5} />
          </div>
        </div>
      </Container>
    </section>
  );
}
