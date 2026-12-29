import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import Badge from './ui/Badge';
import { getDifficultyLabel } from '../lib/missionUi';
import { formatMissionNumber } from '../lib/missionUi';

export default function MissionPreviewCard({ mission }) {
  return (
    <Link
      to={`/missions/${mission.id}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-card-hover"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
          {formatMissionNumber(mission.number)}
        </span>
        <Badge variant="surface">{getDifficultyLabel(mission.difficulty)}</Badge>
      </div>

      <h3 className="mt-5 font-display text-2xl leading-tight text-ink">{mission.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{mission.summary}</p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-faint">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {mission.estimatedTime}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors duration-200 group-hover:text-accent-dark">
          View mission
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
