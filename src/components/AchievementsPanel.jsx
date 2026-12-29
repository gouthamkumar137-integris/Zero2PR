import { useId } from 'react';
import {
  Award,
  ArrowUpRight,
  ListChecks,
  Lock,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import Badge from './ui/Badge';
import { MISSIONS } from '../data/missions';
import { getAchievements } from '../lib/achievements';
import { useProgress } from '../lib/progress';
import { useTrackedPrs } from '../lib/prTracking';

const LEARNING_ICONS = {
  'first-step': ListChecks,
  'mission-finisher': Award,
  'roadmap-complete': Trophy,
};

function formatDate(value, withTime = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString(
    undefined,
    withTime
      ? { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { month: 'short', day: 'numeric', year: 'numeric' },
  );
}

export default function AchievementsPanel({ className = '' }) {
  const headingId = useId();
  const progress = useProgress();
  const trackedPrs = useTrackedPrs();
  const achievements = getAchievements(progress, trackedPrs, MISSIONS);

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
            Achievements
          </p>
          <h2 id={headingId} className="mt-1 font-display text-2xl leading-tight text-ink">
            Learning badges and verified merges.
          </h2>
        </div>
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper text-accent sm:flex">
          <Award className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-soft">
        Learning badges come from steps checked in this browser. Verified badges require a
        merged pull request in this repository confirmed through GitHub&apos;s public API.
      </p>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
            Local learning
          </h3>
          <Badge variant="neutral">
            {achievements.learningEarned} of {achievements.learning.length} earned
          </Badge>
        </div>

        <ul className="mt-3 space-y-2.5">
          {achievements.learning.map((badge) => {
            const Icon = LEARNING_ICONS[badge.id] ?? Award;
            return (
              <li
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                  badge.earned
                    ? 'border-accent/20 bg-accent-soft'
                    : 'border-line bg-paper/70'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    badge.earned
                      ? 'border-accent/20 bg-surface text-accent-dark'
                      : 'border-line bg-surface text-ink-faint'
                  }`}
                >
                  {badge.earned ? (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm font-medium ${badge.earned ? 'text-ink' : 'text-ink-soft'}`}>
                      {badge.title}
                    </p>
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-faint">
                      {badge.earned ? 'Earned locally' : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    {badge.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 border-t border-line pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
            Verified on GitHub
          </h3>
          <Badge variant={achievements.verifiedCount > 0 ? 'moss' : 'neutral'}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {achievements.verifiedCount} verified
          </Badge>
        </div>

        {achievements.verified.length > 0 ? (
          <ul className="mt-3 space-y-2.5">
            {achievements.verified.map((badge) => {
              const verifiedDate = formatDate(badge.evidence.verifiedAt, true);
              const mergedDate = formatDate(badge.evidence.mergedAt);
              return (
                <li
                  key={badge.id}
                  className="rounded-xl border border-moss/30 bg-moss-soft p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-moss/20 bg-surface text-moss">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ink">{badge.title}</p>
                        <Badge variant="moss">Verified</Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {badge.description}
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        {mergedDate ? `Merged ${mergedDate} · ` : ''}
                        Verified {verifiedDate}
                      </p>
                      <a
                        href={badge.evidence.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
                      >
                        View merged PR
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-paper p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-ink">
              <Lock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              No verified contributions yet.
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Check a merged pull request in the tracker to earn a verified badge. Local
              checkmarks never award one.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
