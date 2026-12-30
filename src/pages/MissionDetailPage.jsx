import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  ListChecks,
  RotateCcw,
  Target,
} from 'lucide-react';
import Container from '../components/ui/Container';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { ButtonLink } from '../components/ui/Button';
import GithubIcon from '../components/ui/GithubIcon';
import MissionStep from '../components/MissionStep';
import NotFoundPage from './NotFoundPage';
import { MISSIONS, getMissionById } from '../data/missions';
import {
  getMissionProgress,
  resetMissionProgress,
  toggleStep,
  useProgress,
} from '../lib/progress';
import {
  formatMissionNumber,
  getDifficultyLabel,
  getStatusMeta,
} from '../lib/missionUi';
import { repoUrl } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function MissionDetailPage() {
  const { missionId } = useParams();
  const mission = getMissionById(missionId);
  const progress = useProgress();

  useDocumentTitle(mission ? mission.title : 'Page not found');

  if (!mission) {
    return <NotFoundPage />;
  }

  const info = getMissionProgress(progress, mission);
  const status = getStatusMeta(info.status);
  const completedIds = new Set(progress[mission.id] ?? []);
  const nextMission = MISSIONS.find((item) => item.number === mission.number + 1) ?? null;

  function handleReset() {
    const confirmed = window.confirm(
      `Reset all step progress for "${mission.title}"? This only clears your local checklist.`,
    );
    if (confirmed) {
      resetMissionProgress(mission.id);
    }
  }

  return (
    <>
      <section className="border-b border-line bg-paper">
        <Container className="py-10 sm:py-14">
          <Link
            to="/missions"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-ink-soft transition-colors duration-200 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All missions
          </Link>

          <div className="mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ink">{formatMissionNumber(mission.number)}</Badge>
              <Badge variant="surface">{getDifficultyLabel(mission.difficulty)}</Badge>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>

            <h1 className="mt-4 text-balance font-display text-4xl leading-[1.04] tracking-[-0.01em] text-ink sm:text-5xl">
              {mission.title}
            </h1>
            <p className="mt-4 text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
              {mission.description}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              {mission.estimatedTime}
            </span>
            <span className="inline-flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              {mission.steps.length} steps
            </span>
            <span className="inline-flex items-center gap-2">
              <Layers className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              {getDifficultyLabel(mission.difficulty)}
            </span>
          </div>
        </Container>
      </section>

      <section className="bg-paper py-10 sm:py-14">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
            <div className="min-w-0">
              {info.isComplete && (
                <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-moss/30 bg-moss-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div className="flex gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-moss"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium text-ink">All learning steps checked off</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        This checklist is local progress saved in your browser. Your
                        contribution is verified once your pull request is merged on GitHub.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <ButtonLink to="/missions#verify-pr" variant="secondary" size="sm">
                      Check PR status
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                    <ButtonLink href={repoUrl('/pulls')} variant="secondary" size="sm">
                      View pull requests
                    </ButtonLink>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-start sm:p-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    Mission objective
                  </p>
                  <p className="mt-1.5 text-pretty text-base font-medium leading-relaxed text-ink">
                    {mission.objective}
                  </p>
                </div>
              </div>

              <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-display text-3xl leading-tight text-ink">Your steps</h2>
                <span className="text-sm text-ink-soft">
                  {info.completedCount} of {info.totalSteps} done
                </span>
              </div>

              <ol className="space-y-4">
                {mission.steps.map((step, index) => (
                  <MissionStep
                    key={step.id}
                    step={step}
                    index={index}
                    completed={completedIds.has(step.id)}
                    onToggle={() => toggleStep(mission.id, step.id)}
                  />
                ))}
              </ol>

              {nextMission ? (
                <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                      Next mission
                    </p>
                    <p className="mt-1.5 font-display text-2xl leading-tight text-ink">
                      {formatMissionNumber(nextMission.number)} · {nextMission.title}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">{nextMission.estimatedTime}</p>
                  </div>
                  <ButtonLink
                    to={`/missions/${nextMission.id}`}
                    variant="secondary"
                    className="shrink-0 self-start sm:self-auto"
                  >
                    Preview next mission
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              ) : (
                <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                      You have reached the end of the roadmap
                    </p>
                    <p className="mt-1.5 font-display text-2xl leading-tight text-ink">
                      Keep contributing to projects you care about.
                    </p>
                  </div>
                  <ButtonLink
                    to="/missions#verify-pr"
                    variant="secondary"
                    className="shrink-0 self-start sm:self-auto"
                  >
                    Check PR status
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              )}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Local learning progress
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl leading-none text-ink">
                    {info.completedCount}
                  </span>
                  <span className="text-sm text-ink-soft">of {info.totalSteps} steps checked</span>
                </div>
                <ProgressBar
                  value={info.percent}
                  label={`${mission.title} local learning progress`}
                  className="mt-4"
                />
                <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                  These checkmarks are saved in this browser only and are not a verified
                  contribution. Clearing site data or switching devices resets them.
                </p>
                {info.isStarted && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-ink-soft transition-colors duration-200 hover:text-accent-dark"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset progress
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Before you start
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {mission.prerequisites.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                      <Check
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-moss"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Skills you will learn
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {mission.skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Repository resources
                </p>
                <ul className="mt-3.5 space-y-3">
                  {mission.repoLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-start gap-2 text-sm font-medium text-ink transition-colors duration-200 hover:text-accent-dark"
                      >
                        <ArrowUpRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint"
                          aria-hidden="true"
                        />
                        <span>
                          {link.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-line pt-4">
                  <ButtonLink
                    href={repoUrl()}
                    variant="secondary"
                    size="sm"
                    className="w-full"
                  >
                    <GithubIcon className="h-4 w-4" />
                    Open repository
                  </ButtonLink>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
