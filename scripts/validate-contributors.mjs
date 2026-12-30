#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContributor } from '../src/lib/contributorRules.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const contributorsDir = join(root, 'src', 'data', 'contributors');

let entries;
try {
  entries = readdirSync(contributorsDir, { withFileTypes: true });
} catch (error) {
  console.error(`Could not read ${relative(root, contributorsDir)}: ${error.message}`);
  process.exit(1);
}

entries.sort((a, b) => a.name.localeCompare(b.name));

let hasErrors = false;

// Only profile JSON files and the folder README belong in this directory.
for (const entry of entries) {
  const isAllowedReadme = entry.isFile() && entry.name === 'README.md';
  const isProfile = entry.isFile() && entry.name.endsWith('.json');

  if (!isAllowedReadme && !isProfile) {
    hasErrors = true;
    const path = relative(root, join(contributorsDir, entry.name));
    console.error(`✗ ${path}`);
    console.error(
      '  - Unexpected entry. Only <lowercase-github-username>.json profile files and README.md are allowed in src/data/contributors/.',
    );
  }
}

const filenames = entries
  .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
  .map((entry) => entry.name);

if (filenames.length === 0) {
  if (hasErrors) {
    console.error('\nContributor validation failed. Fix the errors above and run the command again.');
    process.exit(1);
  }
  console.log('No contributor profiles found yet. Nothing to validate.');
  process.exit(0);
}

const seenHandles = new Map();

for (const filename of filenames) {
  const filePath = join(contributorsDir, filename);
  let raw;

  try {
    raw = JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (error) {
    hasErrors = true;
    console.error(`✗ ${relative(root, filePath)}`);
    console.error(`  - Invalid JSON: ${error.message}`);
    continue;
  }

  const { valid, errors, value } = validateContributor(raw, { filename });

  if (!valid) {
    hasErrors = true;
    console.error(`✗ ${relative(root, filePath)}`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    continue;
  }

  if (seenHandles.has(value.github)) {
    hasErrors = true;
    console.error(`✗ ${relative(root, filePath)}`);
    console.error(
      `  - Duplicate GitHub username @${value.github}; already used by ${seenHandles.get(value.github)}.`,
    );
    continue;
  }

  seenHandles.set(value.github, filename);
  console.log(`✓ ${filename} (@${value.github})`);
}

if (hasErrors) {
  console.error('\nContributor validation failed. Fix the errors above and run the command again.');
  process.exit(1);
}

console.log(`\nAll ${filenames.length} contributor profile${filenames.length === 1 ? '' : 's'} valid.`);
