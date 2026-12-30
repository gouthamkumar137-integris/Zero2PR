import Hero from '../components/home/Hero';
import HowItWorks from '../components/home/HowItWorks';
import MissionPreview from '../components/home/MissionPreview';
import CommunityPreview from '../components/home/CommunityPreview';
import ClosingCta from '../components/home/ClosingCta';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle(null);

  return (
    <>
      <Hero />
      <HowItWorks />
      <MissionPreview />
      <CommunityPreview />
      <ClosingCta />
    </>
  );
}
