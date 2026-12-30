import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Container from '../components/ui/Container';
import { ButtonLink } from '../components/ui/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <section className="bg-paper py-20 sm:py-28">
      <Container className="flex flex-col items-center text-center">
        <p className="font-display text-7xl leading-none text-accent sm:text-8xl">404</p>
        <h1 className="mt-5 text-balance font-display text-4xl leading-tight text-ink sm:text-5xl">
          This page hasn&apos;t been contributed yet.
        </h1>
        <p className="mt-4 max-w-lg text-pretty text-base leading-relaxed text-ink-soft">
          The link may be outdated, or the page may have moved. Head back home or pick a mission
          to keep going.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </ButtonLink>
          <ButtonLink to="/missions" variant="secondary">
            Explore missions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <p className="mt-8 text-sm text-ink-soft">
          Looking for a person?{' '}
          <Link
            to="/contributors"
            className="rounded-sm font-medium text-accent underline-offset-4 transition-colors duration-200 hover:text-accent-dark hover:underline"
          >
            Browse the contributor directory
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}
