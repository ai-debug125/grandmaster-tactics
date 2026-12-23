import type { Puzzle } from '../lib/types';
import { BEGINNER_PUZZLES } from './puzzlesBeginner';
import { INTERMEDIATE_PUZZLES } from './puzzlesIntermediate';
import { ADVANCED_PUZZLES } from './puzzlesAdvanced';
import { MASTER_PUZZLES } from './puzzlesMaster';

export const PUZZLES: Puzzle[] = [
  ...BEGINNER_PUZZLES,
  ...INTERMEDIATE_PUZZLES,
  ...ADVANCED_PUZZLES,
  ...MASTER_PUZZLES,
];
