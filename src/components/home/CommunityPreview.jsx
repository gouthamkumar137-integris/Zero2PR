import { Link } from 'react-router-dom';
import { ArrowRight, Check, GitPullRequest, UserPlus, Users } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { ButtonLink } from '../ui/Button';
import ContributorCard from '../ContributorCard';
import { getContributors } from '../../lib/contributors';

const POINTS = [
  'Profiles are plain JSON files stored in the repository.',
  'Each one arrives through a real, reviewed pull request.',
  'Merged profiles are deployed to the live site automatically.',
];

const PLACEHOLDER_AVATARS = [
  { icon: Users, tone: 'bg-paper-deep text-ink-soft' },
  { icon: UserPlus, tone: 'bg-accent-soft text-accent-dark' },
  { icon: GitPullRequest, tone: 'bg-moss-soft text-moss' },
];

export default function CommunityPreview() {
  const contributors = getContributors();
  const preview = contributors.slice(0, 2);

  return (
    <section className="border-b border-line bg-paper py-16 sm:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Community"
              title="Your profile belongs here."
              description="Every person in the directory started exactly where you are. They followed Mission 1, opened a pull request, and their profile was merged into the site."
            />

            <ul className="mt-7 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-moss-soft text-moss">
                    <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <ButtonLink to="/missions/add-profile">
                Add your profile
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>

          {preview.length > 0 ? (
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                {preview.map((contributor) => (
                  <ContributorCard key={contributor.github} contributor={contributor} />
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink-soft">
                  {contributors.length === 1
                    ? '1 contributor so far.'
                    : `${contributors.length} contributors so far.`}
                </p>
                <Link
                  to="/contributors"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
                >
                  Browse the directory
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2.5" aria-hidden="true">
                  {PLACEHOLDER_AVATARS.map(({ icon: Icon, tone }, index) => (
                    <span
                      key={index}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-surface ${tone}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">No contributors yet</p>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    The first profile could be yours.
                  </p>
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-line bg-paper p-5">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-faint">
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2.5 pt-1" aria-hidden="true">
                    <div className="h-3.5 w-28 rounded-full bg-line-strong/70" />
                    <div className="h-3 w-20 rounded-full bg-line" />
                    <div className="h-3 w-full max-w-xs rounded-full bg-line" />
                    <div className="h-3 w-3/4 rounded-full bg-line" />
                  </div>
                </div>
                <div className="mt-5 flex gap-2" aria-hidden="true">
                  <span className="h-6 w-16 rounded-full border border-line bg-surface" />
                  <span className="h-6 w-20 rounded-full border border-line bg-surface" />
                  <span className="h-6 w-14 rounded-full border border-line bg-surface" />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-ink-soft">Complete Mission 1 to take this spot.</p>
                <Link
                  to="/missions/add-profile"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
                >
                  Start Mission 1
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
