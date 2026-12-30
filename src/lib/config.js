export const SITE_NAME = 'ContribQuest';

/**
 * Single source of truth for every GitHub link in the app.
 * Update these values if the repository is renamed or its default branch changes.
 */
export const REPOSITORY = Object.freeze({
  owner: 'gouthamkumar137-integris',
  name: 'Zero2PR',
  defaultBranch: 'master',
});

export const REPO_SLUG = `${REPOSITORY.owner}/${REPOSITORY.name}`;

export function repoUrl(path = '') {
  return `https://github.com/${REPO_SLUG}${path}`;
}

export function repoBlobUrl(path) {
  return repoUrl(`/blob/${REPOSITORY.defaultBranch}/${path}`);
}

export function repoTreeUrl(path) {
  return repoUrl(`/tree/${REPOSITORY.defaultBranch}/${path}`);
}

export function newIssueUrl(template) {
  return repoUrl(`/issues/new?template=${encodeURIComponent(template)}`);
}

export function githubProfileUrl(username) {
  return `https://github.com/${encodeURIComponent(username)}`;
}

export function githubAvatarUrl(username, size = 240) {
  return `https://github.com/${encodeURIComponent(username)}.png?size=${size}`;
}
