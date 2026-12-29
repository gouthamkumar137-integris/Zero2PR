import { ArrowRight } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { ButtonLink } from '../ui/Button';
import MissionPreviewCard from '../MissionPreviewCard';
import { MISSIONS } from '../../data/missions';

export default function MissionPreview() {
  return (
    <section className="border-b border-line bg-paper py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Missions"
            title="Five missions. One real contribution at a time."
            description="Start with your profile, then grow into resources, documentation, UI work and full features. Each mission has a clear objective and step-by-step instructions."
          />
          <ButtonLink to="/missions" variant="secondary" className="shrink-0 self-start sm:self-auto">
            View all missions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {MISSIONS.map((mission, index) => (
            <div
              key={mission.id}
              className={
                index < 2
                  ? 'lg:col-span-3'
                  : index === MISSIONS.length - 1
                    ? 'md:col-span-2 lg:col-span-2'
                    : 'lg:col-span-2'
              }
            >
              <MissionPreviewCard mission={mission} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
