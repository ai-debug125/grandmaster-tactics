import {
  ALL_DIFFICULTIES,
  ALL_THEMES,
  DIFFICULTY_META,
  THEME_LABELS,
} from './chessEngine';
import type {
  CoachInsight,
  DailyActivity,
  Difficulty,
  DifficultyStat,
  Puzzle,
  PuzzleAttempt,
  RatingPoint,
  TacticalTheme,
  ThemeStat,
  UserProgress,
} from './types';

export const DEFAULT_PROGRESS: UserProgress = {
  rating: 1000,
  peakRating: 1000,
  streak: 0,
  bestStreak: 0,
  solvedIds: [],
  completedTutorials: [],
  attempts: [],
  soundEnabled: true,
  boardTheme: 'walnut',
  updatedAt: 0,
};

const MAX_STORED_ATTEMPTS = 500;
const MIN_RATING = 400;
const MAX_RATING = 3000;

/**
 * Elo-style tactical rating update with gentle K-factor and progressive hint/mistake scaling.
 * - Clean solves always award at least +4 rating.
 * - Assisted solves still award at least +1 rating (never penalized below 0 on a solve).
 * - Unsolved attempts apply a bounded downward adjustment (-3 to -24).
 */
export function calculateNewRating(
  currentRating: number,
  puzzleRating: number,
  solved: boolean,
  hintsUsed: number,
  mistakes: number
): number {
  const expectedScore = 1 / (1 + Math.pow(10, (puzzleRating - currentRating) / 400));
  const kFactor = 28;

  let delta: number;
  if (solved) {
    const rawGain = kFactor * (1 - expectedScore);
    const penaltyFactor = Math.max(
      0.25,
      1 - Math.max(0, hintsUsed) * 0.22 - Math.max(0, mistakes) * 0.15
    );
    const adjusted = Math.round(rawGain * penaltyFactor);
    const minGain = hintsUsed === 0 && mistakes === 0 ? 4 : 1;
    delta = Math.max(minGain, adjusted);
  } else {
    const rawLoss = Math.round(kFactor * (0 - expectedScore));
    delta = Math.max(-24, Math.min(-3, rawLoss));
  }

  return Math.max(MIN_RATING, Math.min(MAX_RATING, Math.round(currentRating + delta)));
}

/**
 * Records a completed puzzle attempt and returns the immutable next progress state,
 * the rating delta, and the newly created attempt record.
 */
export function recordPuzzleAttempt(
  progress: UserProgress,
  params: {
    puzzle: Puzzle;
    solved: boolean;
    hintsUsed: number;
    mistakes: number;
    timeMs: number;
  }
): {
  nextProgress: UserProgress;
  ratingDelta: number;
  attempt: PuzzleAttempt;
} {
  const { puzzle, solved, hintsUsed, mistakes, timeMs } = params;
  const ratingBefore = progress.rating;
  const ratingAfter = calculateNewRating(
    ratingBefore,
    puzzle.rating,
    solved,
    hintsUsed,
    mistakes
  );
  const ratingDelta = ratingAfter - ratingBefore;
  const now = Date.now();

  const safeHints = Math.min(100, Math.max(0, Math.floor(hintsUsed)));
  const safeMistakes = Math.min(1000, Math.max(0, Math.floor(mistakes)));
  const safeTimeMs = Math.min(86400000, Math.max(0, Math.round(timeMs)));

  const attempt: PuzzleAttempt = {
    id: `att_${now}_${Math.random().toString(36).slice(2, 7)}`.slice(0, 128),
    puzzleId: (puzzle.id || 'unknown').slice(0, 128),
    difficulty: puzzle.difficulty,
    themes: Array.from(new Set(puzzle.themes)).slice(0, 12),
    solved,
    hintsUsed: safeHints,
    mistakes: safeMistakes,
    timeMs: safeTimeMs,
    ratingBefore,
    ratingAfter,
    timestamp: now,
  };

  const nextStreak = solved ? progress.streak + 1 : 0;
  const nextBestStreak = Math.max(progress.bestStreak, nextStreak);
  const nextPeakRating = Math.max(progress.peakRating, ratingAfter);

  const solvedSet = new Set(progress.solvedIds);
  if (solved) {
    solvedSet.add(puzzle.id);
  }

  const nextAttempts = [...progress.attempts, attempt].slice(-MAX_STORED_ATTEMPTS);

  const nextProgress: UserProgress = {
    ...progress,
    rating: ratingAfter,
    peakRating: nextPeakRating,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    solvedIds: Array.from(solvedSet),
    attempts: nextAttempts,
    updatedAt: now,
  };

  return { nextProgress, ratingDelta, attempt };
}

/**
 * Computes accuracy %, solve count, attempt count, and average solve time per tactical motif.
 */
export function computeThemeStats(attempts: PuzzleAttempt[]): ThemeStat[] {
  const buckets = new Map<
    TacticalTheme,
    { attempts: number; solved: number; totalTimeMs: number; totalHints: number }
  >();

  for (const theme of ALL_THEMES) {
    buckets.set(theme, { attempts: 0, solved: 0, totalTimeMs: 0, totalHints: 0 });
  }

  for (const attempt of attempts) {
    for (const theme of attempt.themes) {
      const entry = buckets.get(theme);
      if (!entry) continue;
      entry.attempts += 1;
      if (attempt.solved) entry.solved += 1;
      entry.totalTimeMs += attempt.timeMs;
      entry.totalHints += attempt.hintsUsed;
    }
  }

  return ALL_THEMES.map((theme) => {
    const entry = buckets.get(theme)!;
    const accuracy =
      entry.attempts > 0 ? Math.round((entry.solved / entry.attempts) * 100) : 0;
    const avgTimeMs =
      entry.attempts > 0 ? Math.round(entry.totalTimeMs / entry.attempts) : 0;

    return {
      theme,
      label: THEME_LABELS[theme],
      attempts: entry.attempts,
      solved: entry.solved,
      accuracy,
      avgTimeMs,
      totalHints: entry.totalHints,
    };
  });
}

/**
 * Computes unique completion and attempt accuracy across all 4 difficulty tiers.
 */
export function computeDifficultyStats(
  attempts: PuzzleAttempt[],
  solvedIds: string[],
  puzzles: Puzzle[]
): DifficultyStat[] {
  const solvedSet = new Set(solvedIds);

  return ALL_DIFFICULTIES.map((difficulty) => {
    const tierPuzzles = puzzles.filter((p) => p.difficulty === difficulty);
    const solvedUnique = tierPuzzles.filter((p) => solvedSet.has(p.id)).length;
    const tierAttempts = attempts.filter((a) => a.difficulty === difficulty);
    const solvedAttempts = tierAttempts.filter((a) => a.solved).length;

    const completionPct =
      tierPuzzles.length > 0
        ? Math.round((solvedUnique / tierPuzzles.length) * 100)
        : 0;
    const accuracy =
      tierAttempts.length > 0
        ? Math.round((solvedAttempts / tierAttempts.length) * 100)
        : 0;

    return {
      difficulty,
      label: DIFFICULTY_META[difficulty].label,
      range: DIFFICULTY_META[difficulty].range,
      totalPuzzles: tierPuzzles.length,
      solvedUnique,
      completionPct,
      attempts: tierAttempts.length,
      solvedAttempts,
      accuracy,
    };
  });
}

/**
 * Produces a chronological, chart-ready rating progression series.
 */
export function computeRatingHistory(
  attempts: PuzzleAttempt[],
  initialRating = DEFAULT_PROGRESS.rating
): RatingPoint[] {
  const sorted = [...attempts].sort((a, b) => a.timestamp - b.timestamp);

  if (sorted.length === 0) {
    return [
      {
        index: 0,
        label: 'Start',
        rating: initialRating,
        solved: true,
        difficulty: 'beginner',
        timestamp: Date.now(),
      },
    ];
  }

  const points: RatingPoint[] = [
    {
      index: 0,
      label: 'Start',
      rating: sorted[0].ratingBefore,
      solved: true,
      difficulty: sorted[0].difficulty,
      timestamp: Math.max(0, sorted[0].timestamp - 1000),
    },
  ];

  sorted.forEach((att, idx) => {
    points.push({
      index: idx + 1,
      label: `#${idx + 1}`,
      rating: att.ratingAfter,
      solved: att.solved,
      difficulty: att.difficulty,
      timestamp: att.timestamp,
    });
  });

  return points;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Aggregates attempt and solve counts over the last `days` calendar days (default 14).
 */
export function computeActivityByDay(
  attempts: PuzzleAttempt[],
  days = 14
): DailyActivity[] {
  const safeDays = Math.max(1, Math.min(90, Math.floor(days)));
  const byKey = new Map<string, { attempts: number; solved: number }>();

  for (const att of attempts) {
    const key = toLocalDateKey(new Date(att.timestamp));
    const bucket = byKey.get(key) ?? { attempts: 0, solved: 0 };
    bucket.attempts += 1;
    if (att.solved) bucket.solved += 1;
    byKey.set(key, bucket);
  }

  const result: DailyActivity[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let offset = safeDays - 1; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dateKey = toLocalDateKey(d);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const bucket = byKey.get(dateKey) ?? { attempts: 0, solved: 0 };
    const accuracy =
      bucket.attempts > 0 ? Math.round((bucket.solved / bucket.attempts) * 100) : 0;

    result.push({
      dateKey,
      label,
      attempts: bucket.attempts,
      solved: bucket.solved,
      accuracy,
    });
  }

  return result;
}

/**
 * Formats milliseconds into a compact human-readable duration (e.g. "12.4s", "1m 18s").
 */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0s';
  const totalSec = ms / 1000;
  if (totalSec < 60) {
    return totalSec < 10 ? `${totalSec.toFixed(1)}s` : `${Math.round(totalSec)}s`;
  }
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

/**
 * Selects an adaptive or next-unsolved puzzle matching the user's current rating and filters.
 */
export function getRecommendedNextPuzzle(
  puzzles: Puzzle[],
  progress: UserProgress,
  options?: {
    difficulty?: Difficulty | 'all';
    theme?: TacticalTheme | 'all';
    excludeId?: string;
  }
): Puzzle | null {
  const solvedSet = new Set(progress.solvedIds);
  const diff = options?.difficulty ?? 'all';
  const theme = options?.theme ?? 'all';
  const excludeId = options?.excludeId;

  const filtered = puzzles.filter((p) => {
    if (diff !== 'all' && p.difficulty !== diff) return false;
    if (theme !== 'all' && !p.themes.includes(theme)) return false;
    return true;
  });

  if (filtered.length === 0) return null;

  const unsolved = filtered.filter((p) => !solvedSet.has(p.id) && p.id !== excludeId);
  const pool =
    unsolved.length > 0
      ? unsolved
      : filtered.filter((p) => p.id !== excludeId);

  const finalPool = pool.length > 0 ? pool : filtered;

  // Sort by closeness to the player's current tactical rating
  return [...finalPool].sort(
    (a, b) => Math.abs(a.rating - progress.rating) - Math.abs(b.rating - progress.rating)
  )[0];
}

/**
 * Generates 3–4 natural-language coaching insights tailored to the user's real history.
 */
export function generateCoachInsights(
  progress: UserProgress,
  puzzles: Puzzle[]
): CoachInsight[] {
  const { attempts, solvedIds, streak, bestStreak, rating, peakRating } = progress;

  if (attempts.length === 0) {
    return [
      {
        id: 'welcome-start',
        kind: 'milestone',
        title: 'Begin Your Tactical Calibration',
        body: `Your baseline tactical rating starts at ${rating}. Solve your first few Beginner puzzles to unlock personalized motif analysis and rating curves.`,
        actionTheme: 'fork',
        actionLabel: 'Start with Forks',
      },
      {
        id: 'welcome-method',
        kind: 'speed',
        title: 'Checks, Captures, Threats',
        body: 'Before touching a piece, scan every forcing check, every capture, and every undefended target. Most tactical wins hide in those first three candidate moves.',
      },
      {
        id: 'welcome-tutorials',
        kind: 'weakness',
        title: 'Build Pattern Recognition First',
        body: 'Interactive tutorials walk through pins, skewers, back-rank mates, and deflections with visual board arrows so patterns click automatically under pressure.',
        actionTheme: 'pin',
        actionLabel: 'Practice Pins',
      },
    ];
  }

  const insights: CoachInsight[] = [];
  const themeStats = computeThemeStats(attempts);
  const practicedThemes = themeStats.filter((t) => t.attempts > 0);

  // 1. Strongest tactical motif
  if (practicedThemes.length > 0) {
    const strongest = [...practicedThemes].sort((a, b) => {
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return b.attempts - a.attempts;
    })[0];

    insights.push({
      id: 'strongest-motif',
      kind: 'strength',
      title: `Sharpest Weapon: ${strongest.label}`,
      body: `You're hitting ${strongest.accuracy}% accuracy across ${strongest.attempts} ${strongest.label.toLowerCase()} ${strongest.attempts === 1 ? 'puzzle' : 'puzzles'} (avg ${formatDuration(strongest.avgTimeMs)}). Your pattern eye for this motif is paying real dividends.`,
    });
  }

  // 2. Weakest motif or next unexplored motif
  const weakestCandidates = practicedThemes.filter(
    (t) => t.accuracy < 85 || t.totalHints > 0
  );
  if (weakestCandidates.length > 0) {
    const weakest = [...weakestCandidates].sort((a, b) => {
      if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
      return b.attempts - a.attempts;
    })[0];

    insights.push({
      id: 'weakest-motif',
      kind: 'weakness',
      title: `Priority Focus: ${weakest.label}`,
      body: `Your accuracy dips to ${weakest.accuracy}% on ${weakest.label.toLowerCase()} tactics. Reviewing the ${weakest.label} tutorial and drilling 3–5 focused puzzles will tighten this gap quickly.`,
      actionTheme: weakest.theme,
      actionLabel: `Train ${weakest.label}`,
    });
  } else {
    const unpracticed = themeStats.find((t) => t.attempts === 0);
    if (unpracticed) {
      insights.push({
        id: 'explore-motif',
        kind: 'weakness',
        title: `Next Motif to Unlock: ${unpracticed.label}`,
        body: `You've crushed every tactical motif you've tried so far. Expand your repertoire by tackling ${unpracticed.label} puzzles next.`,
        actionTheme: unpracticed.theme,
        actionLabel: `Try ${unpracticed.label}`,
      });
    }
  }

  // 3. Speed & accuracy discipline insight
  const totalAttempts = attempts.length;
  const totalSolved = attempts.filter((a) => a.solved).length;
  const overallAcc = Math.round((totalSolved / totalAttempts) * 100);
  const cleanSolves = attempts.filter(
    (a) => a.solved && a.mistakes === 0 && a.hintsUsed === 0
  ).length;
  const avgTimeMs = Math.round(
    attempts.reduce((sum, a) => sum + a.timeMs, 0) / totalAttempts
  );

  if (avgTimeMs < 14000 && overallAcc < 75) {
    insights.push({
      id: 'speed-discipline',
      kind: 'speed',
      title: 'Slow Down on the First Move',
      body: `You move quickly (${formatDuration(avgTimeMs)} average), but your accuracy is ${overallAcc}%. Pause for 5 extra seconds to check the opponent's strongest reply before committing.`,
    });
  } else {
    const cleanRate = Math.round((cleanSolves / totalAttempts) * 100);
    insights.push({
      id: 'speed-precision',
      kind: 'speed',
      title: 'Calculated Tactical Rhythm',
      body: `You average ${formatDuration(avgTimeMs)} per puzzle with ${overallAcc}% solve accuracy and ${cleanRate}% spotless first-try solves (no hints or slips).`,
    });
  }

  // 4. Streak & mastery milestone insight
  const remainingCount = Math.max(0, puzzles.length - solvedIds.length);
  if (streak >= 3) {
    insights.push({
      id: 'streak-hot',
      kind: 'streak',
      title: `${streak}-Puzzle Hot Streak`,
      body: `You're locked in at ${rating} rating (peak ${peakRating}), with a best streak of ${bestStreak}. Keep verifying forcing lines to push even higher!`,
    });
  } else {
    const nextTierTarget =
      rating < 1150 ? 1150 : rating < 1550 ? 1550 : rating < 1950 ? 1950 : 2200;
    const ptsAway = Math.max(0, nextTierTarget - rating);
    insights.push({
      id: 'milestone-progress',
      kind: 'milestone',
      title:
        ptsAway > 0
          ? `${ptsAway} Points to ${nextTierTarget}`
          : 'Master-Level Form',
      body:
        remainingCount > 0
          ? `You've conquered ${solvedIds.length} of ${puzzles.length} unique puzzles (best streak: ${bestStreak}). Clean solves on higher-rated puzzles accelerate your climb.`
          : `Remarkable! You've solved all ${puzzles.length} unique puzzles in the collection (peak rating ${peakRating}). Replay tougher motifs to keep your calculation razor-sharp.`,
    });
  }

  return insights.slice(0, 4);
}
