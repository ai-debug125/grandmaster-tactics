import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Target,
  Flame,
  Trophy,
  Sparkles,
  ArrowRight,
  Clock,
  Award,
  CheckCircle2,
  Activity,
  Swords,
} from 'lucide-react';
import type { Difficulty, Puzzle, TacticalTheme, TutorialLesson, UserProgress } from '../lib/types';
import {
  computeActivityByDay,
  computeDifficultyStats,
  computeRatingHistory,
  computeThemeStats,
  formatDuration,
  generateCoachInsights,
} from '../lib/analytics';

interface AnalyticsViewProps {
  progress: UserProgress;
  puzzles: Puzzle[];
  tutorials: TutorialLesson[];
  onPracticeTheme: (theme: TacticalTheme) => void;
  onPracticeDifficulty: (difficulty: Difficulty) => void;
  onStartPuzzles: () => void;
}

const INSIGHT_STYLES = {
  strength: {
    border: 'border-emerald-400/30',
    bg: 'bg-emerald-500/[0.08]',
    badge: 'text-emerald-300',
    label: 'Strength',
  },
  weakness: {
    border: 'border-rose-400/30',
    bg: 'bg-rose-500/[0.08]',
    badge: 'text-rose-300',
    label: 'Focus Area',
  },
  speed: {
    border: 'border-sky-400/30',
    bg: 'bg-sky-500/[0.08]',
    badge: 'text-sky-300',
    label: 'Calculation Rhythm',
  },
  streak: {
    border: 'border-amber-400/35',
    bg: 'bg-amber-500/[0.09]',
    badge: 'text-amber-300',
    label: 'Momentum',
  },
  milestone: {
    border: 'border-[#d4a259]/35',
    bg: 'bg-[#d4a259]/[0.09]',
    badge: 'text-[#e6ba74]',
    label: 'Milestone',
  },
} as const;

const DIFF_RING_COLOR: Record<Difficulty, string> = {
  beginner: '#34d399',
  intermediate: '#38bdf8',
  advanced: '#f5b951',
  master: '#fb7185',
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  progress,
  puzzles,
  tutorials,
  onPracticeTheme,
  onPracticeDifficulty,
  onStartPuzzles,
}) => {
  const [hoveredRatingIdx, setHoveredRatingIdx] = useState<number | null>(null);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  const ratingHistory = useMemo(
    () => computeRatingHistory(progress.attempts),
    [progress.attempts]
  );
  const themeStats = useMemo(
    () => computeThemeStats(progress.attempts),
    [progress.attempts]
  );
  const difficultyStats = useMemo(
    () => computeDifficultyStats(progress.attempts, progress.solvedIds, puzzles),
    [progress.attempts, progress.solvedIds, puzzles]
  );
  const dailyActivity = useMemo(
    () => computeActivityByDay(progress.attempts, 14),
    [progress.attempts]
  );
  const coachInsights = useMemo(
    () => generateCoachInsights(progress, puzzles),
    [progress, puzzles]
  );

  // Aggregate KPI metrics
  const totalAttempts = progress.attempts.length;
  const totalSolvedAttempts = progress.attempts.filter((a) => a.solved).length;
  const accuracyPct =
    totalAttempts > 0 ? Math.round((totalSolvedAttempts / totalAttempts) * 100) : 0;
  const cleanSolves = progress.attempts.filter(
    (a) => a.solved && a.hintsUsed === 0 && a.mistakes === 0
  ).length;
  const avgSolveMs =
    totalAttempts > 0
      ? Math.round(progress.attempts.reduce((s, a) => s + a.timeMs, 0) / totalAttempts)
      : 0;

  // Rating Chart Geometry (SVG viewBox 600 x 210)
  const chartW = 600;
  const chartH = 210;
  const padL = 46;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const { minR, maxR, points, linePath, areaPath, yTicks } = useMemo(() => {
    const ratings = ratingHistory.map((p) => p.rating);
    const rawMin = Math.min(...ratings, 950);
    const rawMax = Math.max(...ratings, 1050);
    const padSpan = Math.max(40, Math.round((rawMax - rawMin) * 0.2));
    const minVal = Math.floor((rawMin - padSpan) / 25) * 25;
    const maxVal = Math.ceil((rawMax + padSpan) / 25) * 25;
    const span = Math.max(50, maxVal - minVal);

    const pts = ratingHistory.map((pt, i) => {
      const x =
        ratingHistory.length === 1
          ? padL + innerW / 2
          : padL + (i / (ratingHistory.length - 1)) * innerW;
      const y = padT + innerH - ((pt.rating - minVal) / span) * innerH;
      return { ...pt, x, y };
    });

    // Smooth cubic bezier path
    let dLine = '';
    if (pts.length === 1) {
      dLine = `M ${padL} ${pts[0].y} L ${padL + innerW} ${pts[0].y}`;
    } else if (pts.length > 1) {
      dLine = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const curr = pts[i];
        const next = pts[i + 1];
        const cpx = (curr.x + next.x) / 2;
        dLine += ` C ${cpx} ${curr.y}, ${cpx} ${next.y}, ${next.x} ${next.y}`;
      }
    }

    const baseY = padT + innerH;
    const dArea =
      pts.length > 1
        ? `${dLine} L ${pts[pts.length - 1].x} ${baseY} L ${pts[0].x} ${baseY} Z`
        : '';

    const ticks = [0, 0.33, 0.66, 1].map((t) => {
      const val = Math.round(minVal + t * span);
      const y = padT + innerH - t * innerH;
      return { val, y };
    });

    return {
      minR: minVal,
      maxR: maxVal,
      points: pts,
      linePath: dLine,
      areaPath: dArea,
      yTicks: ticks,
    };
  }, [ratingHistory, innerW, innerH]);

  const activeRatingPoint =
    hoveredRatingIdx !== null ? points[hoveredRatingIdx] : points[points.length - 1];

  // Sort themes: practiced first (lowest accuracy first to spotlight priorities, or highest?), let's sort practiced by accuracy desc, unpracticed after
  const sortedThemes = useMemo(() => {
    return [...themeStats].sort((a, b) => {
      if (a.attempts > 0 && b.attempts === 0) return -1;
      if (a.attempts === 0 && b.attempts > 0) return 1;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return b.attempts - a.attempts;
    });
  }, [themeStats]);

  const maxDailyAttempts = useMemo(
    () => Math.max(4, ...dailyActivity.map((d) => d.attempts)),
    [dailyActivity]
  );

  const activeDay =
    hoveredDayIdx !== null
      ? dailyActivity[hoveredDayIdx]
      : dailyActivity[dailyActivity.length - 1];

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
            Performance Analytics
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#f5f2eb]">
            Tactical Progress &amp; Insights
          </h1>
        </div>
        {totalAttempts === 0 && (
          <button
            type="button"
            onClick={onStartPuzzles}
            className="inline-flex items-center gap-2 rounded-xl bg-[#d4a259] hover:bg-[#e6ba74] text-[#0f1218] font-semibold text-sm px-4 py-2.5 min-h-[44px]"
          >
            <Swords className="h-4 w-4" />
            <span>Solve Your First Puzzle</span>
          </button>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="study-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#a1a8b8]">Tactical Rating</span>
            <TrendingUp className="h-4 w-4 text-[#d4a259]" />
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold text-[#f5f2eb]">
            {progress.rating}
          </div>
          <p className="text-xs text-[#9aa2b3]">
            Peak: <span className="font-mono-code text-[#e6ba74] font-semibold">{progress.peakRating}</span>
          </p>
        </div>

        <div className="study-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#a1a8b8]">Solve Accuracy</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold text-[#f5f2eb]">
            {totalAttempts > 0 ? `${accuracyPct}%` : '—'}
          </div>
          <p className="text-xs text-[#9aa2b3]">
            {totalAttempts > 0 ? `${totalSolvedAttempts}/${totalAttempts} attempts` : 'No attempts yet'}
          </p>
        </div>

        <div className="study-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#a1a8b8]">Solve Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold text-[#f5f2eb]">
            {progress.streak}
          </div>
          <p className="text-xs text-[#9aa2b3]">
            Best streak: <span className="font-mono-code text-amber-300 font-semibold">{progress.bestStreak}</span>
          </p>
        </div>

        <div className="study-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#a1a8b8]">Library Mastery</span>
            <Trophy className="h-4 w-4 text-sky-400" />
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold text-[#f5f2eb]">
            {progress.solvedIds.length}
            <span className="text-base font-normal text-[#8e96a8]">/{puzzles.length}</span>
          </div>
          <p className="text-xs text-[#9aa2b3]">
            {progress.completedTutorials.length}/{tutorials.length} tutorials done
          </p>
        </div>
      </div>

      {/* Coach Insights Section */}
      <section className="study-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#d4a259]" />
            <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb]">
              Coach&apos;s Analysis
            </h2>
          </div>
          <span className="text-xs text-[#9aa2b3]">Updated live after every puzzle</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {coachInsights.map((insight) => {
            const style = INSIGHT_STYLES[insight.kind];
            return (
              <div
                key={insight.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${style.border} ${style.bg}`}
              >
                <div className="space-y-1">
                  <span className={`text-[11px] font-semibold uppercase tracking-wider ${style.badge}`}>
                    {style.label}
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-[#f5f2eb]">
                    {insight.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#ddd8cd] leading-relaxed">
                    {insight.body}
                  </p>
                </div>

                {insight.actionTheme && (
                  <button
                    type="button"
                    onClick={() => onPracticeTheme(insight.actionTheme!)}
                    className="self-start inline-flex items-center gap-1.5 rounded-lg bg-[#0f1218]/75 hover:bg-[#0f1218] border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#e6ba74] min-h-[36px] transition-colors"
                  >
                    <span>{insight.actionLabel ?? 'Train Motif'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Charts Row 1: Rating Progression + 14-Day Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Rating Progression Area Chart */}
        <section className="study-card rounded-2xl p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb]">
                Rating Progression
              </h2>
              <p className="text-xs text-[#9aa2b3]">
                Range {minR}–{maxR} &middot; Tap or hover points to inspect
              </p>
            </div>
            {activeRatingPoint && (
              <div className="rounded-xl bg-[#0f1218]/80 border border-white/10 px-3 py-1.5 text-right">
                <span className="font-mono-code text-sm font-bold text-[#e6ba74] block leading-tight">
                  {activeRatingPoint.rating}
                </span>
                <span className="text-[11px] text-[#9aa2b3]">
                  {activeRatingPoint.label} &middot;{' '}
                  {activeRatingPoint.index === 0
                    ? 'Baseline'
                    : activeRatingPoint.solved
                      ? 'Solved'
                      : 'Missed'}
                </span>
              </div>
            )}
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto"
              role="img"
              aria-label="Rating progression chart"
            >
              <defs>
                <linearGradient id="ratingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4a259" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#d4a259" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y Labels */}
              {yTicks.map((tick, i) => (
                <g key={i}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="rgba(245, 242, 235, 0.08)"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={padL - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    fill="#8f97a8"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tick.val}
                  </text>
                </g>
              ))}

              {/* Gradient Area */}
              {areaPath && <path d={areaPath} fill="url(#ratingAreaGrad)" />}

              {/* Main Curve */}
              <path
                d={linePath}
                fill="none"
                stroke="#d4a259"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={points.length === 1 ? '6 5' : undefined}
              />

              {/* Interactive Milestone Dots */}
              {points.map((pt, i) => {
                const isFocused =
                  hoveredRatingIdx === i ||
                  (hoveredRatingIdx === null && i === points.length - 1);
                const dotColor =
                  pt.index === 0 ? '#d4a259' : pt.solved ? '#34d399' : '#fb7185';
                return (
                  <g
                    key={pt.index}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredRatingIdx(i)}
                    onClick={() => setHoveredRatingIdx(i)}
                  >
                    {/* Generous invisible hit circle for mobile tapping */}
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    {isFocused && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="8"
                        fill={dotColor}
                        opacity="0.24"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isFocused ? 5 : points.length > 25 ? 2.5 : 3.8}
                      fill={dotColor}
                      stroke="#0f1218"
                      strokeWidth="1.8"
                    />
                  </g>
                );
              })}

              {/* X-axis end labels */}
              <text
                x={padL}
                y={chartH - 6}
                fill="#8f97a8"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {points[0]?.label ?? 'Start'}
              </text>
              {points.length > 1 && (
                <text
                  x={chartW - padR}
                  y={chartH - 6}
                  textAnchor="end"
                  fill="#8f97a8"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {points[points.length - 1].label}
                </text>
              )}
            </svg>
          </div>

          {totalAttempts === 0 && (
            <p className="text-xs text-center text-[#9aa2b3] bg-white/[0.03] rounded-xl py-2.5 px-3 border border-white/[0.06]">
              Your climb starts at 1000. Complete puzzles to watch your rating curve take shape.
            </p>
          )}
        </section>

        {/* 14-Day Activity & Speed Breakdown */}
        <section className="study-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb]">
                14-Day Activity
              </h2>
              <p className="text-xs text-[#9aa2b3]">Daily puzzles solved vs. missed</p>
            </div>
            {activeDay && (
              <div className="rounded-xl bg-[#0f1218]/80 border border-white/10 px-2.5 py-1.5 text-right">
                <span className="text-[11px] font-semibold text-[#f5f2eb] block leading-tight">
                  {activeDay.label}
                </span>
                <span className="font-mono-code text-[11px] text-emerald-300">
                  {activeDay.solved}/{activeDay.attempts} solved
                </span>
              </div>
            )}
          </div>

          {/* 14-day SVG Bar Chart */}
          <div className="w-full">
            <svg
              viewBox="0 0 420 140"
              className="w-full h-auto"
              role="img"
              aria-label="14-day puzzle activity chart"
            >
              {dailyActivity.map((day, idx) => {
                const slotW = 420 / 14;
                const barW = 16;
                const x = idx * slotW + (slotW - barW) / 2;
                const maxBarH = 100;
                const totalH =
                  day.attempts > 0
                    ? Math.max(8, (day.attempts / maxDailyAttempts) * maxBarH)
                    : 4;
                const solvedH =
                  day.attempts > 0 ? (day.solved / day.attempts) * totalH : 0;
                const missedH = totalH - solvedH;
                const baseY = 114;
                const isSelected = hoveredDayIdx === idx;

                return (
                  <g
                    key={day.dateKey}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onClick={() => setHoveredDayIdx(idx)}
                  >
                    <rect
                      x={idx * slotW}
                      y={8}
                      width={slotW}
                      height={128}
                      fill={isSelected ? 'rgba(212,162,89,0.08)' : 'transparent'}
                      rx="4"
                    />
                    {day.attempts === 0 ? (
                      <rect
                        x={x}
                        y={baseY - 4}
                        width={barW}
                        height={4}
                        rx="2"
                        fill="rgba(245,242,235,0.12)"
                      />
                    ) : (
                      <>
                        {missedH > 0 && (
                          <rect
                            x={x}
                            y={baseY - totalH}
                            width={barW}
                            height={missedH}
                            rx="3"
                            fill="#fb7185"
                            opacity="0.82"
                          />
                        )}
                        {solvedH > 0 && (
                          <rect
                            x={x}
                            y={baseY - solvedH}
                            width={barW}
                            height={solvedH}
                            rx="3"
                            fill="#34d399"
                          />
                        )}
                      </>
                    )}
                    {(idx === 0 || idx === 6 || idx === 13) && (
                      <text
                        x={x + barW / 2}
                        y={132}
                        textAnchor="middle"
                        fill="#8f97a8"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {day.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Speed & Precision Footer */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/[0.07]">
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-sky-400 shrink-0" />
              <div>
                <span className="font-mono-code text-sm font-bold text-[#f5f2eb] block">
                  {totalAttempts > 0 ? formatDuration(avgSolveMs) : '—'}
                </span>
                <span className="text-[11px] text-[#9aa2b3]">Avg Solve Speed</span>
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 flex items-center gap-2.5">
              <Award className="h-4 w-4 text-[#d4a259] shrink-0" />
              <div>
                <span className="font-mono-code text-sm font-bold text-[#f5f2eb] block">
                  {cleanSolves}
                </span>
                <span className="text-[11px] text-[#9aa2b3]">Spotless Solves</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Difficulty Completion Rings */}
      <section className="study-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb]">
              Difficulty Tiers
            </h2>
            <p className="text-xs text-[#9aa2b3]">
              Tap any tier to practice puzzles in that rating bracket
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {difficultyStats.map((stat) => {
            const radius = 30;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - stat.completionPct / 100);
            const strokeColor = DIFF_RING_COLOR[stat.difficulty];

            return (
              <button
                key={stat.difficulty}
                type="button"
                onClick={() => onPracticeDifficulty(stat.difficulty)}
                className="group rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-[#d4a259]/40 p-4 flex flex-col items-center text-center gap-2.5 transition-all"
              >
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
                    <circle
                      cx="38"
                      cy="38"
                      r={radius}
                      fill="none"
                      stroke="rgba(245,242,235,0.1)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="38"
                      cy="38"
                      r={radius}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono-code text-sm font-bold text-[#f5f2eb]">
                      {stat.solvedUnique}/{stat.totalPuzzles}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#f5f2eb] group-hover:text-[#e6ba74] transition-colors">
                    {stat.label}
                  </p>
                  <p className="font-mono-code text-[11px] text-[#9aa2b3]">{stat.range}</p>
                  <p className="text-[11px] text-[#b4bac8] mt-1">
                    {stat.attempts > 0 ? `${stat.accuracy}% accuracy` : 'Ready to start'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tactical Motif Mastery Bars (All 12 Themes) */}
      <section className="study-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#d4a259]" />
              Tactical Motif Mastery
            </h2>
            <p className="text-xs text-[#9aa2b3]">
              Click any motif to launch focused practice drills
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#9aa2b3]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              Needs Work
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Developing
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Mastered
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {sortedThemes.map((stat) => {
            const practiced = stat.attempts > 0;
            const barColor = !practiced
              ? 'bg-white/15'
              : stat.accuracy >= 85
                ? 'bg-emerald-400'
                : stat.accuracy >= 60
                  ? 'bg-amber-400'
                  : 'bg-rose-400';

            const textColor = !practiced
              ? 'text-[#8e96a8]'
              : stat.accuracy >= 85
                ? 'text-emerald-300'
                : stat.accuracy >= 60
                  ? 'text-amber-300'
                  : 'text-rose-300';

            return (
              <button
                key={stat.theme}
                type="button"
                onClick={() => onPracticeTheme(stat.theme)}
                className="group rounded-xl bg-white/[0.025] hover:bg-white/[0.07] border border-white/[0.07] hover:border-[#d4a259]/40 p-3.5 text-left space-y-2 transition-all min-h-[68px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium text-[#f5f2eb] group-hover:text-[#e6ba74] truncate transition-colors">
                      {stat.label}
                    </span>
                    {practiced && stat.accuracy >= 85 && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono-code text-xs">
                    {practiced ? (
                      <>
                        <span className={`font-semibold ${textColor}`}>{stat.accuracy}%</span>
                        <span className="text-[#8e96a8]">
                          ({stat.solved}/{stat.attempts})
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] text-[#8e96a8]">Practice →</span>
                    )}
                  </div>
                </div>

                <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: practiced ? `${Math.max(6, stat.accuracy)}%` : '0%' }}
                  />
                </div>

                {practiced && (
                  <div className="flex items-center justify-between text-[11px] text-[#8e96a8]">
                    <span>Avg speed: {formatDuration(stat.avgTimeMs)}</span>
                    <span className="text-[#d4a259] opacity-0 group-hover:opacity-100 transition-opacity">
                      Train motif →
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default AnalyticsView;
