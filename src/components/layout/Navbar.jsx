import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Container from '../ui/Container';
import Logo from '../ui/Logo';
import GithubIcon from '../ui/GithubIcon';
import { ButtonLink } from '../ui/Button';
import { repoUrl } from '../../lib/config';

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Missions', to: '/missions' },
  { label: 'Contributors', to: '/contributors' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <Container className="flex h-[68px] items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="ContribQuest home"
          className="rounded-md"
          onClick={() => setOpen(false)}
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative inline-flex h-10 items-center text-sm font-medium transition-colors duration-200 ${
                  isActive ? 'text-ink' : 'text-ink-soft hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={repoUrl()}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="ContribQuest on GitHub (opens in a new tab)"
            className="hidden h-10 w-10 items-center justify-center rounded-lg text-ink-soft transition-colors duration-200 hover:bg-paper-deep hover:text-ink sm:inline-flex"
          >
            <GithubIcon className="h-[18px] w-[18px]" />
          </a>

          <ButtonLink
            to="/missions/add-profile"
            size="sm"
            className="hidden sm:inline-flex"
          >
            Start a mission
          </ButtonLink>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors duration-200 hover:bg-paper-deep md:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {open && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-card md:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-paper-deep text-ink'
                        : 'text-ink-soft hover:bg-paper hover:text-ink'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
              <ButtonLink
                to="/missions/add-profile"
                onClick={() => setOpen(false)}
                className="w-full"
              >
                Start Mission 1
              </ButtonLink>
              <ButtonLink
                href={repoUrl()}
                variant="secondary"
                onClick={() => setOpen(false)}
                className="w-full"
              >
                <GithubIcon className="h-4 w-4" />
                View on GitHub
              </ButtonLink>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
