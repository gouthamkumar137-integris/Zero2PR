import test from 'node:test';
import assert from 'node:assert/strict';
import { REPO_SLUG, repoUrl } from '../src/lib/config.js';
import {
  PR_STATE_META,
  fetchPullRequestStatus,
  parsePrInput,
} from '../src/lib/prTracking.js';

function mockResponse(status, body, headers = {}) {
  const normalized = new Map(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), String(value)]),
  );

  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      get(name) {
        return normalized.get(name.toLowerCase()) ?? null;
      },
    },
    async json() {
      return body;
    },
  };
}

function basePull(overrides = {}) {
  return {
    number: 42,
    state: 'open',
    merged: false,
    merged_at: null,
    closed_at: null,
    created_at: '2026-12-20T10:00:00Z',
    updated_at: '2026-12-21T10:00:00Z',
    title: 'Add contributor profile for ada-lovelace',
    user: { login: 'Ada-Lovelace' },
    base: { ref: 'master', repo: { full_name: REPO_SLUG } },
    head: { ref: 'add-profile-ada-lovelace' },
    draft: false,
    ...overrides,
  };
}

test('parsePrInput accepts a username with a PR number', () => {
  assert.deepEqual(parsePrInput('@Ada-Lovelace', '42'), {
    ok: true,
    username: 'ada-lovelace',
    number: 42,
    prUrl: repoUrl('/pull/42'),
  });
});

test('parsePrInput accepts pull request URLs for this repository', () => {
  for (const input of [
    repoUrl('/pull/17'),
    `${repoUrl('/pull/17')}/`,
    repoUrl('/pull/17/files'),
    repoUrl('/pull/17/commits'),
    `${repoUrl('/pull/17/files')}?diff=split#discussion`,
    'github.com/gouthamkumar137-integris/Zero2PR/pull/17',
  ]) {
    const result = parsePrInput('ada-lovelace', input);
    assert.equal(result.ok, true, `expected ${input} to parse`);
    assert.equal(result.number, 17);
    assert.equal(result.prUrl, repoUrl('/pull/17'));
  }
});

test('parsePrInput rejects invalid usernames, numbers, and other repositories', () => {
  const invalidUsername = parsePrInput('not a username', '1');
  assert.equal(invalidUsername.ok, false);

  const missingPr = parsePrInput('ada-lovelace', '');
  assert.equal(missingPr.ok, false);

  const zero = parsePrInput('ada-lovelace', '0');
  assert.equal(zero.ok, false);

  const otherRepo = parsePrInput(
    'ada-lovelace',
    'https://github.com/someone-else/Zero2PR/pull/5',
  );
  assert.equal(otherRepo.ok, false);
  assert.match(otherRepo.error, /only tracks pull requests in/);
  assert.ok(otherRepo.error.includes(REPO_SLUG));

  const otherHost = parsePrInput('ada-lovelace', 'https://gitlab.com/owner/repo/pull/5');
  assert.equal(otherHost.ok, false);

  const notAPull = parsePrInput('ada-lovelace', 'https://github.com/owner/repo/issues/5');
  assert.equal(notAPull.ok, false);
});

test('fetchPullRequestStatus reports merged PRs using GitHub public API without auth', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return mockResponse(
      200,
      basePull({
        state: 'closed',
        merged: true,
        merged_at: '2026-12-22T12:30:00Z',
        closed_at: '2026-12-22T12:30:00Z',
      }),
    );
  };

  const result = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: repoUrl('/pull/42'),
    fetchImpl,
  });

  assert.equal(result.state, 'success');
  assert.equal(result.status, 'merged');
  assert.equal(result.pr.number, 42);
  assert.equal(result.pr.author, 'ada-lovelace');
  assert.equal(result.pr.repo, REPO_SLUG);
  assert.equal(result.pr.url, repoUrl('/pull/42'));
  assert.equal(result.pr.mergedAt, '2026-12-22T12:30:00.000Z');
  assert.ok(!Number.isNaN(Date.parse(result.pr.verifiedAt)));

  assert.equal(calls.length, 1);
  assert.equal(
    calls[0].url,
    `https://api.github.com/repos/gouthamkumar137-integris/Zero2PR/pulls/42`,
  );
  assert.equal(calls[0].options.method, 'GET');
  assert.ok(calls[0].options.headers.Accept.includes('github'));
  assert.ok(
    !Object.keys(calls[0].options.headers).some((key) => key.toLowerCase() === 'authorization'),
  );
  assert.equal(calls[0].options.credentials, undefined);
});

test('fetchPullRequestStatus distinguishes open, merged, and closed states', async () => {
  const openResult = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () => mockResponse(200, basePull({ draft: true })),
  });
  assert.equal(openResult.status, 'open');
  assert.equal(openResult.pr.draft, true);

  const mergedResult = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () =>
      mockResponse(
        200,
        basePull({ state: 'closed', merged_at: '2026-12-22T12:30:00Z' }),
      ),
  });
  assert.equal(mergedResult.status, 'merged');

  const closedResult = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () =>
      mockResponse(
        200,
        basePull({ state: 'closed', closed_at: '2026-12-23T09:00:00Z' }),
      ),
  });
  assert.equal(closedResult.status, 'closed');

  assert.equal(PR_STATE_META.open.label, 'Open');
  assert.equal(PR_STATE_META.merged.label, 'Merged');
  assert.equal(PR_STATE_META.closed.label, 'Closed');
  assert.equal(PR_STATE_META.invalid.label, 'Invalid');
});

test('fetchPullRequestStatus rejects another author or a 404 as Invalid', async () => {
  const otherAuthor = await fetchPullRequestStatus({
    username: 'someone-else',
    prInput: '42',
    fetchImpl: async () =>
      mockResponse(200, basePull({ user: { login: 'ada-lovelace' } })),
  });
  assert.equal(otherAuthor.state, 'invalid');
  assert.match(otherAuthor.message, /opened by @ada-lovelace/);

  const notFound = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '999',
    fetchImpl: async () => mockResponse(404, { message: 'Not Found' }),
  });
  assert.equal(notFound.state, 'invalid');
  assert.match(notFound.message, /not found in/);
});

test('fetchPullRequestStatus handles rate limits, API errors, and network failures', async () => {
  const rateLimit = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () =>
      mockResponse(
        403,
        { message: 'API rate limit exceeded' },
        {
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 600),
        },
      ),
  });
  assert.equal(rateLimit.state, 'error');
  assert.equal(rateLimit.errorType, 'rate-limit');
  assert.match(rateLimit.message, /rate limit was reached/);

  const secondaryLimit = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () =>
      mockResponse(429, { message: 'Too many requests' }, { 'retry-after': '60' }),
  });
  assert.equal(secondaryLimit.state, 'error');
  assert.equal(secondaryLimit.errorType, 'rate-limit');

  const serverError = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () => mockResponse(500, { message: 'Server error' }),
  });
  assert.equal(serverError.state, 'error');
  assert.equal(serverError.errorType, 'api');
  assert.match(serverError.message, /HTTP 500/);

  const networkError = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: '42',
    fetchImpl: async () => {
      throw new TypeError('Failed to fetch');
    },
  });
  assert.equal(networkError.state, 'error');
  assert.equal(networkError.errorType, 'network');
});

test('fetchPullRequestStatus does not call GitHub when local validation fails', async () => {
  let called = false;
  const result = await fetchPullRequestStatus({
    username: 'ada-lovelace',
    prInput: 'https://github.com/other/repo/pull/1',
    fetchImpl: async () => {
      called = true;
      return mockResponse(200, basePull());
    },
  });

  assert.equal(result.state, 'invalid');
  assert.equal(called, false);
});
