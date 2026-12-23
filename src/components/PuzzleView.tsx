import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import {
  Lightbulb,
  Eye,
  EyeOff,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Flag,
  Shuffle,
  Clock,
  Award,
  BookOpen,
  Filter,
} from 'lucide-react';
import type {
  BoardArrow,
  BoardHighlight,
  BoardTheme,
  Difficulty,
  PieceColor,
  Puzzle,
  TacticalTheme,
  UserProgress,
} from '../lib/types';
import {
  ALL_DIFFICULTIES,
  ALL_THEMES,
  DIFFICULTY_META,
  THEME_LABELS,
  applyUciMove,
  buildReplayTimeline,
  evaluatePlayerMove,
  getStartingPosition,
  parseUci,
} from '../lib/chessEngine';
import { formatDuration, getRecommendedNextPuzzle } from '../lib/analytics';
import { soundEngine } from '../lib/sound';
import { ChessBoard } from './ChessBoard';

interface PuzzleViewProps {
  puzzles: Puzzle[];
  progress: UserProgress;
  boardTheme: BoardTheme;
  initialThemeFilter?: TacticalTheme | 'all';
  initialDifficultyFilter?: Difficulty | 'all';
  onClearExternalFilters?: () => void;
  onRecordAttempt: (params: {
    puzzle: Puzzle;
    solved: boolean;
    hintsUsed: number;
    mistakes: number;
    timeMs: number;
  }) => { ratingDelta: number };
  onOpenTutorialForTheme?: (theme: TacticalTheme) => void;
}

type PuzzlePhase = 'setup' | 'playing' | 'opponent-thinking' | 'solved' | 'revealed';

const DIFFICULTY_BADGE_STYLES: Record<Difficulty, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  intermediate: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  advanced: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  master: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

function playMoveSound(flags: { isCastle?: boolean; isCheck?: boolean; isCapture?: boolean }) {
  if (flags.isCastle) {
    soundEngine.playCastle();
  } else if (flags.isCheck) {
    soundEngine.playCheck();
  } else if (flags.isCapture) {
    soundEngine.playCapture();
  } else {
    soundEngine.playMove();
  }
}

export const PuzzleView: React.FC<PuzzleViewProps> = ({
  puzzles,
  progress,
  boardTheme,
  initialThemeFilter = 'all',
  initialDifficultyFilter = 'all',
  onClearExternalFilters,
  onRecordAttempt,
  onOpenTutorialForTheme,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>(initialDifficultyFilter);
  const [themeFilter, setThemeFilter] = useState<TacticalTheme | 'all'>(initialThemeFilter);
  const [showPuzzleList, setShowPuzzleList] = useState<boolean>(false);

  // Sync external deep-link filter changes (e.g. from TutorialView or AnalyticsView)
  useEffect(() => {
    if (initialThemeFilter !== 'all') {
      setThemeFilter(initialThemeFilter);
      setDifficultyFilter('all');
      onClearExternalFilters?.();
    }
  }, [initialThemeFilter, onClearExternalFilters]);

  useEffect(() => {
    if (initialDifficultyFilter !== 'all') {
      setDifficultyFilter(initialDifficultyFilter);
      onClearExternalFilters?.();
    }
  }, [initialDifficultyFilter, onClearExternalFilters]);

  const filteredPuzzles = useMemo(() => {
    return puzzles.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (themeFilter !== 'all' && !p.themes.includes(themeFilter)) return false;
      return true;
    });
  }, [puzzles, difficultyFilter, themeFilter]);

  const [currentPuzzleId, setCurrentPuzzleId] = useState<string>(() => {
    const rec = getRecommendedNextPuzzle(puzzles, progress);
    return rec?.id ?? puzzles[0]?.id ?? '';
  });

  // Ensure current puzzle stays within filtered list when filters change
  useEffect(() => {
    if (filteredPuzzles.length === 0) return;
    if (!filteredPuzzles.some((p) => p.id === currentPuzzleId)) {
      const rec = getRecommendedNextPuzzle(filteredPuzzles, progress);
      setCurrentPuzzleId(rec?.id ?? filteredPuzzles[0].id);
    }
  }, [filteredPuzzles, currentPuzzleId, progress]);

  const currentPuzzle = useMemo(() => {
    return (
      filteredPuzzles.find((p) => p.id === currentPuzzleId) ??
      filteredPuzzles[0] ??
      puzzles[0] ??
      null
    );
  }, [filteredPuzzles, currentPuzzleId, puzzles]);

  const currentIndex = useMemo(() => {
    if (!currentPuzzle) return 0;
    const idx = filteredPuzzles.findIndex((p) => p.id === currentPuzzle.id);
    return idx >= 0 ? idx : 0;
  }, [filteredPuzzles, currentPuzzle]);

  // Live solving state
  const [phase, setPhase] = useState<PuzzlePhase>('playing');
  const [boardFen, setBoardFen] = useState<string>('');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [moveIndex, setMoveIndex] = useState<number>(0); // index into puzzle.moves
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [showVisualCues, setShowVisualCues] = useState<boolean>(false);
  const [coachBanner, setCoachBanner] = useState<{
    kind: 'info' | 'correct' | 'wrong' | 'solved' | 'revealed';
    title: string;
    body: string;
  } | null>(null);
  const [mistakeArrows, setMistakeArrows] = useState<BoardArrow[]>([]);
  const [mistakeHighlights, setMistakeHighlights] = useState<BoardHighlight[]>([]);
  const [boardShake, setBoardShake] = useState<boolean>(false);
  const [ratingDelta, setRatingDelta] = useState<number | null>(null);
  const [solveTimeMs, setSolveTimeMs] = useState<number>(0);
  const [attemptRecorded, setAttemptRecorded] = useState<boolean>(false);

  // Replay scrubber state (active once solved or revealed)
  const [replayIndex, setReplayIndex] = useState<number>(0);
  const [isReplayPlaying, setIsReplayPlaying] = useState<boolean>(false);

  const startTimeRef = useRef<number>(Date.now());
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startingPos = useMemo(() => {
    if (!currentPuzzle) return null;
    return getStartingPosition(currentPuzzle.fen, currentPuzzle.setupMove);
  }, [currentPuzzle]);

  const playerColor: PieceColor = startingPos?.turn ?? 'w';

  const replayTimeline = useMemo(() => {
    if (!currentPuzzle) return [];
    return buildReplayTimeline(currentPuzzle);
  }, [currentPuzzle]);

  // Initialize / Reset puzzle state whenever currentPuzzle changes
  const resetPuzzle = useCallback(
    (puzzle: Puzzle) => {
      clearTimers();
      setIsReplayPlaying(false);
      setMoveIndex(0);
      setHintsUsed(0);
      setMistakes(0);
      setShowVisualCues(false);
      setMistakeArrows([]);
      setMistakeHighlights([]);
      setBoardShake(false);
      setRatingDelta(null);
      setSolveTimeMs(0);
      setAttemptRecorded(false);
      setCoachBanner(null);
      startTimeRef.current = Date.now();

      const startInfo = getStartingPosition(puzzle.fen, puzzle.setupMove);

      if (puzzle.setupMove) {
        // Show position right before opponent's setup move, then animate setup move after 350ms
        setPhase('setup');
        setBoardFen(puzzle.fen);
        setLastMove(null);

        scheduleTimer(() => {
          setBoardFen(startInfo.fen);
          setLastMove(startInfo.lastMove ?? null);
          setPhase('playing');
          startTimeRef.current = Date.now();
          playMoveSound({
            isCastle: startInfo.isCastle,
            isCheck: startInfo.isCheck,
            isCapture: startInfo.isCapture,
          });
        }, 350);
      } else {
        setBoardFen(startInfo.fen);
        setLastMove(null);
        setPhase('playing');
      }
    },
    [clearTimers, scheduleTimer]
  );

  useEffect(() => {
    if (currentPuzzle) {
      resetPuzzle(currentPuzzle);
    }
  }, [currentPuzzle, resetPuzzle]);

  // Replay auto-play loop
  useEffect(() => {
    if (!isReplayPlaying) return;
    if (replayIndex >= replayTimeline.length - 1) {
      setIsReplayPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setReplayIndex((prev) => {
        const next = Math.min(replayTimeline.length - 1, prev + 1);
        soundEngine.playTutorialStep();
        return next;
      });
    }, 1150);
    return () => window.clearTimeout(id);
  }, [isReplayPlaying, replayIndex, replayTimeline.length]);

  const finishPuzzle = useCallback(
    (
      outcome: 'solved' | 'revealed',
      finalMoveCount: number,
      opts?: { altMateFeedback?: string; solvedHints?: number; solvedMistakes?: number }
    ) => {
      if (!currentPuzzle) return;
      const elapsed = Date.now() - startTimeRef.current;
      setSolveTimeMs(elapsed);
      setPhase(outcome);
      setMistakeArrows([]);
      setMistakeHighlights([]);
      setShowVisualCues(true);

      const targetReplayIdx = Math.min(replayTimeline.length - 1, finalMoveCount);
      setReplayIndex(targetReplayIdx);

      if (!attemptRecorded) {
        setAttemptRecorded(true);
        const res = onRecordAttempt({
          puzzle: currentPuzzle,
          solved: outcome === 'solved',
          hintsUsed: opts?.solvedHints ?? hintsUsed,
          mistakes: opts?.solvedMistakes ?? mistakes,
          timeMs: elapsed,
        });
        setRatingDelta(res.ratingDelta);
      }

      if (outcome === 'solved') {
        soundEngine.playSuccess();
        setCoachBanner({
          kind: 'solved',
          title: opts?.altMateFeedback ? 'Alternate Checkmate!' : 'Tactic Conquered!',
          body: opts?.altMateFeedback ?? currentPuzzle.solutionSummary,
        });
      } else {
        setCoachBanner({
          kind: 'revealed',
          title: 'Solution Walkthrough Ready',
          body: currentPuzzle.solutionSummary,
        });
      }
    },
    [currentPuzzle, replayTimeline.length, attemptRecorded, onRecordAttempt, hintsUsed, mistakes]
  );

  const handlePlayerMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!currentPuzzle || phase !== 'playing') return;
      const expectedUci = currentPuzzle.moves[moveIndex];
      if (!expectedUci) return;

      const evalResult = evaluatePlayerMove(boardFen, from, to, expectedUci, promotion);
      if (evalResult.status === 'illegal') return;

      if (evalResult.status === 'wrong') {
        soundEngine.playError();
        setMistakes((m) => m + 1);
        setMistakeArrows(evalResult.mistakeArrows ?? []);
        setMistakeHighlights(evalResult.mistakeHighlights ?? []);
        setBoardShake(false);
        requestAnimationFrame(() => setBoardShake(true));
        scheduleTimer(() => setBoardShake(false), 400);

        setCoachBanner({
          kind: 'wrong',
          title: `Not quite — ${evalResult.san ?? `${from}-${to}`}`,
          body:
            evalResult.feedback ??
            'That move lets your opponent slip out. Look closely at forcing checks and undefended targets.',
        });
        return;
      }

      // Move is 'correct' or 'alt-mate'
      setMistakeArrows([]);
      setMistakeHighlights([]);
      const nextFen = evalResult.newFen ?? boardFen;
      setBoardFen(nextFen);
      setLastMove({ from, to });

      if (evalResult.status === 'alt-mate') {
        playMoveSound({ isCheck: true, isCapture: evalResult.isCapture });
        finishPuzzle('solved', replayTimeline.length - 1, {
          altMateFeedback: evalResult.feedback,
        });
        return;
      }

      playMoveSound({
        isCastle: evalResult.isCastle,
        isCheck: evalResult.isCheck,
        isCapture: evalResult.isCapture,
      });

      const playerStepIdx = Math.floor(moveIndex / 2);
      const totalPlayerMoves = Math.ceil(currentPuzzle.moves.length / 2);
      const stepExplanation =
        currentPuzzle.moveExplanations[playerStepIdx] ??
        `Strong move: ${evalResult.san}!`;

      const nextIndex = moveIndex + 1;

      if (nextIndex >= currentPuzzle.moves.length) {
        // Puzzle complete!
        setMoveIndex(nextIndex);
        finishPuzzle('solved', nextIndex);
        return;
      }

      // Intermediate move solved — show explanation & auto-play opponent reply after 450ms
      setCoachBanner({
        kind: 'correct',
        title: `Move ${playerStepIdx + 1} of ${totalPlayerMoves}: ${evalResult.san}`,
        body: stepExplanation,
      });
      setPhase('opponent-thinking');

      const oppUci = currentPuzzle.moves[nextIndex];
      scheduleTimer(() => {
        try {
          const chess = new Chess(nextFen);
          const oppMove = applyUciMove(chess, oppUci);
          if (oppMove) {
            setBoardFen(chess.fen());
            setLastMove({ from: oppMove.from, to: oppMove.to });
            setMoveIndex(nextIndex + 1);
            setPhase('playing');
            playMoveSound({
              isCastle: oppMove.flags.includes('k') || oppMove.flags.includes('q'),
              isCheck: chess.isCheck(),
              isCapture: Boolean(oppMove.captured),
            });
          } else {
            setMoveIndex(nextIndex + 1);
            setPhase('playing');
          }
        } catch {
          setPhase('playing');
        }
      }, 450);
    },
    [currentPuzzle, phase, moveIndex, boardFen, scheduleTimer, finishPuzzle, replayTimeline.length]
  );

  const handleRequestHint = useCallback(() => {
    if (!currentPuzzle || phase !== 'playing') return;
    const nextHintLevel = Math.min(3, hintsUsed + 1);
    setHintsUsed(nextHintLevel);
    soundEngine.playHint();
  }, [currentPuzzle, phase, hintsUsed]);

  const handleShowSolution = useCallback(() => {
    if (!currentPuzzle || phase === 'solved' || phase === 'revealed') return;
    clearTimers();
    soundEngine.playTutorialStep();
    finishPuzzle('revealed', 0);
  }, [currentPuzzle, phase, clearTimers, finishPuzzle]);

  const handleSelectAdaptive = useCallback(() => {
    const next = getRecommendedNextPuzzle(puzzles, progress, {
      difficulty: difficultyFilter,
      theme: themeFilter,
      excludeId: currentPuzzle?.id,
    });
    if (next) {
      soundEngine.playTutorialStep();
      setCurrentPuzzleId(next.id);
    }
  }, [puzzles, progress, difficultyFilter, themeFilter, currentPuzzle?.id]);

  const handleStepPuzzle = useCallback(
    (delta: number) => {
      if (filteredPuzzles.length === 0) return;
      const nextIdx = (currentIndex + delta + filteredPuzzles.length) % filteredPuzzles.length;
      soundEngine.playTutorialStep();
      setCurrentPuzzleId(filteredPuzzles[nextIdx].id);
    },
    [filteredPuzzles, currentIndex]
  );

  // Compute hint visual arrows/highlights for hints 2 and 3
  const { hintArrows, hintHighlights } = useMemo(() => {
    const arrows: BoardArrow[] = [];
    const highlights: BoardHighlight[] = [];
    if (!currentPuzzle || phase !== 'playing' || hintsUsed < 2) {
      return { hintArrows: arrows, hintHighlights: highlights };
    }
    const expectedUci = currentPuzzle.moves[moveIndex];
    if (!expectedUci) return { hintArrows: arrows, hintHighlights: highlights };
    const parsed = parseUci(expectedUci);
    highlights.push({ square: parsed.from, color: 'amber' });
    if (hintsUsed >= 3) {
      arrows.push({ from: parsed.from, to: parsed.to, color: 'emerald', label: 'Best' });
    }
    return { hintArrows: arrows, hintHighlights: highlights };
  }, [currentPuzzle, phase, hintsUsed, moveIndex]);

  // Determine what board state to render (live vs replay scrubber)
  const isReplayMode = phase === 'solved' || phase === 'revealed';
  const activeReplayStep = isReplayMode ? replayTimeline[replayIndex] : null;
  const displayedFen = activeReplayStep ? activeReplayStep.fen : boardFen || currentPuzzle?.fen || '';
  const displayedLastMove = activeReplayStep ? activeReplayStep.lastMove ?? null : lastMove;

  const extraArrows = useMemo(() => {
    if (isReplayMode) return [];
    return [...mistakeArrows, ...hintArrows];
  }, [isReplayMode, mistakeArrows, hintArrows]);

  const extraHighlights = useMemo(() => {
    if (isReplayMode) return [];
    return [...mistakeHighlights, ...hintHighlights];
  }, [isReplayMode, mistakeHighlights, hintHighlights]);

  const solvedSet = useMemo(() => new Set(progress.solvedIds), [progress.solvedIds]);
  const filteredSolvedCount = useMemo(
    () => filteredPuzzles.filter((p) => solvedSet.has(p.id)).length,
    [filteredPuzzles, solvedSet]
  );

  if (!currentPuzzle) {
    return (
      <div className="study-card rounded-2xl p-8 text-center max-w-lg mx-auto">
        <p className="font-serif-display text-xl text-[#f5f2eb] mb-2">No matching puzzles</p>
        <p className="text-sm text-[#a1a8b8] mb-4">
          Try clearing the difficulty or tactical motif filter to browse the full library.
        </p>
        <button
          type="button"
          onClick={() => {
            setDifficultyFilter('all');
            setThemeFilter('all');
          }}
          className="rounded-xl bg-[#d4a259] text-[#0f1218] font-semibold text-sm px-5 py-2.5 min-h-[44px]"
        >
          Show All Puzzles
        </button>
      </div>
    );
  }

  const isAlreadySolved = solvedSet.has(currentPuzzle.id);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filter & Navigation Toolbar */}
      <div className="study-card rounded-2xl p-3 sm:p-4 space-y-3">
        {/* Difficulty Filter Pills */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
            <button
              type="button"
              onClick={() => setDifficultyFilter('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all min-h-[36px] border ${
                difficultyFilter === 'all'
                  ? 'bg-[#d4a259] text-[#0f1218] border-[#d4a259]'
                  : 'bg-white/[0.04] text-[#b4bac8] border-white/[0.08] hover:bg-white/[0.08] hover:text-[#f5f2eb]'
              }`}
            >
              All ({puzzles.length})
            </button>
            {ALL_DIFFICULTIES.map((diff) => {
              const meta = DIFFICULTY_META[diff];
              const active = difficultyFilter === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all min-h-[36px] border ${
                    active
                      ? 'bg-[#d4a259] text-[#0f1218] border-[#d4a259]'
                      : 'bg-white/[0.04] text-[#b4bac8] border-white/[0.08] hover:bg-white/[0.08] hover:text-[#f5f2eb]'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          {/* Adaptive Next Button (Desktop) */}
          <button
            type="button"
            onClick={handleSelectAdaptive}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#d4a259]/18 hover:bg-[#d4a259]/28 border border-[#d4a259]/40 text-[#e6ba74] text-xs font-semibold px-3.5 py-2 min-h-[38px] transition-colors"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Adaptive Next
          </button>
        </div>

        {/* Second Row: Theme Select + Puzzle Counter / Prev-Next */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 flex-1 min-w-[180px]">
            <Filter className="h-3.5 w-3.5 text-[#a1a8b8] shrink-0" />
            <label htmlFor="motif-select" className="sr-only">
              Filter by tactical motif
            </label>
            <select
              id="motif-select"
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value as TacticalTheme | 'all')}
              className="flex-1 sm:max-w-[230px] rounded-xl bg-[#0f1218]/90 border border-white/10 text-xs sm:text-sm text-[#f5f2eb] px-3 py-2 min-h-[40px] focus:outline-none focus:border-[#d4a259]"
            >
              <option value="all">All Tactical Motifs</option>
              {ALL_THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {THEME_LABELS[theme]}
                </option>
              ))}
            </select>
            <span className="hidden md:inline-block text-xs text-[#8f97a8] font-mono-code">
              {filteredSolvedCount}/{filteredPuzzles.length} solved
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSelectAdaptive}
              className="sm:hidden inline-flex items-center gap-1 rounded-xl bg-[#d4a259]/18 border border-[#d4a259]/40 text-[#e6ba74] text-xs font-semibold px-2.5 py-2 min-h-[40px]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Next
            </button>
            <button
              type="button"
              onClick={() => handleStepPuzzle(-1)}
              aria-label="Previous puzzle"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[#f5f2eb] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowPuzzleList((v) => !v)}
              aria-expanded={showPuzzleList}
              title="Browse puzzles in this set"
              className={`font-mono-code text-xs px-2.5 h-10 min-w-[60px] rounded-xl border transition-colors ${
                showPuzzleList
                  ? 'bg-[#d4a259]/20 border-[#d4a259]/50 text-[#e6ba74] font-semibold'
                  : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.08] text-[#d5d8e0]'
              }`}
            >
              {currentIndex + 1}/{filteredPuzzles.length}
            </button>
            <button
              type="button"
              onClick={() => handleStepPuzzle(1)}
              aria-label="Next puzzle"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[#f5f2eb] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Puzzle Index Drawer */}
        {showPuzzleList && (
          <div className="pt-2.5 border-t border-white/[0.07] max-h-52 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 animate-fade-up">
            {filteredPuzzles.map((p, idx) => {
              const active = p.id === currentPuzzle.id;
              const solved = solvedSet.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTutorialStep();
                    setCurrentPuzzleId(p.id);
                    setShowPuzzleList(false);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs border transition-colors min-h-[40px] ${
                    active
                      ? 'bg-[#d4a259]/18 border-[#d4a259]/55 text-[#f5f2eb]'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.07] text-[#c7ccd8]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-code text-[11px] text-[#9aa2b3] shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="truncate font-medium">{p.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono-code text-[11px] text-[#d4a259]">{p.rating}</span>
                    {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main 2-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_1fr] gap-5 items-start">
        {/* Left Column: Board & Direct Board Controls */}
        <div className="space-y-3">
          {/* Board Header Bar */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  playerColor === 'w'
                    ? 'bg-[#f5f2eb] border-white/60 text-[#0f1218]'
                    : 'bg-[#1c222e] border-white/30 text-[#f5f2eb]'
                }`}
                aria-hidden="true"
              >
                <span className="h-2 w-2 rounded-full bg-current" />
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] truncate">
                {playerColor === 'w' ? 'White to Move' : 'Black to Move'}
              </span>
              {phase === 'opponent-thinking' && (
                <span className="text-xs text-[#d4a259] animate-pulse font-medium">
                  Opponent replying...
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isAlreadySolved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Solved
                </span>
              )}
              <span className="font-mono-code text-xs font-semibold text-[#e6ba74] bg-[#d4a259]/12 border border-[#d4a259]/30 rounded-full px-2.5 py-0.5">
                ★ {currentPuzzle.rating}
              </span>
            </div>
          </div>

          {/* Interactive Chessboard */}
          <ChessBoard
            fen={displayedFen}
            orientation={playerColor}
            boardTheme={boardTheme}
            interactive={phase === 'playing'}
            allowedColor={playerColor}
            lastMove={displayedLastMove}
            visualCues={showVisualCues ? currentPuzzle.visualCues : null}
            extraArrows={extraArrows}
            extraHighlights={extraHighlights}
            shake={boardShake}
            onMove={handlePlayerMove}
          />

          {/* Tactile Control Bar below Board */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-[min(94vw,540px)] mx-auto">
            <button
              type="button"
              onClick={handleRequestHint}
              disabled={phase !== 'playing' || hintsUsed >= 3}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/14 hover:bg-amber-500/24 disabled:opacity-45 border border-amber-400/30 text-amber-200 text-xs sm:text-sm font-semibold px-3 py-2.5 min-h-[44px] transition-colors"
            >
              <Lightbulb className="h-4 w-4 text-amber-300 shrink-0" />
              <span>{hintsUsed === 0 ? 'Hint' : `Hint ${hintsUsed}/3`}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTutorialStep();
                setShowVisualCues((v) => !v);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-semibold px-3 py-2.5 min-h-[44px] transition-colors ${
                showVisualCues
                  ? 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                  : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.09] text-[#d5d8e0]'
              }`}
            >
              {showVisualCues ? <EyeOff className="h-4 w-4 shrink-0" /> : <Eye className="h-4 w-4 shrink-0" />}
              <span>{showVisualCues ? 'Hide Cues' : 'Visual Cues'}</span>
            </button>

            <button
              type="button"
              onClick={() => resetPuzzle(currentPuzzle)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-[#d5d8e0] text-xs sm:text-sm font-medium px-3 py-2.5 min-h-[44px] transition-colors"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>Retry</span>
            </button>

            <button
              type="button"
              onClick={handleShowSolution}
              disabled={isReplayMode}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-40 border border-white/[0.09] text-[#d5d8e0] text-xs sm:text-sm font-medium px-3 py-2.5 min-h-[44px] transition-colors"
            >
              <Flag className="h-4 w-4 shrink-0" />
              <span>Solution</span>
            </button>
          </div>
        </div>

        {/* Right Column: Natural Language Coach & Replay Panel */}
        <div className="space-y-4">
          {/* Puzzle Title & Motif Metadata */}
          <div className="study-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      DIFFICULTY_BADGE_STYLES[currentPuzzle.difficulty]
                    }`}
                  >
                    {DIFFICULTY_META[currentPuzzle.difficulty].label}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#9aa2b3]">
                    {Math.ceil(currentPuzzle.moves.length / 2)}-move tactic
                  </span>
                </div>
                <h1 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#f5f2eb] leading-snug">
                  {currentPuzzle.title}
                </h1>
              </div>
            </div>

            {/* Theme Pills */}
            <div className="flex flex-wrap gap-1.5">
              {currentPuzzle.themes.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setThemeFilter(themeFilter === theme ? 'all' : theme)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                    themeFilter === theme
                      ? 'bg-[#d4a259]/20 border-[#d4a259]/50 text-[#e6ba74]'
                      : 'bg-white/[0.04] border-white/[0.08] text-[#b8bfce] hover:border-white/20 hover:text-[#f5f2eb]'
                  }`}
                >
                  {THEME_LABELS[theme]}
                </button>
              ))}
            </div>

            {/* Natural Language Coach Narrative */}
            <div className="rounded-xl bg-[#0f1218]/75 border border-white/[0.07] p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="h-4 w-4 text-[#d4a259]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
                  Coach Briefing
                </span>
              </div>
              <p className="text-sm text-[#e7e2d7] leading-relaxed">
                {currentPuzzle.introNarrative}
              </p>
            </div>

            {/* Dynamic Feedback Banner (Wrong / Intermediate Correct / Solved / Revealed) */}
            {coachBanner && (
              <div
                role={coachBanner.kind === 'wrong' ? 'alert' : 'status'}
                className={`rounded-xl border p-4 space-y-2 animate-fade-up ${
                  coachBanner.kind === 'solved'
                    ? 'bg-emerald-500/12 border-emerald-400/35'
                    : coachBanner.kind === 'correct'
                      ? 'bg-emerald-500/10 border-emerald-400/25'
                      : coachBanner.kind === 'wrong'
                        ? 'bg-rose-500/12 border-rose-400/35'
                        : 'bg-amber-500/12 border-amber-400/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    {coachBanner.kind === 'wrong' ? (
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                    ) : coachBanner.kind === 'solved' || coachBanner.kind === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Eye className="h-4 w-4 text-amber-300 shrink-0" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        coachBanner.kind === 'wrong'
                          ? 'text-rose-200'
                          : coachBanner.kind === 'solved' || coachBanner.kind === 'correct'
                            ? 'text-emerald-200'
                            : 'text-amber-200'
                      }`}
                    >
                      {coachBanner.title}
                    </span>
                  </div>

                  {ratingDelta !== null && isReplayMode && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          ratingDelta >= 0
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {ratingDelta >= 0 ? `+${ratingDelta}` : ratingDelta} pts
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-code text-xs text-[#a1a8b8]">
                        <Clock className="h-3 w-3" />
                        {formatDuration(solveTimeMs)}
                      </span>
                    </div>
                  )}
                </div>

                <p className="text-sm text-[#f5f2eb]/90 leading-relaxed">{coachBanner.body}</p>

                {coachBanner.kind === 'solved' && hintsUsed === 0 && mistakes === 0 && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e6ba74] pt-1">
                    <Award className="h-3.5 w-3.5" />
                    Spotless first-try calculation — zero hints, zero slips!
                  </div>
                )}
              </div>
            )}

            {/* Progressive Hints Stack */}
            {hintsUsed > 0 && !isReplayMode && (
              <div className="rounded-xl bg-amber-500/[0.07] border border-amber-400/25 p-4 space-y-2.5 animate-fade-up">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Progressive Hints ({hintsUsed}/3)
                  </span>
                  {hintsUsed === 2 && (
                    <span className="text-[11px] text-amber-200/80">Piece highlighted on board</span>
                  )}
                  {hintsUsed === 3 && (
                    <span className="text-[11px] text-emerald-300">Best move arrow shown</span>
                  )}
                </div>
                <ol className="space-y-2 text-sm text-[#f5f2eb]/90">
                  {currentPuzzle.hints.slice(0, hintsUsed).map((hintText, idx) => (
                    <li key={idx} className="flex gap-2.5 leading-relaxed">
                      <span className="font-mono-code text-xs font-semibold text-amber-300 mt-0.5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{hintText}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Interactive Solution Replay Scrubber (Unlocked on Solve or Reveal) */}
            {isReplayMode && replayTimeline.length > 0 && (
              <div className="rounded-xl bg-[#0f1218]/90 border border-[#d4a259]/30 p-4 space-y-3.5 animate-fade-up">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
                    Solution Replay Scrubber
                  </span>
                  <span className="font-mono-code text-xs text-[#a1a8b8]">
                    Step {replayIndex} / {replayTimeline.length - 1}
                  </span>
                </div>

                {/* Clickable Move Strip */}
                <div className="flex flex-wrap gap-1.5">
                  {replayTimeline.map((step) => {
                    const active = step.index === replayIndex;
                    return (
                      <button
                        key={step.index}
                        type="button"
                        onClick={() => {
                          setIsReplayPlaying(false);
                          setReplayIndex(step.index);
                          soundEngine.playTutorialStep();
                        }}
                        className={`font-mono-code text-xs px-2.5 py-1.5 rounded-lg border transition-all min-h-[34px] ${
                          active
                            ? 'bg-[#d4a259] text-[#0f1218] border-[#d4a259] font-bold'
                            : step.isPlayerMove
                              ? 'bg-emerald-500/10 text-emerald-200 border-emerald-400/25 hover:bg-emerald-500/20'
                              : 'bg-white/[0.04] text-[#b0b7c7] border-white/[0.08] hover:bg-white/[0.08]'
                        }`}
                      >
                        {step.index === 0 ? 'Start' : `${step.index}. ${step.san ?? ''}`}
                      </button>
                    );
                  })}
                </div>

                {/* Current Step Explanation */}
                <p className="text-sm text-[#ece7dc] leading-relaxed bg-white/[0.03] rounded-lg px-3.5 py-2.5 border border-white/[0.06]">
                  {activeReplayStep?.caption}
                </p>

                {/* Playback Controls */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsReplayPlaying(false);
                        setReplayIndex(0);
                        soundEngine.playTutorialStep();
                      }}
                      disabled={replayIndex === 0}
                      aria-label="Jump to start"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-[#f5f2eb]"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsReplayPlaying(false);
                        setReplayIndex((i) => Math.max(0, i - 1));
                        soundEngine.playTutorialStep();
                      }}
                      disabled={replayIndex === 0}
                      aria-label="Previous step"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-[#f5f2eb]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (replayIndex >= replayTimeline.length - 1) {
                          setReplayIndex(0);
                        }
                        setIsReplayPlaying((p) => !p);
                      }}
                      aria-label={isReplayPlaying ? 'Pause replay' : 'Auto-play solution'}
                      className="flex h-10 px-4 items-center justify-center gap-1.5 rounded-xl bg-[#d4a259]/20 hover:bg-[#d4a259]/30 border border-[#d4a259]/45 text-[#e6ba74] text-xs font-semibold"
                    >
                      {isReplayPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      <span>{isReplayPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsReplayPlaying(false);
                        setReplayIndex((i) => Math.min(replayTimeline.length - 1, i + 1));
                        soundEngine.playTutorialStep();
                      }}
                      disabled={replayIndex >= replayTimeline.length - 1}
                      aria-label="Next step"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-[#f5f2eb]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsReplayPlaying(false);
                        setReplayIndex(replayTimeline.length - 1);
                        soundEngine.playTutorialStep();
                      }}
                      disabled={replayIndex >= replayTimeline.length - 1}
                      aria-label="Jump to final position"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-[#f5f2eb]"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Next Puzzle & Learn Technique CTAs */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {isReplayMode && (
                <button
                  type="button"
                  onClick={handleSelectAdaptive}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4a259] hover:bg-[#e6ba74] text-[#0f1218] font-semibold text-sm px-5 py-3 min-h-[46px] shadow-md shadow-[#d4a259]/20 transition-colors"
                >
                  <span>Next Adaptive Puzzle</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {onOpenTutorialForTheme && currentPuzzle.themes[0] && (
                <button
                  type="button"
                  onClick={() => onOpenTutorialForTheme(currentPuzzle.themes[0])}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[#e5e0d5] text-xs sm:text-sm font-medium px-4 py-2.5 min-h-[44px] transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-[#d4a259]" />
                  <span>Study {THEME_LABELS[currentPuzzle.themes[0]]} Guide</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PuzzleView;
