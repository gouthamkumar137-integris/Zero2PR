import { useEffect, useState } from 'react';
import { githubAvatarUrl } from '../../lib/config';

const SIZES = {
  sm: 'h-10 w-10 text-sm',
  md: 'h-14 w-14 text-base',
  lg: 'h-20 w-20 text-2xl',
  xl: 'h-28 w-28 text-4xl',
};

const PIXELS = {
  sm: 80,
  md: 120,
  lg: 200,
  xl: 320,
};

function getInitials(name = '') {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  return letters || '?';
}

export default function Avatar({ contributor, size = 'md', className = '' }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [contributor.github]);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border border-line bg-paper-deep ${
        SIZES[size] ?? SIZES.md
      } ${className}`}
    >
      {!loaded && !failed && (
        <span className="absolute inset-0 animate-pulse bg-paper-deep" aria-hidden="true" />
      )}

      {failed ? (
        <span
          className="flex h-full w-full items-center justify-center font-display font-semibold text-ink-soft"
          aria-hidden="true"
        >
          {getInitials(contributor.name)}
        </span>
      ) : (
        <img
          src={githubAvatarUrl(contributor.github, PIXELS[size] ?? PIXELS.md)}
          alt=""
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
