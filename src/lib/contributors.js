import { validateContributor } from './contributorRules';

/**
 * Every JSON file in src/data/contributors becomes a contributor profile.
 * Vite resolves this glob at build time, so no database or API is needed.
 * Adding a file through a merged pull request is what makes a profile appear.
 */
const modules = import.meta.glob('../data/contributors/*.json', { eager: true });

function loadContributors() {
  const profiles = [];
  const seenHandles = new Set();

  for (const [path, module] of Object.entries(modules)) {
    const filename = path.split('/').pop();
    const raw = module?.default ?? module;
    const { valid, errors, value } = validateContributor(raw, { filename });

    if (!valid) {
      console.warn(`[contributors] Skipping ${path}:\n- ${errors.join('\n- ')}`);
      continue;
    }

    if (seenHandles.has(value.github)) {
      console.warn(`[contributors] Skipping duplicate profile for @${value.github} in ${path}.`);
      continue;
    }

    seenHandles.add(value.github);
    profiles.push(value);
  }

  return profiles.sort((a, b) => a.name.localeCompare(b.name));
}

const contributors = loadContributors();

export function getContributors() {
  return contributors;
}

export function getContributor(username) {
  if (!username) return null;
  const needle = String(username).toLowerCase();
  return contributors.find((contributor) => contributor.github === needle) ?? null;
}

export function getAllSkills() {
  const skills = new Set();
  for (const contributor of contributors) {
    for (const skill of contributor.skills) {
      skills.add(skill);
    }
  }
  return [...skills].sort((a, b) => a.localeCompare(b));
}
