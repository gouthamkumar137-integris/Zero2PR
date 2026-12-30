import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateContributor } from '../src/lib/contributorRules.js';

const template = JSON.parse(
  readFileSync(new URL('../docs/contributor-template.json', import.meta.url), 'utf8'),
);

test('the repository template is a valid profile for its example username', () => {
  const result = validateContributor(template, { filename: 'ada-lovelace.json' });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.value.github, 'ada-lovelace');
  assert.deepEqual(result.value.links, { portfolio: 'https://example.com/' });
});

test('links are optional and values are trimmed', () => {
  const result = validateContributor(
    {
      name: '  Ada   Lovelace ',
      github: 'ada-lovelace',
      bio: '  A beginner learning open source by making real contributions.  ',
      skills: [' JavaScript ', 'Git'],
    },
    { filename: 'ada-lovelace.json' },
  );

  assert.equal(result.valid, true);
  assert.equal(result.value.name, 'Ada Lovelace');
  assert.equal(result.value.bio, 'A beginner learning open source by making real contributions.');
  assert.deepEqual(result.value.skills, ['JavaScript', 'Git']);
  assert.deepEqual(result.value.links, {});
});

test('filename must match the lowercase GitHub username', () => {
  const wrongFilename = validateContributor(template, { filename: 'someone-else.json' });
  assert.equal(wrongFilename.valid, false);
  assert.match(wrongFilename.errors.join(' '), /must match the GitHub username/);

  const uppercase = validateContributor(
    { ...template, github: 'Ada-Lovelace' },
    { filename: 'ada-lovelace.json' },
  );
  assert.equal(uppercase.valid, false);
  assert.match(uppercase.errors.join(' '), /lowercase GitHub username/);
});

test('required fields, unknown fields, and length limits are enforced', () => {
  const cases = [
    [{ ...template, email: 'ada@example.com' }, 'Unknown field: email'],
    [{ ...template, skills: [] }, '"skills" must be a non-empty array'],
    [{ ...template, skills: ['Git', 'git'] }, 'listed more than once'],
    [{ ...template, skills: ['a'.repeat(25)] }, 'too long'],
    [{ ...template, bio: 'too short' }, 'between 20 and 280 characters'],
    [{ ...template, name: 'A' }, 'between 2 and 60 characters'],
    [{ ...template, github: '-ada' }, 'valid GitHub username'],
    [{ ...template, links: { portfolio: 'http://example.com' } }, 'must start with https://'],
    [{ ...template, links: { portfolio: 'javascript:alert(1)' } }, 'must start with https://'],
    [{ ...template, links: { mastodon: 'https://example.com' } }, 'not supported'],
    [
      {
        ...template,
        links: {
          portfolio: 'https://example.com',
          website: 'https://example.org',
          linkedin: 'https://linkedin.com/in/example',
          x: 'https://x.com/example',
          blog: 'https://blog.example.com',
        },
      },
      'at most 4 links',
    ],
  ];

  for (const [input, expectedError] of cases) {
    const result = validateContributor(input, { filename: 'ada-lovelace.json' });
    assert.equal(result.valid, false, `expected failure for: ${expectedError}`);
    assert.match(result.errors.join(' '), new RegExp(expectedError.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});
