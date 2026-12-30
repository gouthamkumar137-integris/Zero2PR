import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  UsersRound,
} from 'lucide-react';
import Container from '../components/ui/Container';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { ButtonLink } from '../components/ui/Button';
import GithubIcon from '../components/ui/GithubIcon';
import { getContributor } from '../lib/contributors';
import { LINK_LABELS } from '../lib/contributorRules';
import { REPOSITORY, githubProfileUrl, repoBlobUrl } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function ContributorProfilePage() {
  const { username } = useParams();
  const contributor = getContributor(username);

  useDocumentTitle(contributor ? contributor.name : 'Contributor not found');

  if (!contributor) {
    return (
      <section className="bg-paper py-12 sm:py-16">
        <Container>
          <Link
            to="/contributors"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-ink-soft transition-colors duration-200 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All contributors
          </Link>

          <EmptyState
            className="mt-6"
            icon={UsersRound}
            titleAs="h1"
            title="We couldn't find that contributor."
            description="The profile may not exist yet, or the username in the link might be different. Everyone in the directory has a merged profile pull request."
            action={
              <ButtonLink to="/contributors">
                Browse contributors
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            }
            secondaryAction={
              <ButtonLink to="/missions/add-profile" variant="secondary">
                Add your profile
              </ButtonLink>
            }
          />
        </Container>
      </section>
    );
  }

  const links = Object.entries(contributor.links ?? {});
  const profileFileUrl = repoBlobUrl(`src/data/contributors/${contributor.github}.json`);

  return (
    <section className="bg-paper py-10 sm:py-14">
      <Container>
        <Link
          to="/contributors"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-ink-soft transition-colors duration-200 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All contributors
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8">
          <div className="min-w-0 space-y-6">
            <article className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <Avatar contributor={contributor} size="xl" />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h1 className="text-balance font-display text-4xl leading-tight text-ink sm:text-5xl">
                        {contributor.name}
                      </h1>
                      <p className="mt-1.5 font-mono text-sm text-ink-faint">
                        @{contributor.github}
                      </p>
                    </div>

                    <ButtonLink
                      href={githubProfileUrl(contributor.github)}
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                    >
                      <GithubIcon className="h-4 w-4" />
                      GitHub profile
                    </ButtonLink>
                  </div>

                  <p className="mt-5 text-pretty text-base leading-relaxed text-ink-soft">
                    {contributor.bio}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-line pt-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                  Skills
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {contributor.skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {links.length > 0 && (
                <div className="mt-6 border-t border-line pt-6">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    Links
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {links.map(([key, url]) => (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-2 rounded-lg border border-line bg-paper px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-200 hover:border-line-strong hover:bg-paper-deep"
                      >
                        {LINK_LABELS[key] ?? key}
                        <ExternalLink className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </article>

            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <h2 className="font-display text-2xl leading-tight text-ink">
                Built through a real pull request.
              </h2>
              <p className="mt-2.5 text-pretty text-sm leading-relaxed text-ink-soft">
                This profile lives in the ContribQuest repository as{' '}
                <code className="break-all rounded bg-paper px-1.5 py-0.5 font-mono text-[13px] text-ink">
                  src/data/contributors/{contributor.github}.json
                </code>
                . It was added through a pull request, reviewed by a maintainer, and deployed
                to this site after merge.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                <a
                  href={profileFileUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
                >
                  View the profile file
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <Link
                  to="/missions/add-profile"
                  className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-ink-soft transition-colors duration-200 hover:text-ink"
                >
                  Add your profile too
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Verified achievement
              </p>
              <div className="mt-4 flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-moss-soft text-moss">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-ink">Open source contributor</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    Verified by this profile file existing in the project&apos;s{' '}
                    <code className="rounded bg-paper px-1 py-0.5 font-mono text-[11px] text-ink">
                      {REPOSITORY.defaultBranch}
                    </code>{' '}
                    branch. It was added through a reviewed pull request and is part of the
                    live site.
                  </p>
                </div>
              </div>
              <Badge variant="moss" className="mt-5">
                Verified by merged profile
              </Badge>
              <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                Mission 1 · Add Your Profile. Local checklist progress alone never awards
                this badge.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Next step
              </p>
              <h2 className="mt-2 font-display text-2xl leading-tight text-ink">
                Keep contributing.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Ready for the next skill? Add a useful resource or fix a documentation issue.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <ButtonLink
                  to="/missions/add-resource"
                  variant="secondary"
                  size="sm"
                  className="w-full justify-between"
                >
                  Mission 2: Add a resource
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink
                  to="/missions"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between"
                >
                  All missions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-5 text-sm">
              <p className="font-medium text-ink">Contributor directory</p>
              <p className="mt-1.5 leading-relaxed text-ink-soft">
                See everyone who has made a real contribution to the project.
              </p>
              <Link
                to="/contributors"
                className="mt-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-accent transition-colors duration-200 hover:text-accent-dark"
              >
                Back to all contributors
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
