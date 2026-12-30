import { DIFFICULTY_LEVELS } from '../data/missions';

export function getDifficultyLabel(level) {
  return DIFFICULTY_LEVELS[level]?.label ?? 'Beginner';
}

export function getStatusMeta(status) {
  if (status === 'completed') {
    return { label: 'Completed', variant: 'moss' };
  }
  if (status === 'in-progress') {
    return { label: 'In progress', variant: 'accent' };
  }
  return { label: 'Not started', variant: 'neutral' };
}

export function getActionLabel(status) {
  if (status === 'completed') return 'Review mission';
  if (status === 'in-progress') return 'Continue mission';
  return 'Start mission';
}

export function formatMissionNumber(number) {
  return `Mission ${String(number).padStart(2, '0')}`;
}
