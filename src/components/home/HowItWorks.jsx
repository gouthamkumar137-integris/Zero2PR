import { Compass, GitMerge, GitPullRequest, ListChecks } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';

const STEPS = [
  {
    number: '01',
    title: 'Pick a mission',
    description:
      'Start with your profile, then choose a new skill. Every mission states its difficulty, time and objective up front.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Follow the steps',
    description:
      'Work in your own fork with copyable commands, plain-English explanations and a checklist that saves your progress.',
    icon: ListChecks,
  },
  {
    number: '03',
    title: 'Open a pull request',
    description:
      'Your work is real from the first push. Open a pull request to ContribQuest and explain the change you made.',
    icon: GitPullRequest,
  },
  {
    number: '04',
    title: 'Get merged and go live',
    description:
      'A maintainer reviews your work. Once it is merged, the site rebuilds and your contribution is public.',
    icon: GitMerge,
  },
];

export default function HowItWorks() {
  return (
    <section className="border-b border-line bg-paper py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="From curious to contributor, in four steps."
          description="No simulated sandbox. Every mission ends with a real pull request to an open-source repository."
        />

        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className="group bg-surface p-6 transition-colors duration-200 hover:bg-paper/70 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    {step.number}
                  </span>
                  <Icon
                    className="h-5 w-5 text-ink-faint transition-colors duration-200 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-8 text-balance font-display text-2xl leading-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
