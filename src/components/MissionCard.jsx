import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Layers, ListChecks } from 'lucide-react';
import Badge from './ui/Badge';
import ProgressBar from './ui/ProgressBar';
import { buttonStyles } from './ui/Button';
import { getMissionProgress, useProgress } from '../lib/progress';
import {
  formatMissionNumber,
  getActionLabel,
  getDifficultyLabel,
  getStatusMeta,
} from '../lib/missionUi';

function MissionMeta({ mission }) {
  const items = [
    { icon: Clock, label: mission.estimatedTime },
    { icon: ListChecks, label: `${mission.steps.length} steps` },
    { icon: Layers, label: getDifficultyLabel(mission.difficulty) },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
      {items.map(({ icon: Icon, label }) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <Icon className="h-4 w-4 text-ink-faint" aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}

export default function MissionCard({ mission, featured = false }) {
  const progress = useProgress();
  const info = getMissionProgress(progress, mission);
  const status = getStatusMeta(info.status);
  const actionLabel = getActionLabel(info.status);

  if (featured) {
    return (
      <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface p-6 shadow-card sm:p-8 md:col-span-2">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ink">{formatMissionNumber(mission.number)}</Badge>
              <Badge variant="accent">Start here</Badge>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>

            <h2 className="mt-5 text-balance font-display text-3xl leading-tight text-ink sm:text-4xl">
              {mission.title}
            </h2>
            <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-ink-soft sm:text-base">
              {mission.summary}
            </p>

            <div className="mt-5">
              <MissionMeta mission={mission} />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
                <span>
                  {info.completedCount} of {info.totalSteps} steps
                </span>
                <span>{info.percent}%</span>
              </div>
              <ProgressBar
                value={info.percent}
                label={`${mission.title} progress`}
                className="mt-2"
              />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Skills you will learn
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {mission.skills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <Link
              to={`/missions/${mission.id}`}
              className={buttonStyles({ className: 'w-full sm:w-auto sm:self-start' })}
            >
              {actionLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
          {formatMissionNumber(mission.number)}
        </p>
        <Badge variant={status.variant} className="shrink-0">
          {status.label}
        </Badge>
      </div>

      <h2 className="mt-2.5 font-display text-2xl leading-tight text-ink">{mission.title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{mission.summary}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {mission.skills.map((skill) => (
          <Badge key={skill} variant="neutral">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            {mission.estimatedTime}
          </span>
          <span>
            {info.completedCount} of {info.totalSteps} steps
          </span>
        </div>

        <ProgressBar
          value={info.percent}
          label={`${mission.title} progress`}
          size="sm"
          className="mt-2.5"
        />

        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {getDifficultyLabel(mission.difficulty)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            {mission.steps.length} steps
          </span>
        </div>

        <Link
          to={`/missions/${mission.id}`}
          className={buttonStyles({
            variant: info.status === 'completed' ? 'secondary' : 'primary',
            size: 'sm',
            className: 'mt-5 w-full',
          })}
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
