import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import GithubIcon from './ui/GithubIcon';
import { githubProfileUrl } from '../lib/config';

export default function ContributorCard({ contributor }) {
  const { name, github, bio, skills } = contributor;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-card-hover">
      <div className="flex items-start gap-4">
        <Avatar contributor={contributor} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="text-pretty text-base font-semibold leading-snug text-ink">
            <Link
              to={`/contributors/${github}`}
              className="rounded-sm transition-colors duration-200 hover:text-accent-dark"
            >
              {name}
            </Link>
          </h2>
          <p className="mt-0.5 truncate text-sm text-ink-faint">@{github}</p>
        </div>
        <a
          href={githubProfileUrl(github)}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${name} on GitHub (opens in a new tab)`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-soft transition-colors duration-200 hover:border-ink/30 hover:text-ink"
        >
          <GithubIcon className="h-4 w-4" />
        </a>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-soft">{bio}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <Badge key={skill} variant="neutral">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-auto pt-6">
        <Link
          to={`/contributors/${github}`}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors duration-200 hover:text-accent-dark"
        >
          View profile
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
