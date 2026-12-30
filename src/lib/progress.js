import { useSyncExternalStore } from 'react';

export const PROGRESS_STORAGE_KEY = 'contribquest:progress:v1';

const listeners = new Set();

function sanitizeProgress(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};

  const clean = {};
  for (const [missionId, stepIds] of Object.entries(raw)) {
    if (!Array.isArray(stepIds)) continue;
    const unique = [...new Set(stepIds.filter((id) => typeof id === 'string'))];
    if (unique.length > 0) clean[missionId] = unique;
  }
  return clean;
}

function readProgress() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return {};
  }
}

function emit() {
  for (const listener of [...listeners]) {
    listener();
  }
}

let snapshot = readProgress();

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== PROGRESS_STORAGE_KEY) return;
    snapshot = readProgress();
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

function writeProgress(next) {
  snapshot = next;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode, quota). Progress still works for this visit.
  }
  emit();
}

export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function setStepComplete(missionId, stepId, isComplete) {
  const current = new Set(snapshot[missionId] ?? []);
  const alreadyComplete = current.has(stepId);

  if (alreadyComplete === isComplete) return;

  if (isComplete) {
    current.add(stepId);
  } else {
    current.delete(stepId);
  }

  const next = { ...snapshot };
  if (current.size === 0) {
    delete next[missionId];
  } else {
    next[missionId] = [...current];
  }
  writeProgress(next);
}

export function toggleStep(missionId, stepId) {
  const current = snapshot[missionId] ?? [];
  setStepComplete(missionId, stepId, !current.includes(stepId));
}

export function resetMissionProgress(missionId) {
  if (!snapshot[missionId]) return;
  const next = { ...snapshot };
  delete next[missionId];
  writeProgress(next);
}

export function getMissionProgress(progress, mission) {
  const totalSteps = mission.steps.length;
  const completedIds = new Set(progress[mission.id] ?? []);
  const completedCount = mission.steps.reduce(
    (count, step) => count + (completedIds.has(step.id) ? 1 : 0),
    0,
  );
  const percent = totalSteps === 0 ? 0 : Math.round((completedCount / totalSteps) * 100);

  let status = 'not-started';
  if (totalSteps > 0 && completedCount === totalSteps) {
    status = 'completed';
  } else if (completedCount > 0) {
    status = 'in-progress';
  }

  return {
    completedCount,
    totalSteps,
    percent,
    status,
    isComplete: status === 'completed',
    isStarted: completedCount > 0,
  };
}

export function getOverallProgress(progress, missions) {
  let completedMissions = 0;
  let completedSteps = 0;
  let totalSteps = 0;

  for (const mission of missions) {
    const missionProgress = getMissionProgress(progress, mission);
    if (missionProgress.isComplete) completedMissions += 1;
    completedSteps += missionProgress.completedCount;
    totalSteps += missionProgress.totalSteps;
  }

  return {
    completedMissions,
    totalMissions: missions.length,
    completedSteps,
    totalSteps,
    percent: totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100),
  };
}
