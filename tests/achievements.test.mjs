import test from 'node:test';
import assert from 'node:assert/strict';
import { REPO_SLUG, repoUrl } from '../src/lib/config.js';
import { getAchievements } from '../src/lib/achievements.js';

const MISSIONS = [
  { id: 'one', number: 1, steps: [{ id: 'a' }, { id: 'b' }] },
  { id: 'two', number: 2, steps: [{ id: 'c' }] },
];

function verifiedMerge(overrides = {}) {
  return {
    repo: REPO_SLUG,
    number: 42,
    status: 'merged',
    title: 'Add contributor profile for ada-lovelace',
    author: 'ada-lovelace',
    url: repoUrl('/pull/42'),
    mergedAt: '2026-12-22T12:30:00.000Z',
    verifiedAt: '2026-12-23T09:00:00.000Z',
    ...overrides,
  };
}

test('no badges are earned before any progress or verification', () => {
  const result = getAchievements({}, [], MISSIONS);
  assert.equal(result.learningEarned, 0);
  assert.equal(result.verifiedCount, 0);
  assert.deepEqual(result.verified, []);
  assert.ok(result.learning.every((badge) => badge.earned === false));
});

test('completed mission steps earn only local learning badges', () => {
  const progress = { one: ['a', 'b'] };
  const result = getAchievements(progress, [], MISSIONS);

  const firstStep = result.learning.find((badge) => badge.id === 'first-step');
  const finisher = result.learning.find((badge) => badge.id === 'mission-finisher');
  const roadmap = result.learning.find((badge) => badge.id === 'roadmap-complete');

  assert.equal(firstStep.earned, true);
  assert.equal(finisher.earned, true);
  assert.equal(roadmap.earned, false);
  assert.equal(result.learningEarned, 2);
  assert.equal(result.verifiedCount, 0);
  assert.deepEqual(result.verified, []);
});

test('completing every mission completes the local roadmap badge but not verified badges', () => {
  const progress = { one: ['a', 'b'], two: ['c'] };
  const result = getAchievements(progress, [], MISSIONS);

  assert.equal(result.learningEarned, 3);
  assert.equal(result.verifiedCount, 0);
  assert.equal(result.overall.completedMissions, 2);
  assert.equal(result.overall.completedSteps, 3);
});

test('open and closed tracked PRs never award verified badges', () => {
  const result = getAchievements(
    { one: ['a', 'b'], two: ['c'] },
    [
      verifiedMerge({ status: 'open' }),
      verifiedMerge({ number: 43, status: 'closed' }),
    ],
    MISSIONS,
  );

  assert.equal(result.learningEarned, 3);
  assert.equal(result.verifiedCount, 0);
});

test('merged tracked PRs with complete evidence award a verified badge', () => {
  const result = getAchievements({}, [verifiedMerge()], MISSIONS);

  assert.equal(result.verifiedCount, 1);
  assert.equal(result.verified[0].title, 'Merged PR #42');
  assert.equal(result.verified[0].evidence.number, 42);
  assert.equal(result.verified[0].evidence.author, 'ada-lovelace');
  assert.equal(result.verified[0].evidence.url, repoUrl('/pull/42'));
});

test('verified badges require a valid repo, author, number, and verification timestamp', () => {
  const invalidEntries = [
    verifiedMerge({ repo: 'someone/other-repo' }),
    verifiedMerge({ number: 0 }),
    verifiedMerge({ author: '' }),
    verifiedMerge({ verifiedAt: '' }),
    verifiedMerge({ verifiedAt: 'not-a-date' }),
    null,
  ];

  const result = getAchievements({}, invalidEntries, MISSIONS);
  assert.equal(result.verifiedCount, 0);
  assert.deepEqual(result.verified, []);
});

test('duplicate merged PR entries are only counted once', () => {
  const result = getAchievements(
    {},
    [verifiedMerge(), verifiedMerge({ verifiedAt: '2026-12-24T09:00:00.000Z' })],
    MISSIONS,
  );
  assert.equal(result.verifiedCount, 1);
});
