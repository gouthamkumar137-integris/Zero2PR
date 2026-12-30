import { Info } from 'lucide-react';
import Container from '../components/ui/Container';
import PageHeader from '../components/ui/PageHeader';
import SectionHeading from '../components/ui/SectionHeading';
import ProgressBar from '../components/ui/ProgressBar';
import MissionCard from '../components/MissionCard';
import PrTracker from '../components/PrTracker';
import AchievementsPanel from '../components/AchievementsPanel';
import { MISSIONS } from '../data/missions';
import { getOverallProgress, useProgress } from '../lib/progress';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function MissionsPage() {
  useDocumentTitle('Missions');

  const progress = useProgress();
  const overall = getOverallProgress(progress, MISSIONS);

  return (
    <>
      <PageHeader
        eyebrow="Mission dashboard"
        title="Choose your next contribution."
        description="Five practical missions, each ending in a real pull request to ContribQuest. Follow the steps at your own pace — your checklist is saved as you go."
        aside={
          <div className="w-full rounded-2xl border border-line bg-surface p-5 shadow-card lg:w-72">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Local learning progress
            </p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-4xl leading-none text-ink">
                {overall.completedMissions}
              </span>
              <span className="text-sm text-ink-soft">
                of {overall.totalMissions} mission checklists completed
              </span>
            </div>
            <ProgressBar
              value={overall.percent}
              label="Overall local mission checklist progress"
              className="mt-4"
            />
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              {overall.completedSteps} of {overall.totalSteps} steps checked. Saved in this
              browser only — this is learning progress, not verified contribution status.
            </p>
          </div>
        }
      />

      <section className="bg-paper py-12 sm:py-16">
        <Container>
          <div className="grid gap-5 md:grid-cols-2">
            {MISSIONS.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                featured={mission.number === 1}
              />
            ))}
          </div>

          <p className="mt-8 flex max-w-3xl items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
            Mission checklists are stored in this browser with localStorage. They are your
            personal learning notes — the verified milestone is your merged pull request on
            GitHub.
          </p>

          <section className="mt-12 border-t border-line pt-10 sm:mt-14 sm:pt-12">
            <SectionHeading
              eyebrow="Beyond the checklist"
              title="Verify the contribution, not just the checklist."
              description="Checked steps show what you have worked through locally. A verified contribution means a merged pull request in this repository, confirmed through GitHub's public API."
            />

            <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
              <div id="verify-pr" className="order-1 scroll-mt-24 lg:order-2">
                <PrTracker />
              </div>
              <AchievementsPanel className="order-2 lg:order-1" />
            </div>
          </section>
        </Container>
      </section>
    </>
  );
}
