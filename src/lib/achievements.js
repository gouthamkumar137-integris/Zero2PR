import { REPO_SLUG } from './config.js';
import { getMissionProgress, getOverallProgress } from './progress.js';

function hasVerifiedMergeEvidence(entry) {
  return (
    entry !== null &&
    typeof entry === 'object' &&
    entry.repo === REPO_SLUG &&
    entry.status === 'merged' &&
    Number.isSafeInteger(entry.number) &&
    entry.number > 0 &&
    typeof entry.author === 'string' &&
    entry.author.length > 0 &&
    typeof entry.verifiedAt === 'string' &&
    !Number.isNaN(Date.parse(entry.verifiedAt))
  );
}

/**
 * Learning badges come from checklists saved in this browser.
 * Verified badges require a merged pull request confirmed by the GitHub API.
 * Local step completion can never unlock a verified badge.
 */
export function getAchievements(progress, trackedPrs, missions) {
  const safeProgress = progress && typeof progress === 'object' ? progress : {};
  const safeMissions = Array.isArray(missions) ? missions : [];
  const overall = getOverallProgress(safeProgress, safeMissions);

  const completedMissions = safeMissions.filter(
    (mission) => getMissionProgress(safeProgress, mission).isComplete,
  );

  const learning = [
    {
      id: 'first-step',
      title: 'First step',
      earned: overall.completedSteps > 0,
      description:
        overall.completedSteps > 0
          ? `${overall.completedSteps} learning step${overall.completedSteps === 1 ? '' : 's'} checked in this browser.`
          : 'Check off your first mission step to start.',
    },
    {
      id: 'mission-finisher',
      title: 'Mission finisher',
      earned: completedMissions.length > 0,
      description:
        completedMissions.length > 0
          ? `Completed all steps in ${completedMissions
              .map((mission) => `Mission ${String(mission.number).padStart(2, '0')}`)
              .join(', ')} locally.`
          : 'Complete every step in any one mission.',
    },
    {
      id: 'roadmap-complete',
      title: 'Roadmap complete',
      earned: overall.totalSteps > 0 && overall.completedSteps === overall.totalSteps,
      description:
        overall.totalSteps > 0
          ? `${overall.completedSteps} of ${overall.totalSteps} learning steps checked locally.`
          : 'Complete all five mission checklists.',
    },
  ];

  const verified = [];
  const seen = new Set();
  for (const entry of Array.isArray(trackedPrs) ? trackedPrs : []) {
    if (!hasVerifiedMergeEvidence(entry)) continue;
    const key = `${entry.repo}#${entry.number}`;
    if (seen.has(key)) continue;
    seen.add(key);
    verified.push({
      id: key,
      title: `Merged PR #${entry.number}`,
      description: `@${entry.author} merged a pull request into ${entry.repo}.`,
      evidence: {
        repo: entry.repo,
        number: entry.number,
        author: entry.author,
        url: entry.url,
        mergedAt: entry.mergedAt ?? null,
        verifiedAt: entry.verifiedAt,
      },
    });
  }

  verified.sort((a, b) => b.evidence.verifiedAt.localeCompare(a.evidence.verifiedAt));

  return {
    learning,
    verified,
    learningEarned: learning.filter((badge) => badge.earned).length,
    verifiedCount: verified.length,
    overall,
  };
}
