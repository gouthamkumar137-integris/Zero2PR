import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Container from '../ui/Container';
import Logo from '../ui/Logo';
import GithubIcon from '../ui/GithubIcon';
import {
  REPO_SLUG,
  repoBlobUrl,
  repoUrl,
} from '../../lib/config';

function FooterLink({ to, href, children }) {
  const className =
    'text-sm text-ink-soft transition-colors duration-200 hover:text-ink';

  if (to) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
      {children}
    </a>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-paper">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.75fr)_minmax(0,0.9fr)]">
          <div className="max-w-sm">
            <Link to="/" aria-label="ContribQuest home" className="inline-flex rounded-md">
              <Logo />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Learn open source by making real contributions. Every profile on this site
              arrived through a reviewed pull request.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-ink-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
              No simulations. Real repositories.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <FooterLink to="/">Home</FooterLink>
              </li>
              <li>
                <FooterLink to="/missions">Mission dashboard</FooterLink>
              </li>
              <li>
                <FooterLink to="/contributors">Contributors</FooterLink>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Contribute
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <FooterLink to="/missions/add-profile">Start Mission 1</FooterLink>
              </li>
              <li>
                <FooterLink href={repoBlobUrl('docs/contributor-template.json')}>
                  Contributor template
                </FooterLink>
              </li>
              <li>
                <FooterLink href={repoUrl('/issues')}>Open an issue</FooterLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} ContribQuest. Built in the open.</p>
          <a
            href={repoUrl()}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 self-start text-ink-soft transition-colors duration-200 hover:text-ink sm:self-auto"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            {REPO_SLUG}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
