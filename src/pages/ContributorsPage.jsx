import { useState } from 'react';
import { ArrowRight, Search, UsersRound, X } from 'lucide-react';
import Container from '../components/ui/Container';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import { Button, ButtonLink } from '../components/ui/Button';
import ContributorCard from '../components/ContributorCard';
import { getAllSkills, getContributors } from '../lib/contributors';
import { repoBlobUrl } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

const CONTRIBUTORS = getContributors();
const SKILLS = getAllSkills();

const PROFILE_STEPS = [
  {
    number: '01',
    title: 'Add your JSON file',
    description:
      'Copy docs/contributor-template.json to src/data/contributors/your-username.json and fill it in.',
  },
  {
    number: '02',
    title: 'Open a pull request',
    description:
      'Run npm run validate:contributors locally, push your branch, and open a pull request against master.',
  },
  {
    number: '03',
    title: 'Get merged',
    description:
      'Once a maintainer reviews and merges your pull request, your profile is deployed right here.',
  },
];

export default function ContributorsPage() {
  useDocumentTitle('Contributors');

  const [query, setQuery] = useState('');
  const [activeSkill, setActiveSkill] = useState('All');

  const normalizedQuery = query.trim().toLowerCase();
  const hasFilters = normalizedQuery !== '' || activeSkill !== 'All';

  const filtered = CONTRIBUTORS.filter((contributor) => {
    const matchesSkill =
      activeSkill === 'All' ||
      contributor.skills.some((skill) => skill.toLowerCase() === activeSkill.toLowerCase());

    if (!matchesSkill) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      contributor.name,
      contributor.github,
      contributor.bio,
      ...contributor.skills,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  function clearFilters() {
    setQuery('');
    setActiveSkill('All');
  }

  const contributorWord = CONTRIBUTORS.length === 1 ? 'contributor' : 'contributors';

  return (
    <>
      <PageHeader
        eyebrow="Contributor directory"
        title="Meet the people building ContribQuest."
        description="Every profile here arrived through a real pull request. Search by name, username or skill to find someone — or add your own profile next."
      />

      <section className="bg-paper py-10 sm:py-14">
        <Container>
          {CONTRIBUTORS.length === 0 ? (
            <>
              <EmptyState
                icon={UsersRound}
                title="No contributors yet — the first spot is yours."
                description="Profiles appear here only after a real pull request is merged. Complete Mission 1, add your JSON file, and your card will be the first one in this directory."
                action={
                  <ButtonLink to="/missions/add-profile">
                    Start Mission 1
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                }
                secondaryAction={
                  <ButtonLink
                    href={repoBlobUrl('docs/contributor-template.json')}
                    variant="secondary"
                  >
                    View the template
                  </ButtonLink>
                }
              />

              <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                {PROFILE_STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="rounded-2xl border border-line bg-surface p-5"
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                      {step.number}
                    </span>
                    <h2 className="mt-3 font-display text-xl leading-tight text-ink">
                      {step.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-md">
                  <label htmlFor="contributor-search" className="sr-only">
                    Search contributors
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                    aria-hidden="true"
                  />
                  <input
                    id="contributor-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name, username, or skill"
                    className="h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-10 text-base text-ink placeholder:text-ink-faint transition-colors duration-200 hover:border-line-strong focus:border-ink/40 sm:text-sm"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-faint transition-colors duration-200 hover:bg-paper-deep hover:text-ink"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-ink-soft lg:shrink-0" aria-live="polite">
                  Showing {filtered.length} of {CONTRIBUTORS.length} {contributorWord}
                </p>
              </div>

              {SKILLS.length > 0 && (
                <div
                  className="mt-5 flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Filter by skill"
                >
                  <span className="mr-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    Skill
                  </span>
                  {['All', ...SKILLS].map((skill) => {
                    const isActive = activeSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => setActiveSkill(skill)}
                        aria-pressed={isActive}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                          isActive
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-8">
                {filtered.length > 0 ? (
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((contributor) => (
                      <ContributorCard key={contributor.github} contributor={contributor} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Search}
                    title="No contributors match these filters."
                    description="Try a different name, username or skill — or clear the filters to see everyone in the directory."
                    action={
                      <Button type="button" variant="secondary" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                )}
              </div>

              {!hasFilters && (
                <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-2xl leading-tight text-ink">
                      Your name could be next.
                    </h2>
                    <p className="mt-1 text-sm text-ink-soft">
                      Add your profile in about 20 minutes with Mission 1.
                    </p>
                  </div>
                  <ButtonLink to="/missions/add-profile" className="shrink-0 self-start sm:self-auto">
                    Start Mission 1
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              )}
            </>
          )}
        </Container>
      </section>
    </>
  );
}
