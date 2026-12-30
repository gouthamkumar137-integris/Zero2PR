import { useSyncExternalStore } from 'react';
import { REPOSITORY, REPO_SLUG, repoUrl } from './config.js';
import { GITHUB_USERNAME_PATTERN } from './contributorRules.js';

export const TRACKED_PRS_STORAGE_KEY = 'contribquest:tracked-prs:v1';
export const GITHUB_API_BASE = 'https://api.github.com';
const MAX_TRACKED_PRS = 20;

export const PR_STATE_META = Object.freeze({
  open: {
    label: 'Open',
    variant: 'accent',
    summary: 'This pull request is open and waiting for review or merge.',
  },
  merged: {
    label: 'Merged',
    variant: 'moss',
    summary: 'GitHub confirms this pull request was merged.',
  },
  closed: {
    label: 'Closed',
    variant: 'neutral',
    summary: 'This pull request was closed without being merged.',
  },
  invalid: {
    label: 'Invalid',
    variant: 'outline',
    summary: 'This does not match a pull request in this repository.',
  },
});

function normalizeUsername(value) {
  return String(value ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
}

function invalidInput(message) {
  return { ok: false, error: message };
}

/**
 * Accepts a pull request number or a GitHub pull request URL and checks that it
 * belongs to the ContribQuest repository. Network requests are handled separately.
 */
export function parsePrInput(usernameInput, prInput) {
  const username = normalizeUsername(usernameInput);

  if (!username) {
    return invalidInput('Enter your GitHub username.');
  }
  if (!GITHUB_USERNAME_PATTERN.test(username)) {
    return invalidInput(
      'Enter a valid GitHub username: letters, numbers, and single hyphens, up to 39 characters.',
    );
  }

  const raw = String(prInput ?? '').trim();
  if (!raw) {
    return invalidInput('Enter a pull request number or a full GitHub pull request URL.');
  }

  let number;
  if (/^\d+$/.test(raw)) {
    number = Number(raw);
    if (!Number.isSafeInteger(number) || number < 1) {
      return invalidInput('Enter a valid pull request number, for example 42.');
    }
  } else {
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let url;
    try {
      url = new URL(candidate);
    } catch {
      return invalidInput('Enter a pull request number or a full GitHub pull request URL.');
    }

    const hostname = url.hostname.toLowerCase();
    if (hostname !== 'github.com' && hostname !== 'www.github.com') {
      return invalidInput(
        `That link is not on github.com. Paste a pull request URL from ${REPO_SLUG}.`,
      );
    }

    const match = url.pathname.match(
      /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/[^/]+)*\/?$/,
    );
    if (!match) {
      return invalidInput(
        `That URL is not a GitHub pull request link. Use a link like ${repoUrl('/pull/42')}.`,
      );
    }

    const [, owner, repo, numberText] = match;
    if (
      owner.toLowerCase() !== REPOSITORY.owner.toLowerCase() ||
      repo.toLowerCase() !== REPOSITORY.name.toLowerCase()
    ) {
      return invalidInput(
        `That pull request is in ${owner}/${repo}. ContribQuest only tracks pull requests in ${REPO_SLUG}.`,
      );
    }

    number = Number(numberText);
    if (!Number.isSafeInteger(number) || number < 1) {
      return invalidInput('Enter a valid pull request number, for example 42.');
    }
  }

  return {
    ok: true,
    username,
    number,
    prUrl: repoUrl(`/pull/${number}`),
  };
}

function rateLimitMessage(response) {
  const resetHeader = response.headers?.get?.('x-ratelimit-reset');
  const resetDate = resetHeader ? new Date(Number(resetHeader) * 1000) : null;

  if (resetDate && !Number.isNaN(resetDate.getTime())) {
    const time = resetDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `GitHub's public API rate limit was reached. Try again at ${time}.`;
  }

  return "GitHub's public API rate limit was reached. Wait a little while and try again.";
}

function cleanDate(value) {
  if (typeof value !== 'string') return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

function cleanOptionalText(value, maxLength) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text ? text.slice(0, maxLength) : null;
}

/**
 * Fetches a pull request from GitHub's public REST API using no authentication.
 * Never add a token here: the tracker must stay usable without secrets.
 */
export async function fetchPullRequestStatus({
  username,
  prInput,
  signal,
  fetchImpl = globalThis.fetch,
} = {}) {
  const parsed = parsePrInput(username, prInput);

  if (!parsed.ok) {
    return { state: 'invalid', message: parsed.error };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      state: 'error',
      errorType: 'api',
      message: 'Pull request checking is not available in this browser.',
    };
  }

  const endpoint = `${GITHUB_API_BASE}/repos/${encodeURIComponent(REPOSITORY.owner)}/${encodeURIComponent(REPOSITORY.name)}/pulls/${parsed.number}`;

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'GET',
      signal,
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return {
      state: 'error',
      errorType: 'network',
      message: 'Could not reach GitHub. Check your internet connection and try again.',
    };
  }

  const remaining = response.headers?.get?.('x-ratelimit-remaining');
  const retryAfter = response.headers?.get?.('retry-after');
  if (
    response.status === 429 ||
    (response.status === 403 && (remaining === '0' || retryAfter))
  ) {
    return {
      state: 'error',
      errorType: 'rate-limit',
      message: rateLimitMessage(response),
    };
  }

  if (response.status === 404) {
    return {
      state: 'invalid',
      message: `Pull request #${parsed.number} was not found in ${REPO_SLUG}. Check the number and repository, then try again.`,
    };
  }

  if (!response.ok) {
    return {
      state: 'error',
      errorType: 'api',
      message: `GitHub returned an error (HTTP ${response.status}). Please try again in a moment.`,
    };
  }

  let data;
  try {
    data = await response.json();
  } catch {
    return {
      state: 'error',
      errorType: 'api',
      message: 'GitHub returned an unexpected response. Please try again in a moment.',
    };
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      state: 'error',
      errorType: 'api',
      message: 'GitHub returned an unexpected response. Please try again in a moment.',
    };
  }

  const apiRepo = data.base?.repo?.full_name;
  if (typeof apiRepo === 'string' && apiRepo.toLowerCase() !== REPO_SLUG.toLowerCase()) {
    return {
      state: 'invalid',
      message: `GitHub returned a pull request from ${apiRepo}, not ${REPO_SLUG}.`,
    };
  }

  const author = normalizeUsername(data.user?.login);
  if (!author) {
    return {
      state: 'error',
      errorType: 'api',
      message: 'GitHub returned incomplete pull request data. Please try again.',
    };
  }

  if (author !== parsed.username) {
    return {
      state: 'invalid',
      message: `Pull request #${parsed.number} was opened by @${author}, not @${parsed.username}. Enter the GitHub username that opened the pull request.`,
    };
  }

  const isMerged = Boolean(data.merged_at) || data.merged === true;
  const status = isMerged ? 'merged' : data.state === 'open' ? 'open' : 'closed';

  const entry = {
    repo: REPO_SLUG,
    number: parsed.number,
    status,
    title: cleanOptionalText(data.title, 300) ?? `Pull request #${parsed.number}`,
    author,
    url: parsed.prUrl,
    draft: Boolean(data.draft),
    baseBranch: cleanOptionalText(data.base?.ref, 100),
    headBranch: cleanOptionalText(data.head?.ref, 100),
    createdAt: cleanDate(data.created_at),
    mergedAt: cleanDate(data.merged_at),
    closedAt: cleanDate(data.closed_at),
    verifiedAt: new Date().toISOString(),
  };

  return { state: 'success', status, pr: entry };
}

/* -------------------------------------------------------------------------- */
/* Persisted tracker entries (localStorage)                                   */
/* -------------------------------------------------------------------------- */

function cleanEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.repo !== REPO_SLUG) return null;
  if (!Number.isSafeInteger(raw.number) || raw.number < 1) return null;
  if (!['open', 'merged', 'closed'].includes(raw.status)) return null;
  if (typeof raw.author !== 'string' || !GITHUB_USERNAME_PATTERN.test(raw.author)) {
    return null;
  }
  if (typeof raw.title !== 'string' || !raw.title.trim()) return null;

  const verifiedAt = cleanDate(raw.verifiedAt);
  if (!verifiedAt) return null;

  return {
    repo: REPO_SLUG,
    number: raw.number,
    status: raw.status,
    title: raw.title.trim().slice(0, 300),
    author: raw.author,
    url: repoUrl(`/pull/${raw.number}`),
    draft: Boolean(raw.draft),
    baseBranch: cleanOptionalText(raw.baseBranch, 100),
    headBranch: cleanOptionalText(raw.headBranch, 100),
    createdAt: cleanDate(raw.createdAt),
    mergedAt: cleanDate(raw.mergedAt),
    closedAt: cleanDate(raw.closedAt),
    verifiedAt,
  };
}

function sanitizeTracked(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  const seen = new Set();

  for (const item of raw) {
    const entry = cleanEntry(item);
    if (!entry) continue;
    const key = `${entry.repo}#${entry.number}`;
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(entry);
    if (clean.length >= MAX_TRACKED_PRS) break;
  }

  return clean;
}

function readTracked() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRACKED_PRS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeTracked(JSON.parse(raw));
  } catch {
    return [];
  }
}

const listeners = new Set();

function emit() {
  for (const listener of [...listeners]) {
    listener();
  }
}

let snapshot = readTracked();

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== TRACKED_PRS_STORAGE_KEY) return;
    snapshot = readTracked();
    emit();
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

function writeTracked(next) {
  snapshot = next;
  try {
    window.localStorage.setItem(TRACKED_PRS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode, quota). The current visit still works.
  }
  emit();
}

export function useTrackedPrs() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function saveTrackedPr(entry) {
  const clean = cleanEntry(entry);
  if (!clean) return;
  const next = [clean, ...snapshot.filter((item) => item.number !== clean.number)].slice(
    0,
    MAX_TRACKED_PRS,
  );
  writeTracked(next);
}

export function removeTrackedPr(number) {
  const next = snapshot.filter((item) => item.number !== number);
  if (next.length === snapshot.length) return;
  writeTracked(next);
}

export function clearTrackedPrs() {
  if (snapshot.length === 0) return;
  writeTracked([]);
}
