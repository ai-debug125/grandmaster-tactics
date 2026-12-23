import React, { useState, useEffect, useCallback } from 'react';
import { PUZZLES } from './data/puzzles';
import { TUTORIALS } from './data/tutorials';
import type {
  BoardTheme,
  Difficulty,
  Puzzle,
  TacticalTheme,
  UserProgress,
} from './lib/types';
import { recordPuzzleAttempt } from './lib/analytics';
import { soundEngine } from './lib/sound';
import {
  clearLocalProgress,
  loadLocalProgress,
  saveProgress,
} from './lib/storage';
import { NavShell, type NavTab } from './components/NavShell';
import { PuzzleView } from './components/PuzzleView';
import { TutorialView } from './components/TutorialView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsModal } from './components/SettingsModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('puzzles');
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Deep-link filters for seamless cross-tab navigation
  const [pendingPuzzleTheme, setPendingPuzzleTheme] = useState<TacticalTheme | 'all'>('all');
  const [pendingPuzzleDifficulty, setPendingPuzzleDifficulty] = useState<Difficulty | 'all'>('all');
  const [pendingTutorialTheme, setPendingTutorialTheme] = useState<TacticalTheme | null>(null);

  // Keep Web Audio sound engine synchronized with user preference
  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
  }, [progress.soundEnabled]);

  const progressRef = React.useRef<UserProgress>(progress);
  progressRef.current = progress;

  const persist = useCallback((next: UserProgress) => {
    const saved = saveProgress(next);
    progressRef.current = saved;
    setProgress(saved);
  }, []);

  const handleRecordAttempt = useCallback(
    (params: {
      puzzle: Puzzle;
      solved: boolean;
      hintsUsed: number;
      mistakes: number;
      timeMs: number;
    }) => {
      const res = recordPuzzleAttempt(progressRef.current, params);
      persist(res.nextProgress);
      return { ratingDelta: res.ratingDelta };
    },
    [persist]
  );

  const handleCompleteTutorial = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedTutorials.includes(lessonId)) return prev;
      const next: UserProgress = {
        ...prev,
        completedTutorials: [...prev.completedTutorials, lessonId],
        updatedAt: Date.now(),
      };
      const saved = saveProgress(next);
      progressRef.current = saved;
      return saved;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const nextSound = !prev.soundEnabled;
      soundEngine.setEnabled(nextSound);
      if (nextSound) {
        soundEngine.unlock();
        soundEngine.playTutorialStep();
      }
      const next: UserProgress = {
        ...prev,
        soundEnabled: nextSound,
        updatedAt: Date.now(),
      };
      const saved = saveProgress(next);
      progressRef.current = saved;
      return saved;
    });
  }, []);

  const handleChangeBoardTheme = useCallback((boardTheme: BoardTheme) => {
    soundEngine.playTutorialStep();
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        boardTheme,
        updatedAt: Date.now(),
      };
      const saved = saveProgress(next);
      progressRef.current = saved;
      return saved;
    });
  }, []);

  const handleTestSound = useCallback(() => {
    const wasEnabled = soundEngine.isEnabled();
    soundEngine.setEnabled(true);
    soundEngine.unlock();
    soundEngine.playSuccess();
    if (!wasEnabled) {
      window.setTimeout(() => soundEngine.setEnabled(false), 600);
    }
  }, []);

  const handleImportProgress = useCallback(
    (imported: UserProgress) => {
      soundEngine.setEnabled(imported.soundEnabled);
      persist(imported);
    },
    [persist]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = clearLocalProgress();
    // Preserve user's chosen board theme & audio preference
    const next: UserProgress = {
      ...fresh,
      boardTheme: progressRef.current.boardTheme,
      soundEnabled: progressRef.current.soundEnabled,
    };
    persist(next);
  }, [persist]);

  const handlePracticeTheme = useCallback((theme: TacticalTheme) => {
    soundEngine.playTutorialStep();
    setPendingPuzzleTheme(theme);
    setPendingPuzzleDifficulty('all');
    setActiveTab('puzzles');
  }, []);

  const handlePracticeDifficulty = useCallback((difficulty: Difficulty) => {
    soundEngine.playTutorialStep();
    setPendingPuzzleDifficulty(difficulty);
    setPendingPuzzleTheme('all');
    setActiveTab('puzzles');
  }, []);

  const handleOpenTutorialForTheme = useCallback((theme: TacticalTheme) => {
    soundEngine.playTutorialStep();
    setPendingTutorialTheme(theme);
    setActiveTab('tutorials');
  }, []);

  const clearExternalPuzzleFilters = useCallback(() => {
    setPendingPuzzleTheme('all');
    setPendingPuzzleDifficulty('all');
  }, []);

  const clearExternalTutorialTheme = useCallback(() => {
    setPendingTutorialTheme(null);
  }, []);

  return (
    <NavShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      rating={progress.rating}
      streak={progress.streak}
      soundEnabled={progress.soundEnabled}
      onToggleSound={handleToggleSound}
      onOpenSettings={() => setSettingsOpen(true)}
    >
      {activeTab === 'puzzles' && (
        <PuzzleView
          puzzles={PUZZLES}
          progress={progress}
          boardTheme={progress.boardTheme}
          initialThemeFilter={pendingPuzzleTheme}
          initialDifficultyFilter={pendingPuzzleDifficulty}
          onClearExternalFilters={clearExternalPuzzleFilters}
          onRecordAttempt={handleRecordAttempt}
          onOpenTutorialForTheme={handleOpenTutorialForTheme}
        />
      )}

      {activeTab === 'tutorials' && (
        <TutorialView
          tutorials={TUTORIALS}
          progress={progress}
          boardTheme={progress.boardTheme}
          initialTheme={pendingTutorialTheme}
          onClearInitialTheme={clearExternalTutorialTheme}
          onCompleteTutorial={handleCompleteTutorial}
          onPracticeTheme={handlePracticeTheme}
        />
      )}

      {activeTab === 'analytics' && (
        <AnalyticsView
          progress={progress}
          puzzles={PUZZLES}
          tutorials={TUTORIALS}
          onPracticeTheme={handlePracticeTheme}
          onPracticeDifficulty={handlePracticeDifficulty}
          onStartPuzzles={() => setActiveTab('puzzles')}
        />
      )}

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        progress={progress}
        boardTheme={progress.boardTheme}
        onChangeBoardTheme={handleChangeBoardTheme}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
        onTestSound={handleTestSound}
        onImportProgress={handleImportProgress}
        onResetProgress={handleResetProgress}
      />
    </NavShell>
  );
};

export default App;
