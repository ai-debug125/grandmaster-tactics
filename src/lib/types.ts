export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'master';

export type TacticalTheme =
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discovered-attack'
  | 'back-rank'
  | 'smothered-mate'
  | 'deflection'
  | 'removing-defender'
  | 'zwischenzug'
  | 'sacrifice'
  | 'endgame'
  | 'mate-pattern';

export type CueColor = 'emerald' | 'amber' | 'rose' | 'sky';

export interface BoardArrow {
  from: string;
  to: string;
  color: CueColor;
  label?: string;
}

export interface BoardHighlight {
  square: string;
  color: CueColor;
}

export interface VisualCue {
  arrows: BoardArrow[];
  highlights: BoardHighlight[];
}

export interface Puzzle {
  id: string;
  title: string;
  difficulty: Difficulty;
  rating: number;
  themes: TacticalTheme[];
  fen: string;
  setupMove?: string;
  moves: string[];
  introNarrative: string;
  hints: [string, string, string];
  moveExplanations: string[];
  solutionSummary: string;
  visualCues: VisualCue;
}

export interface TutorialStep {
  title: string;
  fen: string;
  explanation: string;
  visualCues: VisualCue;
}

export interface TutorialDrill {
  fen: string;
  setupMove?: string;
  moves: string[];
  prompt: string;
  hint: string;
  successExplanation: string;
  visualCues: VisualCue;
}

export interface TutorialLesson {
  id: string;
  theme: TacticalTheme;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  overview: string;
  howToSpot: string[];
  commonPitfalls: string[];
  steps: TutorialStep[];
  drill: TutorialDrill;
}

export interface PuzzleAttempt {
  id: string;
  puzzleId: string;
  difficulty: Difficulty;
  themes: TacticalTheme[];
  solved: boolean;
  hintsUsed: number;
  mistakes: number;
  timeMs: number;
  ratingBefore: number;
  ratingAfter: number;
  timestamp: number;
}

export type BoardTheme = 'walnut' | 'emerald' | 'slate' | 'parchment';

export interface UserProgress {
  rating: number;
  peakRating: number;
  streak: number;
  bestStreak: number;
  solvedIds: string[];
  completedTutorials: string[];
  attempts: PuzzleAttempt[];
  soundEnabled: boolean;
  boardTheme: BoardTheme;
  updatedAt: number;
}

// Helper types for chess engine and analytics

export type PieceColor = 'w' | 'b';
export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export interface ParsedUciMove {
  from: string;
  to: string;
  promotion?: PromotionPiece;
}

export type MoveEvaluationStatus = 'correct' | 'alt-mate' | 'wrong' | 'illegal';

export interface MoveEvaluationResult {
  status: MoveEvaluationStatus;
  san?: string;
  newFen?: string;
  isCapture?: boolean;
  isCheck?: boolean;
  isCastle?: boolean;
  isMate?: boolean;
  feedback?: string;
  mistakeArrows?: BoardArrow[];
  mistakeHighlights?: BoardHighlight[];
}

export interface ReplayStep {
  index: number;
  fen: string;
  lastMove?: { from: string; to: string };
  san?: string;
  uci?: string;
  caption: string;
  isPlayerMove: boolean;
}

export interface DifficultyMeta {
  label: string;
  range: string;
  color: string;
  description: string;
}

export interface ThemeStat {
  theme: TacticalTheme;
  label: string;
  attempts: number;
  solved: number;
  accuracy: number;
  avgTimeMs: number;
  totalHints: number;
}

export interface DifficultyStat {
  difficulty: Difficulty;
  label: string;
  range: string;
  totalPuzzles: number;
  solvedUnique: number;
  completionPct: number;
  attempts: number;
  solvedAttempts: number;
  accuracy: number;
}

export interface RatingPoint {
  index: number;
  label: string;
  rating: number;
  solved: boolean;
  difficulty: Difficulty;
  timestamp: number;
}

export interface DailyActivity {
  dateKey: string;
  label: string;
  attempts: number;
  solved: number;
  accuracy: number;
}

export interface CoachInsight {
  id: string;
  kind: 'strength' | 'weakness' | 'speed' | 'streak' | 'milestone';
  title: string;
  body: string;
  actionTheme?: TacticalTheme;
  actionLabel?: string;
}
