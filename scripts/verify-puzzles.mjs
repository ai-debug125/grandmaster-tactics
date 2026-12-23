#!/usr/bin/env node
/**
 * Chess Tactics Validator (Node ESM + chess.js)
 *
 * Validates all 4 puzzle tier files (`puzzlesBeginner.ts`, `puzzlesIntermediate.ts`,
 * `puzzlesAdvanced.ts`, `puzzlesMaster.ts`) plus `src/data/tutorials.ts`:
 *  - Valid FEN strings
 *  - Legal UCI `setupMove` (if provided) and sequential `moves`
 *  - Odd `moves.length`
 *  - `moveExplanations.length === Math.ceil(moves.length / 2)`
 *  - Valid `[a-h][1-8]` squares & colors in `visualCues`
 *  - Checkmate verification (`chess.isCheckmate() === true`) on mate puzzles & mate drills
 *  - Unique IDs, difficulty/rating bounds, theme enums, and progressive 3-hint tuples
 *
 * Usage:
 *   node scripts/verify-puzzles.mjs               # Validates all existing files
 *   node scripts/verify-puzzles.mjs --require-all # Fails if any of the 5 files is missing
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { Chess } from 'chess.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SQUARE_RE = /^[a-h][1-8]$/;
const UCI_RE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

const VALID_DIFFICULTIES = new Set(['beginner', 'intermediate', 'advanced', 'master']);
const VALID_COLORS = new Set(['emerald', 'amber', 'rose', 'sky']);
const VALID_THEMES = new Set([
  'fork',
  'pin',
  'skewer',
  'discovered-attack',
  'back-rank',
  'smothered-mate',
  'deflection',
  'removing-defender',
  'zwischenzug',
  'sacrifice',
  'endgame',
  'mate-pattern',
]);

// Themes that strictly require a checkmate finish unless explicitly non-mate
const STRICT_MATE_THEMES = new Set(['smothered-mate', 'mate-pattern']);

const PUZZLE_FILES = [
  {
    relPath: 'src/data/puzzlesBeginner.ts',
    exportName: 'BEGINNER_PUZZLES',
    expectedDifficulty: 'beginner',
    minRating: 750,
    maxRating: 1150,
  },
  {
    relPath: 'src/data/puzzlesIntermediate.ts',
    exportName: 'INTERMEDIATE_PUZZLES',
    expectedDifficulty: 'intermediate',
    minRating: 1100,
    maxRating: 1550,
  },
  {
    relPath: 'src/data/puzzlesAdvanced.ts',
    exportName: 'ADVANCED_PUZZLES',
    expectedDifficulty: 'advanced',
    minRating: 1500,
    maxRating: 1950,
  },
  {
    relPath: 'src/data/puzzlesMaster.ts',
    exportName: 'MASTER_PUZZLES',
    expectedDifficulty: 'master',
    minRating: 1900,
    maxRating: 2350,
  },
];

const TUTORIALS_FILE = {
  relPath: 'src/data/tutorials.ts',
  exportName: 'TUTORIALS',
};

/**
 * Loads a TypeScript data module (containing only type imports) in Node ESM
 * by transpiling with TypeScript and importing from a base64 data URL.
 */
async function loadTsModule(absPath) {
  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      isolatedModules: true,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

function applyUci(chess, uci) {
  if (typeof uci !== 'string' || !UCI_RE.test(uci)) {
    return null;
  }
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci.length === 5 ? uci[4] : undefined;
  try {
    return chess.move({ from, to, ...(promotion ? { promotion } : {}) });
  } catch {
    return null;
  }
}

function validateVisualCues(cues, ctx, errors) {
  if (!cues || typeof cues !== 'object') {
    errors.push(`${ctx}: missing visualCues object`);
    return;
  }
  if (!Array.isArray(cues.arrows)) {
    errors.push(`${ctx}: visualCues.arrows must be an array`);
  } else {
    cues.arrows.forEach((arrow, idx) => {
      if (!arrow || typeof arrow !== 'object') {
        errors.push(`${ctx}: visualCues.arrows[${idx}] is not an object`);
        return;
      }
      if (!SQUARE_RE.test(arrow.from ?? '')) {
        errors.push(`${ctx}: visualCues.arrows[${idx}].from invalid square "${arrow.from}"`);
      }
      if (!SQUARE_RE.test(arrow.to ?? '')) {
        errors.push(`${ctx}: visualCues.arrows[${idx}].to invalid square "${arrow.to}"`);
      }
      if (arrow.from && arrow.from === arrow.to) {
        errors.push(`${ctx}: visualCues.arrows[${idx}] has identical from/to "${arrow.from}"`);
      }
      if (!VALID_COLORS.has(arrow.color)) {
        errors.push(`${ctx}: visualCues.arrows[${idx}].color invalid "${arrow.color}"`);
      }
    });
  }

  if (!Array.isArray(cues.highlights)) {
    errors.push(`${ctx}: visualCues.highlights must be an array`);
  } else {
    cues.highlights.forEach((hl, idx) => {
      if (!hl || typeof hl !== 'object') {
        errors.push(`${ctx}: visualCues.highlights[${idx}] is not an object`);
        return;
      }
      if (!SQUARE_RE.test(hl.square ?? '')) {
        errors.push(`${ctx}: visualCues.highlights[${idx}].square invalid "${hl.square}"`);
      }
      if (!VALID_COLORS.has(hl.color)) {
        errors.push(`${ctx}: visualCues.highlights[${idx}].color invalid "${hl.color}"`);
      }
    });
  }
}

function isExpectingCheckmate(puzzle) {
  const themes = Array.isArray(puzzle.themes) ? puzzle.themes : [];
  if (themes.some((t) => STRICT_MATE_THEMES.has(t))) {
    return true;
  }
  // If back-rank is tagged AND the puzzle's own text explicitly calls it checkmate
  const text = `${puzzle.title ?? ''} ${puzzle.solutionSummary ?? ''}`;
  if (themes.includes('back-rank') && /\bcheckmate\b|#/i.test(text)) {
    return true;
  }
  return false;
}

function validatePuzzle(puzzle, fileSpec, seenIds, errors, warnings) {
  const id = puzzle?.id || '<missing-id>';
  const ctx = `[${fileSpec.relPath} :: ${id}]`;

  if (!puzzle || typeof puzzle !== 'object') {
    errors.push(`${ctx}: puzzle entry is not an object`);
    return;
  }

  if (typeof puzzle.id !== 'string' || !puzzle.id.trim()) {
    errors.push(`${ctx}: id must be a non-empty string`);
  } else if (seenIds.has(puzzle.id)) {
    errors.push(`${ctx}: duplicate puzzle id "${puzzle.id}"`);
  } else {
    seenIds.add(puzzle.id);
  }

  if (typeof puzzle.title !== 'string' || !puzzle.title.trim()) {
    errors.push(`${ctx}: title must be a non-empty string`);
  }
  if (typeof puzzle.introNarrative !== 'string' || !puzzle.introNarrative.trim()) {
    errors.push(`${ctx}: introNarrative must be a non-empty string`);
  }
  if (typeof puzzle.solutionSummary !== 'string' || !puzzle.solutionSummary.trim()) {
    errors.push(`${ctx}: solutionSummary must be a non-empty string`);
  }

  if (!VALID_DIFFICULTIES.has(puzzle.difficulty)) {
    errors.push(`${ctx}: invalid difficulty "${puzzle.difficulty}"`);
  } else if (puzzle.difficulty !== fileSpec.expectedDifficulty) {
    errors.push(
      `${ctx}: difficulty "${puzzle.difficulty}" does not match expected "${fileSpec.expectedDifficulty}"`
    );
  }

  if (typeof puzzle.rating !== 'number' || !Number.isFinite(puzzle.rating)) {
    errors.push(`${ctx}: rating must be a finite number`);
  } else if (puzzle.rating < fileSpec.minRating || puzzle.rating > fileSpec.maxRating) {
    warnings.push(
      `${ctx}: rating ${puzzle.rating} outside typical ${fileSpec.expectedDifficulty} range [${fileSpec.minRating}..${fileSpec.maxRating}]`
    );
  }

  if (!Array.isArray(puzzle.themes) || puzzle.themes.length === 0) {
    errors.push(`${ctx}: themes must be a non-empty array`);
  } else {
    for (const theme of puzzle.themes) {
      if (!VALID_THEMES.has(theme)) {
        errors.push(`${ctx}: unknown theme "${theme}"`);
      }
    }
  }

  if (
    !Array.isArray(puzzle.hints) ||
    puzzle.hints.length !== 3 ||
    puzzle.hints.some((h) => typeof h !== 'string' || !h.trim())
  ) {
    errors.push(`${ctx}: hints must be a tuple of 3 non-empty strings`);
  }

  // Validate moves array & moveExplanations length
  if (!Array.isArray(puzzle.moves) || puzzle.moves.length === 0) {
    errors.push(`${ctx}: moves must be a non-empty array`);
    return;
  }
  if (puzzle.moves.length % 2 !== 1) {
    errors.push(`${ctx}: moves.length (${puzzle.moves.length}) must be odd`);
  }

  const expectedExplanations = Math.ceil(puzzle.moves.length / 2);
  if (!Array.isArray(puzzle.moveExplanations)) {
    errors.push(`${ctx}: moveExplanations must be an array`);
  } else if (puzzle.moveExplanations.length !== expectedExplanations) {
    errors.push(
      `${ctx}: moveExplanations.length (${puzzle.moveExplanations.length}) !== Math.ceil(moves.length / 2) (${expectedExplanations})`
    );
  } else if (puzzle.moveExplanations.some((e) => typeof e !== 'string' || !e.trim())) {
    errors.push(`${ctx}: all moveExplanations entries must be non-empty strings`);
  }

  validateVisualCues(puzzle.visualCues, ctx, errors);

  // Validate FEN + setupMove + moves with chess.js
  let chess;
  try {
    chess = new Chess(puzzle.fen);
  } catch (err) {
    errors.push(`${ctx}: invalid FEN "${puzzle.fen}" (${err.message})`);
    return;
  }

  if (puzzle.setupMove !== undefined) {
    if (!UCI_RE.test(puzzle.setupMove)) {
      errors.push(`${ctx}: setupMove "${puzzle.setupMove}" is not valid UCI`);
      return;
    }
    const sm = applyUci(chess, puzzle.setupMove);
    if (!sm) {
      errors.push(`${ctx}: illegal setupMove "${puzzle.setupMove}" from FEN "${puzzle.fen}"`);
      return;
    }
  }

  const sanLine = [];
  for (let i = 0; i < puzzle.moves.length; i++) {
    const uci = puzzle.moves[i];
    if (!UCI_RE.test(uci ?? '')) {
      errors.push(`${ctx}: moves[${i}] "${uci}" is not valid UCI`);
      return;
    }
    const mv = applyUci(chess, uci);
    if (!mv) {
      errors.push(`${ctx}: illegal moves[${i}] "${uci}" at FEN "${chess.fen()}"`);
      return;
    }
    sanLine.push(mv.san);
  }

  // Checkmate verification on mate puzzles
  if (isExpectingCheckmate(puzzle) && !chess.isCheckmate()) {
    errors.push(
      `${ctx}: mate puzzle (${puzzle.themes.join(', ')}) does NOT end in checkmate! Final SAN line: ${sanLine.join(' ')}`
    );
  }
}

function validateTutorials(tutorials, errors) {
  const seenIds = new Set();
  if (!Array.isArray(tutorials) || tutorials.length === 0) {
    errors.push(`[${TUTORIALS_FILE.relPath}]: TUTORIALS must be a non-empty array`);
    return 0;
  }

  let checkedSteps = 0;
  for (const lesson of tutorials) {
    const id = lesson?.id || '<missing-id>';
    const ctx = `[${TUTORIALS_FILE.relPath} :: ${id}]`;

    if (typeof lesson.id !== 'string' || !lesson.id.trim()) {
      errors.push(`${ctx}: missing lesson id`);
    } else if (seenIds.has(lesson.id)) {
      errors.push(`${ctx}: duplicate lesson id "${lesson.id}"`);
    } else {
      seenIds.add(lesson.id);
    }

    if (!VALID_THEMES.has(lesson.theme)) {
      errors.push(`${ctx}: invalid lesson theme "${lesson.theme}"`);
    }
    if (!VALID_DIFFICULTIES.has(lesson.difficulty)) {
      errors.push(`${ctx}: invalid lesson difficulty "${lesson.difficulty}"`);
    }

    // Validate walkthrough steps
    if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) {
      errors.push(`${ctx}: lesson.steps must be a non-empty array`);
    } else {
      lesson.steps.forEach((step, idx) => {
        const stepCtx = `${ctx} step[${idx}]`;
        checkedSteps++;
        try {
          new Chess(step.fen);
        } catch (err) {
          errors.push(`${stepCtx}: invalid FEN "${step.fen}" (${err.message})`);
        }
        validateVisualCues(step.visualCues, stepCtx, errors);
      });
    }

    // Validate interactive drill
    const drill = lesson.drill;
    const drillCtx = `${ctx} drill`;
    if (!drill || typeof drill !== 'object') {
      errors.push(`${drillCtx}: missing drill object`);
      continue;
    }

    validateVisualCues(drill.visualCues, drillCtx, errors);

    if (!Array.isArray(drill.moves) || drill.moves.length === 0) {
      errors.push(`${drillCtx}: drill.moves must be a non-empty array`);
      continue;
    }
    if (drill.moves.length % 2 !== 1) {
      errors.push(`${drillCtx}: drill.moves.length (${drill.moves.length}) must be odd`);
    }

    let chess;
    try {
      chess = new Chess(drill.fen);
    } catch (err) {
      errors.push(`${drillCtx}: invalid FEN "${drill.fen}" (${err.message})`);
      continue;
    }

    if (drill.setupMove !== undefined) {
      if (!UCI_RE.test(drill.setupMove)) {
        errors.push(`${drillCtx}: setupMove "${drill.setupMove}" is not valid UCI`);
        continue;
      }
      const sm = applyUci(chess, drill.setupMove);
      if (!sm) {
        errors.push(`${drillCtx}: illegal setupMove "${drill.setupMove}"`);
        continue;
      }
    }

    let movesOk = true;
    const sanLine = [];
    for (let i = 0; i < drill.moves.length; i++) {
      const uci = drill.moves[i];
      if (!UCI_RE.test(uci ?? '')) {
        errors.push(`${drillCtx}: moves[${i}] "${uci}" is not valid UCI`);
        movesOk = false;
        break;
      }
      const mv = applyUci(chess, uci);
      if (!mv) {
        errors.push(`${drillCtx}: illegal moves[${i}] "${uci}" at FEN "${chess.fen()}"`);
        movesOk = false;
        break;
      }
      sanLine.push(mv.san);
    }

    if (movesOk && STRICT_MATE_THEMES.has(lesson.theme) && !chess.isCheckmate()) {
      errors.push(
        `${drillCtx}: mate tutorial (${lesson.theme}) drill does NOT end in checkmate! SAN: ${sanLine.join(' ')}`
      );
    }
  }

  return checkedSteps;
}

async function main() {
  const requireAll = process.argv.includes('--require-all');
  const errors = [];
  const warnings = [];
  const seenPuzzleIds = new Set();

  let totalPuzzles = 0;
  let filesValidated = 0;
  let filesMissing = 0;

  console.log('=== Chess Puzzles & Tutorials Verification ===\n');

  for (const spec of PUZZLE_FILES) {
    const absPath = path.join(ROOT_DIR, spec.relPath);
    if (!fs.existsSync(absPath)) {
      filesMissing++;
      const msg = `${spec.relPath}: file not found yet`;
      if (requireAll) {
        errors.push(`[MISSING] ${msg}`);
      } else {
        warnings.push(`[SKIP] ${msg}`);
      }
      continue;
    }

    let mod;
    try {
      mod = await loadTsModule(absPath);
    } catch (err) {
      errors.push(`[${spec.relPath}]: failed to load module (${err.message})`);
      continue;
    }

    const list = mod[spec.exportName];
    if (!Array.isArray(list)) {
      errors.push(`[${spec.relPath}]: expected array export "${spec.exportName}"`);
      continue;
    }

    const beforeErrors = errors.length;
    for (const puzzle of list) {
      validatePuzzle(puzzle, spec, seenPuzzleIds, errors, warnings);
    }
    const fileErrors = errors.length - beforeErrors;
    filesValidated++;
    totalPuzzles += list.length;

    const status = fileErrors === 0 ? 'PASS' : 'FAIL';
    console.log(
      `[${status}] ${spec.relPath} (${spec.exportName}): ${list.length} puzzles checked, ${fileErrors} error(s)`
    );
  }

  // Validate tutorials.ts
  const tutorialsPath = path.join(ROOT_DIR, TUTORIALS_FILE.relPath);
  if (!fs.existsSync(tutorialsPath)) {
    filesMissing++;
    const msg = `${TUTORIALS_FILE.relPath}: file not found`;
    if (requireAll) {
      errors.push(`[MISSING] ${msg}`);
    } else {
      warnings.push(`[SKIP] ${msg}`);
    }
  } else {
    try {
      const mod = await loadTsModule(tutorialsPath);
      const tutorials = mod[TUTORIALS_FILE.exportName];
      const beforeErrors = errors.length;
      const stepCount = validateTutorials(tutorials, errors);
      const tutErrors = errors.length - beforeErrors;
      filesValidated++;
      const status = tutErrors === 0 ? 'PASS' : 'FAIL';
      console.log(
        `[${status}] ${TUTORIALS_FILE.relPath} (${TUTORIALS_FILE.exportName}): ${
          Array.isArray(tutorials) ? tutorials.length : 0
        } lessons (${stepCount} steps + drills) checked, ${tutErrors} error(s)`
      );
    } catch (err) {
      errors.push(`[${TUTORIALS_FILE.relPath}]: failed to load module (${err.message})`);
    }
  }

  console.log('\n--- Summary ---');
  console.log(
    `Files validated: ${filesValidated} | Missing/skipped: ${filesMissing} | Total puzzles: ${totalPuzzles} | Warnings: ${warnings.length} | Errors: ${errors.length}`
  );

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  - ${w}`);
  }

  if (errors.length > 0) {
    console.error('\nErrors:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log('\nAll validated puzzles and tutorials passed!');
}

main().catch((err) => {
  console.error('Fatal validator error:', err);
  process.exit(1);
});
