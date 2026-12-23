import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Swords,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  BoardArrow,
  BoardHighlight,
  BoardTheme,
  Difficulty,
  PieceColor,
  TacticalTheme,
  TutorialLesson,
  UserProgress,
} from '../lib/types';
import {
  DIFFICULTY_META,
  THEME_LABELS,
  applyUciMove,
  evaluatePlayerMove,
  getStartingPosition,
  getTurn,
  parseUci,
} from '../lib/chessEngine';
import { soundEngine } from '../lib/sound';
import { ChessBoard } from './ChessBoard';

interface TutorialViewProps {
  tutorials: TutorialLesson[];
  progress: UserProgress;
  boardTheme: BoardTheme;
  initialTheme?: TacticalTheme | null;
  onClearInitialTheme?: () => void;
  onCompleteTutorial: (lessonId: string) => void;
  onPracticeTheme: (theme: TacticalTheme) => void;
}

const DIFF_PILL: Record<Difficulty, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  intermediate: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  advanced: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  master: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

function playMoveAudio(flags: { isCastle?: boolean; isCheck?: boolean; isCapture?: boolean }) {
  if (flags.isCastle) soundEngine.playCastle();
  else if (flags.isCheck) soundEngine.playCheck();
  else if (flags.isCapture) soundEngine.playCapture();
  else soundEngine.playMove();
}

export const TutorialView: React.FC<TutorialViewProps> = ({
  tutorials,
  progress,
  boardTheme,
  initialTheme = null,
  onClearInitialTheme,
  onCompleteTutorial,
  onPracticeTheme,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [mode, setMode] = useState<'walkthrough' | 'drill'>('walkthrough');
  const [stepIdx, setStepIdx] = useState<number>(0);

  // Drill interactive state
  const [drillFen, setDrillFen] = useState<string>('');
  const [drillLastMove, setDrillLastMove] = useState<{ from: string; to: string } | null>(null);
  const [drillMoveIndex, setDrillMoveIndex] = useState<number>(0);
  const [drillPhase, setDrillPhase] = useState<'setup' | 'playing' | 'thinking' | 'solved'>('playing');
  const [drillShowHint, setDrillShowHint] = useState<boolean>(false);
  const [drillShowCues, setDrillShowCues] = useState<boolean>(false);
  const [drillFeedback, setDrillFeedback] = useState<{
    kind: 'wrong' | 'correct' | 'solved';
    title: string;
    body: string;
  } | null>(null);
  const [drillMistakeArrows, setDrillMistakeArrows] = useState<BoardArrow[]>([]);
  const [drillMistakeHighlights, setDrillMistakeHighlights] = useState<BoardHighlight[]>([]);
  const [drillShake, setDrillShake] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);
  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  // Deep-link to a specific tutorial by theme when navigated from PuzzleView / AnalyticsView
  useEffect(() => {
    if (!initialTheme) return;
    const match =
      tutorials.find((t) => t.theme === initialTheme) ??
      tutorials.find((t) =>
        initialTheme === 'smothered-mate' ? t.theme === 'mate-pattern' : false
      );
    if (match) {
      setSelectedLessonId(match.id);
      setMode('walkthrough');
      setStepIdx(0);
    }
    onClearInitialTheme?.();
  }, [initialTheme, tutorials, onClearInitialTheme]);

  const completedSet = useMemo(
    () => new Set(progress.completedTutorials),
    [progress.completedTutorials]
  );

  const selectedLesson = useMemo(
    () => tutorials.find((t) => t.id === selectedLessonId) ?? null,
    [tutorials, selectedLessonId]
  );

  const initDrill = useCallback(
    (lesson: TutorialLesson) => {
      clearTimers();
      setDrillMoveIndex(0);
      setDrillShowHint(false);
      setDrillShowCues(false);
      setDrillFeedback(null);
      setDrillMistakeArrows([]);
      setDrillMistakeHighlights([]);
      setDrillShake(false);

      const startPos = getStartingPosition(lesson.drill.fen, lesson.drill.setupMove);
      if (lesson.drill.setupMove) {
        setDrillPhase('setup');
        setDrillFen(lesson.drill.fen);
        setDrillLastMove(null);
        scheduleTimer(() => {
          setDrillFen(startPos.fen);
          setDrillLastMove(startPos.lastMove ?? null);
          setDrillPhase('playing');
          playMoveAudio({
            isCastle: startPos.isCastle,
            isCheck: startPos.isCheck,
            isCapture: startPos.isCapture,
          });
        }, 350);
      } else {
        setDrillFen(startPos.fen);
        setDrillLastMove(null);
        setDrillPhase('playing');
      }
    },
    [clearTimers, scheduleTimer]
  );

  useEffect(() => {
    if (selectedLesson && mode === 'drill') {
      initDrill(selectedLesson);
    } else {
      clearTimers();
    }
  }, [selectedLesson, mode, initDrill, clearTimers]);

  const drillStart = useMemo(() => {
    if (!selectedLesson) return null;
    return getStartingPosition(selectedLesson.drill.fen, selectedLesson.drill.setupMove);
  }, [selectedLesson]);

  const drillOrientation: PieceColor = drillStart?.turn ?? 'w';

  const handleDrillMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!selectedLesson || drillPhase !== 'playing') return;
      const drill = selectedLesson.drill;
      const expectedUci = drill.moves[drillMoveIndex];
      if (!expectedUci) return;

      const evalRes = evaluatePlayerMove(drillFen, from, to, expectedUci, promotion);
      if (evalRes.status === 'illegal') return;

      if (evalRes.status === 'wrong') {
        soundEngine.playError();
        setDrillMistakeArrows(evalRes.mistakeArrows ?? []);
        setDrillMistakeHighlights(evalRes.mistakeHighlights ?? []);
        setDrillShake(false);
        requestAnimationFrame(() => setDrillShake(true));
        scheduleTimer(() => setDrillShake(false), 380);
        setDrillFeedback({
          kind: 'wrong',
          title: `Try again — ${evalRes.san ?? `${from}-${to}`}`,
          body:
            evalRes.feedback ??
            'Not the sharpest continuation here. Re-check the tactical geometry from the walkthrough!',
        });
        return;
      }

      setDrillMistakeArrows([]);
      setDrillMistakeHighlights([]);
      const nextFen = evalRes.newFen ?? drillFen;
      setDrillFen(nextFen);
      setDrillLastMove({ from, to });

      if (evalRes.status === 'alt-mate') {
        playMoveAudio({ isCheck: true, isCapture: evalRes.isCapture });
        soundEngine.playSuccess();
        setDrillPhase('solved');
        setDrillShowCues(true);
        setDrillFeedback({
          kind: 'solved',
          title: 'Lesson Complete — Checkmate!',
          body: evalRes.feedback ?? drill.successExplanation,
        });
        onCompleteTutorial(selectedLesson.id);
        return;
      }

      playMoveAudio({
        isCastle: evalRes.isCastle,
        isCheck: evalRes.isCheck,
        isCapture: evalRes.isCapture,
      });

      const nextIndex = drillMoveIndex + 1;
      if (nextIndex >= drill.moves.length) {
        soundEngine.playSuccess();
        setDrillMoveIndex(nextIndex);
        setDrillPhase('solved');
        setDrillShowCues(true);
        setDrillFeedback({
          kind: 'solved',
          title: 'Technique Mastered!',
          body: drill.successExplanation,
        });
        onCompleteTutorial(selectedLesson.id);
        return;
      }

      setDrillFeedback({
        kind: 'correct',
        title: `Nice find: ${evalRes.san}!`,
        body: 'Follow through after the opponent responds.',
      });
      setDrillPhase('thinking');

      const oppUci = drill.moves[nextIndex];
      scheduleTimer(() => {
        try {
          const chess = new Chess(nextFen);
          const oppMove = applyUciMove(chess, oppUci);
          if (oppMove) {
            setDrillFen(chess.fen());
            setDrillLastMove({ from: oppMove.from, to: oppMove.to });
            setDrillMoveIndex(nextIndex + 1);
            setDrillPhase('playing');
            playMoveAudio({
              isCastle: oppMove.flags.includes('k') || oppMove.flags.includes('q'),
              isCheck: chess.isCheck(),
              isCapture: Boolean(oppMove.captured),
            });
          } else {
            setDrillMoveIndex(nextIndex + 1);
            setDrillPhase('playing');
          }
        } catch {
          setDrillPhase('playing');
        }
      }, 450);
    },
    [selectedLesson, drillPhase, drillMoveIndex, drillFen, scheduleTimer, onCompleteTutorial]
  );

  const drillHintHighlights = useMemo<BoardHighlight[]>(() => {
    if (!selectedLesson || !drillShowHint || drillPhase !== 'playing') return [];
    const expectedUci = selectedLesson.drill.moves[drillMoveIndex];
    if (!expectedUci) return [];
    const parsed = parseUci(expectedUci);
    return [{ square: parsed.from, color: 'amber' }];
  }, [selectedLesson, drillShowHint, drillPhase, drillMoveIndex]);

  // --- LESSON DETAIL VIEW ---
  if (selectedLesson) {
    const isCompleted = completedSet.has(selectedLesson.id);
    const currentStep = selectedLesson.steps[stepIdx] ?? selectedLesson.steps[0];
    const stepOrientation: PieceColor = currentStep ? getTurn(currentStep.fen) : 'w';

    return (
      <div className="space-y-4 sm:space-y-5 animate-fade-up">
        {/* Top Back + Mode Switcher Bar */}
        <div className="study-card rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTutorialStep();
              setSelectedLessonId(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f5f2eb] min-h-[42px] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Techniques</span>
          </button>

          <div className="flex items-center gap-1 rounded-xl bg-[#0f1218]/90 p-1 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTutorialStep();
                setMode('walkthrough');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold min-h-[38px] transition-all ${
                mode === 'walkthrough'
                  ? 'bg-[#d4a259] text-[#0f1218]'
                  : 'text-[#a1a8b8] hover:text-[#f5f2eb]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Walkthrough</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTutorialStep();
                setMode('drill');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold min-h-[38px] transition-all ${
                mode === 'drill'
                  ? 'bg-[#d4a259] text-[#0f1218]'
                  : 'text-[#a1a8b8] hover:text-[#f5f2eb]'
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>Practice Drill</span>
            </button>
          </div>
        </div>

        {/* Lesson Title Header */}
        <div className="px-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  DIFF_PILL[selectedLesson.difficulty]
                }`}
              >
                {DIFFICULTY_META[selectedLesson.difficulty].label}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#9aa2b3]">
                <Clock className="h-3 w-3" />
                {selectedLesson.estimatedMinutes} min study
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Completed
                </span>
              )}
            </div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#f5f2eb]">
              {selectedLesson.title}
            </h1>
            <p className="text-sm text-[#a1a8b8] mt-0.5">{selectedLesson.subtitle}</p>
          </div>
        </div>

        {/* 2-Column Lesson Body */}
        {mode === 'walkthrough' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_1fr] gap-5 items-start">
            {/* Left: Visual Walkthrough Board + Stepper */}
            <div className="space-y-3">
              <ChessBoard
                fen={currentStep.fen}
                orientation={stepOrientation}
                boardTheme={boardTheme}
                interactive={false}
                visualCues={currentStep.visualCues}
              />

              {/* Stepper Bar */}
              <div className="study-card rounded-2xl p-3 flex items-center justify-between gap-2 max-w-[min(94vw,540px)] mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTutorialStep();
                    setStepIdx((i) => Math.max(0, i - 1));
                  }}
                  disabled={stepIdx === 0}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f5f2eb] min-h-[44px]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev</span>
                </button>

                <div className="flex items-center gap-2">
                  {selectedLesson.steps.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => {
                        soundEngine.playTutorialStep();
                        setStepIdx(idx);
                      }}
                      aria-label={`Step ${idx + 1}: ${s.title}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === stepIdx ? 'w-7 bg-[#d4a259]' : 'w-2.5 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>

                {stepIdx < selectedLesson.steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTutorialStep();
                      setStepIdx((i) => Math.min(selectedLesson.steps.length - 1, i + 1));
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#d4a259] hover:bg-[#e6ba74] text-[#0f1218] font-semibold px-4 py-2 text-xs sm:text-sm min-h-[44px]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTutorialStep();
                      setMode('drill');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#0f1218] font-semibold px-4 py-2 text-xs sm:text-sm min-h-[44px]"
                  >
                    <span>Try Drill</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Step Explanation + Overview + Spot It + Pitfalls */}
            <div className="space-y-4">
              {/* Active Step Card */}
              <div className="study-card rounded-2xl p-5 border-[#d4a259]/30 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
                    Visual Example {stepIdx + 1} of {selectedLesson.steps.length}
                  </span>
                </div>
                <h2 className="font-serif-display text-lg sm:text-xl font-semibold text-[#f5f2eb]">
                  {currentStep.title}
                </h2>
                <p className="text-sm text-[#e6e1d6] leading-relaxed">{currentStep.explanation}</p>
              </div>

              {/* Overview */}
              <div className="study-card rounded-2xl p-5 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a1a8b8]">
                  Core Concept
                </h3>
                <p className="text-sm text-[#d9d5cc] leading-relaxed">{selectedLesson.overview}</p>
              </div>

              {/* How to Spot It */}
              <div className="study-card rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  How to Spot It Over the Board
                </h3>
                <ul className="space-y-2.5">
                  {selectedLesson.howToSpot.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#e7e2d7]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Common Pitfalls */}
              <div className="study-card rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Common Pitfalls to Avoid
                </h3>
                <ul className="space-y-2.5">
                  {selectedLesson.commonPitfalls.map((pitfall, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-rose-500/[0.07] border border-rose-400/20 px-3.5 py-2.5 text-sm text-[#f2dede] leading-relaxed"
                    >
                      {pitfall}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* PRACTICE DRILL MODE */
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_1fr] gap-5 items-start">
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-[#f5f2eb]">
                  {drillOrientation === 'w' ? 'White to Move' : 'Black to Move'} — Interactive Drill
                </span>
                {drillPhase === 'solved' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Solved
                  </span>
                )}
              </div>

              <ChessBoard
                fen={drillFen || selectedLesson.drill.fen}
                orientation={drillOrientation}
                boardTheme={boardTheme}
                interactive={drillPhase === 'playing'}
                allowedColor={drillOrientation}
                lastMove={drillLastMove}
                visualCues={drillShowCues ? selectedLesson.drill.visualCues : null}
                extraArrows={drillMistakeArrows}
                extraHighlights={[...drillMistakeHighlights, ...drillHintHighlights]}
                shake={drillShake}
                onMove={handleDrillMove}
              />

              <div className="grid grid-cols-3 gap-2 max-w-[min(94vw,540px)] mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playHint();
                    setDrillShowHint(true);
                  }}
                  disabled={drillPhase !== 'playing' || drillShowHint}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/14 hover:bg-amber-500/24 disabled:opacity-45 border border-amber-400/30 text-amber-200 text-xs sm:text-sm font-semibold py-2.5 min-h-[44px]"
                >
                  <Lightbulb className="h-4 w-4 text-amber-300" />
                  <span>Hint</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTutorialStep();
                    setDrillShowCues((v) => !v);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-semibold py-2.5 min-h-[44px] ${
                    drillShowCues
                      ? 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                      : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.09] text-[#d5d8e0]'
                  }`}
                >
                  {drillShowCues ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>Cues</span>
                </button>
                <button
                  type="button"
                  onClick={() => initDrill(selectedLesson)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-[#d5d8e0] text-xs sm:text-sm font-medium py-2.5 min-h-[44px]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="study-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#d4a259]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
                  Apply {THEME_LABELS[selectedLesson.theme]}
                </span>
              </div>

              <p className="text-base text-[#f5f2eb] leading-relaxed font-medium">
                {selectedLesson.drill.prompt}
              </p>

              {drillShowHint && drillPhase !== 'solved' && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3.5 text-sm text-amber-100 animate-fade-up">
                  <span className="font-semibold text-amber-300">Hint: </span>
                  {selectedLesson.drill.hint}
                </div>
              )}

              {drillFeedback && (
                <div
                  role={drillFeedback.kind === 'wrong' ? 'alert' : 'status'}
                  className={`rounded-xl border p-4 space-y-1.5 animate-fade-up ${
                    drillFeedback.kind === 'solved'
                      ? 'bg-emerald-500/12 border-emerald-400/35'
                      : drillFeedback.kind === 'correct'
                        ? 'bg-emerald-500/10 border-emerald-400/25'
                        : 'bg-rose-500/12 border-rose-400/35'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {drillFeedback.kind === 'wrong' ? (
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-[#f5f2eb]">
                      {drillFeedback.title}
                    </span>
                  </div>
                  <p className="text-sm text-[#e8e3d9] leading-relaxed">{drillFeedback.body}</p>
                </div>
              )}

              <div className="pt-2 border-t border-white/[0.08] flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => onPracticeTheme(selectedLesson.theme)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4a259] hover:bg-[#e6ba74] text-[#0f1218] font-semibold text-sm px-4 py-3 min-h-[46px] shadow-md shadow-[#d4a259]/20 transition-colors"
                >
                  <Swords className="h-4 w-4" />
                  <span>Practice {THEME_LABELS[selectedLesson.theme]} Puzzles</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('walkthrough')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[#e7e2d7] text-sm font-medium px-4 py-2.5 min-h-[44px]"
                >
                  <BookOpen className="h-4 w-4 text-[#d4a259]" />
                  <span>Review Steps</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- TUTORIAL LIBRARY GRID ---
  const completedCount = tutorials.filter((t) => completedSet.has(t.id)).length;
  const pct = tutorials.length > 0 ? Math.round((completedCount / tutorials.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Curriculum Header */}
      <div className="study-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a259]">
            Interactive Curriculum
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#f5f2eb]">
            Tactical Technique Academy
          </h1>
          <p className="text-sm text-[#a1a8b8] max-w-xl">
            Master the essential building blocks of chess calculation through step-by-step visual board diagrams and hands-on drills.
          </p>
        </div>

        <div className="sm:min-w-[210px] rounded-xl bg-[#0f1218]/80 border border-white/[0.08] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a1a8b8] font-medium">Academy Progress</span>
            <span className="font-mono-code font-semibold text-[#e6ba74]">
              {completedCount}/{tutorials.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d4a259] to-[#34d399] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 10 Tutorial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tutorials.map((lesson, idx) => {
          const done = completedSet.has(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                soundEngine.playTutorialStep();
                setSelectedLessonId(lesson.id);
                setMode('walkthrough');
                setStepIdx(0);
              }}
              className={`study-card group rounded-2xl p-5 text-left flex flex-col justify-between gap-4 transition-all hover:border-[#d4a259]/45 hover:-translate-y-0.5 ${
                done ? 'border-emerald-400/25' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-semibold text-[#d4a259]/90 bg-[#d4a259]/12 border border-[#d4a259]/25 rounded-lg px-2 py-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        DIFF_PILL[lesson.difficulty]
                      }`}
                    >
                      {DIFFICULTY_META[lesson.difficulty].label}
                    </span>
                    {done && (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300"
                        title="Completed"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="font-serif-display text-lg font-semibold text-[#f5f2eb] group-hover:text-[#e6ba74] transition-colors">
                    {lesson.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#a1a8b8] mt-1 line-clamp-2 leading-relaxed">
                    {lesson.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs text-[#9aa2b3]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#d4a259]" />
                  {lesson.estimatedMinutes} min &middot; {lesson.steps.length} diagrams + drill
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#d4a259] group-hover:translate-x-0.5 transition-transform">
                  {done ? 'Review' : 'Study'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TutorialView;
