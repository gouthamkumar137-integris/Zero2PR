/**
 * Shared contributor profile rules. Imported by the browser loader and by
 * scripts/validate-contributors.mjs so local checks match the site.
 */
export const CONTRIBUTOR_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 60,
  bioMin: 20,
  bioMax: 280,
  skillsMax: 8,
  skillMax: 24,
  linksMax: 4,
  urlMax: 300,
});

export const LINK_LABELS = Object.freeze({
  portfolio: 'Portfolio',
  website: 'Website',
  linkedin: 'LinkedIn',
  x: 'X',
  blog: 'Blog',
  youtube: 'YouTube',
});

export const ALLOWED_PROFILE_KEYS = Object.freeze(['name', 'github', 'bio', 'skills', 'links']);

// GitHub handles: 1–39 characters, lowercase letters/numbers, single hyphens, no trailing hyphen.
export const GITHUB_USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateContributor(input, { filename } = {}) {
  const errors = [];

  if (!isPlainObject(input)) {
    return { valid: false, errors: ['Profile must be a JSON object.'], value: null };
  }

  const unknownKeys = Object.keys(input).filter((key) => !ALLOWED_PROFILE_KEYS.includes(key));
  if (unknownKeys.length > 0) {
    errors.push(
      `Unknown field${unknownKeys.length > 1 ? 's' : ''}: ${unknownKeys.join(', ')}. Allowed fields are ${ALLOWED_PROFILE_KEYS.join(', ')}.`,
    );
  }

  const name = typeof input.name === 'string' ? input.name.trim().replace(/\s+/g, ' ') : '';
  if (!name) {
    errors.push('"name" is required.');
  } else if (name.length < CONTRIBUTOR_LIMITS.nameMin || name.length > CONTRIBUTOR_LIMITS.nameMax) {
    errors.push(
      `"name" must be between ${CONTRIBUTOR_LIMITS.nameMin} and ${CONTRIBUTOR_LIMITS.nameMax} characters.`,
    );
  }

  const github = typeof input.github === 'string' ? input.github.trim() : '';
  if (!github) {
    errors.push('"github" is required.');
  } else if (github !== github.toLowerCase()) {
    errors.push('"github" must be your lowercase GitHub username.');
  } else if (!GITHUB_USERNAME_PATTERN.test(github)) {
    errors.push(
      '"github" must be a valid GitHub username: letters and numbers, optional single hyphens, maximum 39 characters.',
    );
  }

  if (filename !== undefined) {
    const base = String(filename).split('/').pop() ?? '';
    if (!base.endsWith('.json')) {
      errors.push('Profile filename must end with ".json".');
    } else if (github && GITHUB_USERNAME_PATTERN.test(github) && base !== `${github}.json`) {
      errors.push(`Filename "${base}" must match the GitHub username: rename it to "${github}.json".`);
    }
  }

  const bio = typeof input.bio === 'string' ? input.bio.trim() : '';
  if (!bio) {
    errors.push('"bio" is required.');
  } else if (bio.length < CONTRIBUTOR_LIMITS.bioMin || bio.length > CONTRIBUTOR_LIMITS.bioMax) {
    errors.push(
      `"bio" must be between ${CONTRIBUTOR_LIMITS.bioMin} and ${CONTRIBUTOR_LIMITS.bioMax} characters.`,
    );
  }

  let skills = [];
  if (!Array.isArray(input.skills) || input.skills.length === 0) {
    errors.push('"skills" must be a non-empty array, for example ["JavaScript", "Git"].');
  } else if (input.skills.length > CONTRIBUTOR_LIMITS.skillsMax) {
    errors.push(`"skills" can contain at most ${CONTRIBUTOR_LIMITS.skillsMax} items.`);
  } else {
    const seen = new Set();
    for (const rawSkill of input.skills) {
      if (typeof rawSkill !== 'string') {
        errors.push('Every skill must be a string.');
        continue;
      }
      const skill = rawSkill.trim();
      if (!skill) {
        errors.push('Skills cannot be empty.');
      } else if (skill.length > CONTRIBUTOR_LIMITS.skillMax) {
        errors.push(`Skill "${skill}" is too long. Keep each skill to ${CONTRIBUTOR_LIMITS.skillMax} characters or fewer.`);
      } else if (seen.has(skill.toLowerCase())) {
        errors.push(`Skill "${skill}" is listed more than once.`);
      } else {
        seen.add(skill.toLowerCase());
        skills.push(skill);
      }
    }
  }

  let links = {};
  if (input.links !== undefined) {
    if (!isPlainObject(input.links)) {
      errors.push('"links" must be an object, for example { "portfolio": "https://example.com" }.');
    } else {
      const entries = Object.entries(input.links);
      if (entries.length > CONTRIBUTOR_LIMITS.linksMax) {
        errors.push(`"links" can contain at most ${CONTRIBUTOR_LIMITS.linksMax} links.`);
      }
      for (const [rawKey, rawUrl] of entries) {
        const key = rawKey.trim().toLowerCase();
        if (!Object.hasOwn(LINK_LABELS, key)) {
          errors.push(
            `Link key "${rawKey}" is not supported. Use one of: ${Object.keys(LINK_LABELS).join(', ')}.`,
          );
          continue;
        }
        if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
          errors.push(`Link "${rawKey}" must be an https URL.`);
          continue;
        }
        const candidate = rawUrl.trim();
        if (candidate.length > CONTRIBUTOR_LIMITS.urlMax) {
          errors.push(`Link "${rawKey}" is too long.`);
          continue;
        }
        try {
          const parsed = new URL(candidate);
          if (parsed.protocol !== 'https:') {
            errors.push(`Link "${rawKey}" must start with https://.`);
          } else if (parsed.username || parsed.password) {
            errors.push(`Link "${rawKey}" must not include a username or password.`);
          } else if (!parsed.hostname.includes('.')) {
            errors.push(`Link "${rawKey}" must point to a public website.`);
          } else {
            links[key] = parsed.toString();
          }
        } catch {
          errors.push(`Link "${rawKey}" is not a valid URL.`);
        }
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, value: null };
  }

  return {
    valid: true,
    errors: [],
    value: { name, github, bio, skills, links },
  };
}
