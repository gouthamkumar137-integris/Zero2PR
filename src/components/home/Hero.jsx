import { ArrowRight, Check, GitMerge, GitPullRequest } from 'lucide-react';
import Container from '../ui/Container';
import Badge from '../ui/Badge';
import { ButtonLink } from '../ui/Button';
import { getMissionById } from '../../data/missions';
import { formatMissionNumber, getDifficultyLabel } from '../../lib/missionUi';

const PREVIEW_ROWS = ['Fork the repository', 'Create your profile', 'Open a pull request', 'Get merged and go live'];

const HIGHLIGHTS = ['No account required', 'No simulations', 'Progress saved in your browser'];

export default function Hero() {
  const mission = getMissionById('add-profile');

  return (
    <section className="border-b border-line bg-paper">
      <Container className="grid gap-14 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:py-24">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Open source, learned by doing
          </p>

          <h1 className="mt-6 text-balance font-display text-5xl leading-[0.98] tracking-[-0.015em] text-ink sm:text-6xl lg:text-[4.35rem]">
            Learn open source by making a{' '}
            <span className="italic text-accent">real</span> contribution.
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
            ContribQuest turns your first steps into practical missions. Follow clear
            instructions, open a real pull request, and watch your work go live on this
            website.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/missions/add-profile" size="lg">
              Start Your Journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/missions" variant="secondary" size="lg">
              Explore Missions
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-ink-soft">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-moss" strokeWidth={2.5} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-md animate-rise animate-rise-delay-1 lg:mt-0 lg:max-w-none">
          <div
            className="absolute -inset-3 rounded-3xl border border-line bg-paper-deep/70 sm:-inset-4"
            aria-hidden="true"
          />

          <div className="relative rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="ink">{formatMissionNumber(mission.number)}</Badge>
              <Badge variant="surface">{getDifficultyLabel(mission.difficulty)}</Badge>
            </div>

            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Your first mission
                </p>
                <h2 className="mt-1.5 font-display text-3xl leading-tight text-ink">
                  {mission.title}
                </h2>
              </div>
              <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-accent sm:flex">
                <GitPullRequest className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{mission.objective}</p>

            <ol className="mt-6 space-y-3 border-t border-line pt-5">
              {PREVIEW_ROWS.map((row, index) => (
                <li key={row} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-[11px] font-semibold text-ink-soft">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-ink">{row}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper px-4 py-3">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <GitMerge className="h-4 w-4 text-accent" aria-hidden="true" />
                Merge to master
              </span>
              <span className="text-xs text-ink-faint">Your profile goes live</span>
            </div>

            <p className="mt-4 text-xs text-ink-faint">
              Inside Mission 01: {mission.steps.length} guided steps · {mission.estimatedTime}
            </p>
          </div>

          <div className="absolute right-4 top-full mt-3 flex animate-gentle-float items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 shadow-card sm:left-6 sm:right-auto">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-moss-soft text-moss">
              <GitMerge className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-semibold text-ink">Profile live</span>
              <span className="block font-mono text-[11px] text-ink-faint">
                /contributors/you
              </span>
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
