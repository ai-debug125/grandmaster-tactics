import { DEFAULT_PROGRESS } from './analytics';
import { ALL_DIFFICULTIES, ALL_THEMES } from './chessEngine';
import type {
  BoardTheme,
  Difficulty,
  PuzzleAttempt,
  TacticalTheme,
  UserProgress,
} from './types';

export const STORAGE_KEY = 'grandmaster_tactics_progress_v1';
export const BACKUP_VERSION = 1;

const VALID_BOARD_THEMES: ReadonlySet<string> = new Set<BoardTheme>([
  'walnut',
  'emerald',
  'slate',
  'parchment',
]);

const VALID_DIFFICULTIES: ReadonlySet<string> = new Set<Difficulty>(ALL_DIFFICULTIES);
const VALID_THEMES: ReadonlySet<string> = new Set<TacticalTheme>(ALL_THEMES);

const PROGRESS_RECOGNIZED_KEYS = [
  'rating',
  'peakRating',
  'streak',
  'bestStreak',
  'solvedIds',
  'completedTutorials',
  'attempts',
  'soundEnabled',
  'boardTheme',
] as const;

export interface ProgressBackupEnvelope {
  version: number;
  exportedAt: string;
  progress: UserProgress;
}

export type ParseBackupResult =
  | { ok: true; progress: UserProgress }
  | { ok: false; error: string };

/**
 * Sanitizes an untrusted or partial progress object into a valid `UserProgress`.
 */
export function sanitizeProgress(raw: unknown): UserProgress {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS };
  }
  const obj = raw as Partial<UserProgress>;
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Math.round(n)));

  const rating =
    typeof obj.rating === 'number' && Number.isFinite(obj.rating)
      ? clamp(obj.rating, 400, 3000)
      : DEFAULT_PROGRESS.rating;
  const peakRating =
    typeof obj.peakRating === 'number' && Number.isFinite(obj.peakRating)
      ? clamp(Math.max(rating, obj.peakRating), 400, 3000)
      : Math.max(rating, DEFAULT_PROGRESS.peakRating);
  const streak =
    typeof obj.streak === 'number' && Number.isFinite(obj.streak)
      ? clamp(obj.streak, 0, 10000)
      : 0;
  const bestStreak =
    typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak)
      ? clamp(Math.max(streak, obj.bestStreak), 0, 10000)
      : streak;

  const solvedIds = Array.isArray(obj.solvedIds)
    ? Array.from(
        new Set(
          obj.solvedIds.filter(
            (id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 128
          )
        )
      ).slice(0, 500)
    : [];

  const completedTutorials = Array.isArray(obj.completedTutorials)
    ? Array.from(
        new Set(
          obj.completedTutorials.filter(
            (id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 128
          )
        )
      ).slice(0, 100)
    : [];

  const attempts: PuzzleAttempt[] = Array.isArray(obj.attempts)
    ? (obj.attempts as unknown[])
        .filter(
          (a): a is Partial<PuzzleAttempt> =>
            Boolean(a) &&
            typeof a === 'object' &&
            typeof (a as Partial<PuzzleAttempt>).id === 'string' &&
            (a as Partial<PuzzleAttempt>).id!.length > 0 &&
            (a as Partial<PuzzleAttempt>).id!.length <= 128 &&
            typeof (a as Partial<PuzzleAttempt>).puzzleId === 'string' &&
            (a as Partial<PuzzleAttempt>).puzzleId!.length > 0 &&
            (a as Partial<PuzzleAttempt>).puzzleId!.length <= 128 &&
            typeof (a as Partial<PuzzleAttempt>).timestamp === 'number' &&
            Number.isFinite((a as Partial<PuzzleAttempt>).timestamp) &&
            (a as Partial<PuzzleAttempt>).timestamp! >= 0
        )
        .map((a): PuzzleAttempt => ({
          id: a.id!,
          puzzleId: a.puzzleId!,
          difficulty:
            typeof a.difficulty === 'string' && VALID_DIFFICULTIES.has(a.difficulty)
              ? (a.difficulty as Difficulty)
              : 'beginner',
          themes: Array.isArray(a.themes)
            ? Array.from(
                new Set(
                  a.themes.filter(
                    (t): t is TacticalTheme => typeof t === 'string' && VALID_THEMES.has(t)
                  )
                )
              ).slice(0, 12)
            : [],
          solved: Boolean(a.solved),
          hintsUsed:
            typeof a.hintsUsed === 'number' && Number.isFinite(a.hintsUsed)
              ? clamp(a.hintsUsed, 0, 100)
              : 0,
          mistakes:
            typeof a.mistakes === 'number' && Number.isFinite(a.mistakes)
              ? clamp(a.mistakes, 0, 1000)
              : 0,
          timeMs:
            typeof a.timeMs === 'number' && Number.isFinite(a.timeMs)
              ? clamp(a.timeMs, 0, 86400000)
              : 0,
          ratingBefore:
            typeof a.ratingBefore === 'number' && Number.isFinite(a.ratingBefore)
              ? clamp(a.ratingBefore, 400, 3000)
              : DEFAULT_PROGRESS.rating,
          ratingAfter:
            typeof a.ratingAfter === 'number' && Number.isFinite(a.ratingAfter)
              ? clamp(a.ratingAfter, 400, 3000)
              : DEFAULT_PROGRESS.rating,
          timestamp: Math.floor(a.timestamp!),
        }))
        .slice(-500)
    : [];

  const boardTheme: BoardTheme =
    typeof obj.boardTheme === 'string' && VALID_BOARD_THEMES.has(obj.boardTheme)
      ? (obj.boardTheme as BoardTheme)
      : DEFAULT_PROGRESS.boardTheme;

  return {
    rating,
    peakRating,
    streak,
    bestStreak,
    solvedIds,
    completedTutorials,
    attempts,
    soundEnabled:
      typeof obj.soundEnabled === 'boolean'
        ? obj.soundEnabled
        : DEFAULT_PROGRESS.soundEnabled,
    boardTheme,
    updatedAt:
      typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt >= 0
        ? Math.floor(obj.updatedAt)
        : 0,
  };
}

/**
 * Loads progress immediately from localStorage (always available offline).
 */
export function loadLocalProgress(): UserProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

/**
 * Writes progress synchronously to localStorage.
 */
export function saveLocalProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode exceptions
  }
}

/**
 * Sanitizes and persists progress synchronously to localStorage.
 */
export function saveProgress(progress: UserProgress): UserProgress {
  const sanitized = sanitizeProgress({
    ...progress,
    updatedAt: progress.updatedAt || Date.now(),
  });
  saveLocalProgress(sanitized);
  return sanitized;
}

/**
 * Resets local progress back to defaults.
 */
export function clearLocalProgress(): UserProgress {
  const fresh: UserProgress = {
    ...DEFAULT_PROGRESS,
    updatedAt: Date.now(),
  };
  saveLocalProgress(fresh);
  return fresh;
}

/**
 * Formats user progress into a portable versioned JSON backup string.
 */
export function exportProgressJson(progress: UserProgress): string {
  const envelope: ProgressBackupEnvelope = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress: sanitizeProgress(progress),
  };
  return JSON.stringify(envelope, null, 2);
}

/**
 * Triggers a browser file download of the user's JSON progress backup.
 */
export function downloadProgressBackup(progress: UserProgress): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const json = exportProgressJson(progress);
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const filename = `grandmaster-tactics-backup-${yyyy}-${mm}-${dd}.json`;

  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/**
 * Parses and validates an imported backup payload (either `{ version, exportedAt, progress }`
 * envelope or a raw `UserProgress` object) through `sanitizeProgress`.
 */
export function parseAndSanitizeBackup(rawText: string): ParseBackupResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Backup input is empty. Choose a backup file or paste valid JSON first.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'Could not read backup JSON. Make sure you selected an unmodified .json backup.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Backup must be a valid JSON object.',
    };
  }

  const record = parsed as Record<string, unknown>;
  const hasEnvelope =
    'progress' in record &&
    record.progress !== null &&
    typeof record.progress === 'object' &&
    !Array.isArray(record.progress);

  const candidate = (hasEnvelope ? record.progress : record) as Record<string, unknown>;

  const hasRecognizedField = PROGRESS_RECOGNIZED_KEYS.some((key) => key in candidate);
  if (!hasRecognizedField) {
    return {
      ok: false,
      error: 'This file does not contain Grandmaster Tactics progress data.',
    };
  }

  if ('rating' in candidate && (typeof candidate.rating !== 'number' || !Number.isFinite(candidate.rating))) {
    return {
      ok: false,
      error: 'Backup has an invalid rating value.',
    };
  }

  if ('solvedIds' in candidate && !Array.isArray(candidate.solvedIds)) {
    return {
      ok: false,
      error: 'Backup has an invalid solved puzzles list.',
    };
  }

  if ('attempts' in candidate && !Array.isArray(candidate.attempts)) {
    return {
      ok: false,
      error: 'Backup has an invalid attempt history.',
    };
  }

  if ('completedTutorials' in candidate && !Array.isArray(candidate.completedTutorials)) {
    return {
      ok: false,
      error: 'Backup has an invalid tutorials list.',
    };
  }

  const sanitized = sanitizeProgress({
    ...candidate,
    updatedAt: Date.now(),
  });

  return { ok: true, progress: sanitized };
}
