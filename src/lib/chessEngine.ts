import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import type {
  BoardArrow,
  BoardHighlight,
  Difficulty,
  DifficultyMeta,
  MoveEvaluationResult,
  ParsedUciMove,
  PieceColor,
  PromotionPiece,
  Puzzle,
  ReplayStep,
  TacticalTheme,
} from './types';

export const ALL_THEMES: TacticalTheme[] = [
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
];

export const THEME_LABELS: Record<TacticalTheme, string> = {
  fork: 'Fork',
  pin: 'Pin',
  skewer: 'Skewer',
  'discovered-attack': 'Discovered Attack',
  'back-rank': 'Back-Rank Mate',
  'smothered-mate': 'Smothered Mate',
  deflection: 'Deflection',
  'removing-defender': 'Removing the Defender',
  zwischenzug: 'Zwischenzug',
  sacrifice: 'Tactical Sacrifice',
  endgame: 'Endgame Tactics',
  'mate-pattern': 'Mating Pattern',
};

export const ALL_DIFFICULTIES: Difficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
  'master',
];

export const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  beginner: {
    label: 'Beginner',
    range: '800–1100',
    color: 'emerald',
    description: 'Essential one- and two-move tactics, forks, pins, and classic checkmates.',
  },
  intermediate: {
    label: 'Intermediate',
    range: '1150–1500',
    color: 'sky',
    description: 'Multi-move combinations involving deflections, skewers, and discovered attacks.',
  },
  advanced: {
    label: 'Advanced',
    range: '1550–1900',
    color: 'amber',
    description: 'Sharp tactical sequences, zwischenzugs, sacrifices, and forcing mating nets.',
  },
  master: {
    label: 'Master',
    range: '1950–2300',
    color: 'rose',
    description: 'Deep calculation, quiet killer moves, queen sacrifices, and endgame precision.',
  },
};

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

function isValidPromotion(ch: string): ch is PromotionPiece {
  return ch === 'q' || ch === 'r' || ch === 'b' || ch === 'n';
}

/**
 * Parses a 4- or 5-character UCI move string (e.g. "e2e4", "e7e8q").
 */
export function parseUci(uci: string): ParsedUciMove {
  const clean = uci.trim().toLowerCase();
  const from = clean.slice(0, 2);
  const to = clean.slice(2, 4);
  const promoChar = clean.slice(4, 5);
  return {
    from,
    to,
    ...(isValidPromotion(promoChar) ? { promotion: promoChar } : {}),
  };
}

/**
 * Safely applies a UCI move string to a `Chess` instance.
 * Returns the resulting `Move` object on success, or `null` if illegal/invalid.
 */
export function applyUciMove(chess: Chess, uci: string): Move | null {
  try {
    const parsed = parseUci(uci);
    if (!parsed.from || !parsed.to) return null;
    return chess.move({
      from: parsed.from as Square,
      to: parsed.to as Square,
      ...(parsed.promotion ? { promotion: parsed.promotion } : {}),
    });
  } catch {
    return null;
  }
}

/**
 * Computes the effective puzzle starting position after applying an optional setup move.
 */
export function getStartingPosition(
  fen: string,
  setupMove?: string
): {
  fen: string;
  lastMove?: { from: string; to: string };
  san?: string;
  turn: PieceColor;
  isCapture?: boolean;
  isCheck?: boolean;
  isCastle?: boolean;
} {
  try {
    const chess = new Chess(fen);
    if (setupMove) {
      const move = applyUciMove(chess, setupMove);
      if (move) {
        return {
          fen: chess.fen(),
          lastMove: { from: move.from, to: move.to },
          san: move.san,
          turn: chess.turn(),
          isCapture: Boolean(move.captured),
          isCheck: chess.isCheck(),
          isCastle: move.flags.includes('k') || move.flags.includes('q'),
        };
      }
    }
    return { fen: chess.fen(), turn: chess.turn() };
  } catch {
    return { fen, turn: 'w' };
  }
}

/**
 * Returns the side to move ('w' or 'b') for the given FEN.
 */
export function getTurn(fen: string): PieceColor {
  try {
    return new Chess(fen).turn();
  } catch {
    return 'w';
  }
}

/**
 * Returns all unique legal destination squares for the piece on `square`.
 */
export function getLegalTargets(fen: string, square: string): string[] {
  try {
    const chess = new Chess(fen);
    const moves = chess.moves({ square: square as Square, verbose: true });
    const seen = new Set<string>();
    const targets: string[] = [];
    for (const move of moves) {
      if (!seen.has(move.to)) {
        seen.add(move.to);
        targets.push(move.to);
      }
    }
    return targets;
  } catch {
    return [];
  }
}

/**
 * Checks whether moving from `from` to `to` in `fen` requires a pawn promotion choice.
 */
export function isPromotionMove(fen: string, from: string, to: string): boolean {
  try {
    const chess = new Chess(fen);
    const moves = chess.moves({ square: from as Square, verbose: true });
    return moves.some((m) => m.to === to && Boolean(m.promotion));
  } catch {
    return false;
  }
}

/**
 * If the side to move is currently in check, returns their king's square (e.g. "e8").
 */
export function getCheckedKingSquare(fen: string): string | null {
  try {
    const chess = new Chess(fen);
    if (!chess.isCheck()) return null;
    const turn = chess.turn();
    const board = chess.board();
    for (const row of board) {
      for (const cell of row) {
        if (cell && cell.type === 'k' && cell.color === turn) {
          return cell.square;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Evaluates a candidate player move against the expected UCI solution.
 * - Accepts exact match as `'correct'`.
 * - Accepts any immediate checkmate as `'alt-mate'`.
 * - For `'wrong'` moves, inspects opponent refutations with `chess.js` to return
 *   natural-language coaching feedback and visual refutation arrows.
 */
export function evaluatePlayerMove(
  fen: string,
  from: string,
  to: string,
  expectedUci: string,
  promotion?: string
): MoveEvaluationResult {
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return { status: 'illegal', feedback: 'Invalid board position.' };
  }

  const fromSq = from.toLowerCase();
  const toSq = to.toLowerCase();
  const normalizedPromo =
    promotion && isValidPromotion(promotion.toLowerCase())
      ? (promotion.toLowerCase() as PromotionPiece)
      : undefined;

  const needsPromo = isPromotionMove(fen, fromSq, toSq);
  const chosenPromo: PromotionPiece | undefined = needsPromo
    ? normalizedPromo ?? 'q'
    : undefined;

  let playedMove: Move | null = null;
  try {
    playedMove = chess.move({
      from: fromSq as Square,
      to: toSq as Square,
      ...(chosenPromo ? { promotion: chosenPromo } : {}),
    });
  } catch {
    playedMove = null;
  }

  if (!playedMove) {
    return {
      status: 'illegal',
      feedback: 'That move is not legal in this position.',
    };
  }

  const isCapture = Boolean(playedMove.captured);
  const isCheck = chess.isCheck();
  const isCastle = playedMove.flags.includes('k') || playedMove.flags.includes('q');
  const isMate = chess.isCheckmate();
  const newFen = chess.fen();

  const expected = parseUci(expectedUci);
  const promoMatches =
    expected.promotion !== undefined
      ? expected.promotion === chosenPromo
      : !chosenPromo;

  if (
    expected.from === fromSq &&
    expected.to === toSq &&
    promoMatches
  ) {
    return {
      status: 'correct',
      san: playedMove.san,
      newFen,
      isCapture,
      isCheck,
      isCastle,
      isMate,
    };
  }

  // Accept any alternate immediate checkmate!
  if (isMate) {
    return {
      status: 'alt-mate',
      san: playedMove.san,
      newFen,
      isCapture,
      isCheck: true,
      isCastle,
      isMate: true,
      feedback: `Brilliant! ${playedMove.san} delivers an alternate checkmate on the spot.`,
    };
  }

  // Analyze why the move fails using chess.js refutation search
  const analysis = analyzeWrongMove(fen, chess, playedMove, expectedUci);

  return {
    status: 'wrong',
    san: playedMove.san,
    newFen,
    isCapture,
    isCheck,
    isCastle,
    isMate: false,
    feedback: analysis.feedback,
    mistakeArrows: analysis.arrows,
    mistakeHighlights: analysis.highlights,
  };
}

function analyzeWrongMove(
  originalFen: string,
  afterPlayerChess: Chess,
  playedMove: Move,
  expectedUci: string
): {
  feedback: string;
  arrows: BoardArrow[];
  highlights: BoardHighlight[];
} {
  const oppColor = afterPlayerChess.turn();
  const oppSide = oppColor === 'w' ? 'White' : 'Black';
  const movedPieceName = PIECE_NAMES[playedMove.piece];
  const movedPieceVal = PIECE_VALUES[playedMove.piece];
  const highlights: BoardHighlight[] = [{ square: playedMove.to, color: 'rose' }];

  // 1. Accidental stalemate!
  if (afterPlayerChess.isStalemate()) {
    return {
      feedback: `Careful — ${playedMove.san} leaves ${oppSide} with no legal moves, throwing away the win as a stalemate!`,
      arrows: [],
      highlights,
    };
  }

  const replies = afterPlayerChess.moves({ verbose: true });

  // 2. Does the player's move walk into an immediate checkmate?
  for (const reply of replies) {
    const sim = new Chess(afterPlayerChess.fen());
    sim.move(reply);
    if (sim.isCheckmate()) {
      return {
        feedback: `Danger! ${playedMove.san} leaves your king exposed — ${oppSide} can checkmate immediately with ${reply.san}.`,
        arrows: [{ from: reply.from, to: reply.to, color: 'rose', label: 'Mate' }],
        highlights,
      };
    }
  }

  // 3. Does the moved piece get captured on its landing square for free or at a loss?
  const capturesOnMovedSq = replies
    .filter((r) => r.to === playedMove.to && Boolean(r.captured))
    .sort((a, b) => PIECE_VALUES[a.piece] - PIECE_VALUES[b.piece]);

  if (capturesOnMovedSq.length > 0) {
    const bestCap = capturesOnMovedSq[0];
    const simAfterCap = new Chess(afterPlayerChess.fen());
    simAfterCap.move(bestCap);
    const recaptures = simAfterCap
      .moves({ verbose: true })
      .filter((m) => m.to === playedMove.to);

    const capturedAlready = playedMove.captured ? PIECE_VALUES[playedMove.captured] : 0;
    const netLossIfNoRecap = movedPieceVal - capturedAlready;

    if (recaptures.length === 0 && netLossIfNoRecap > 0) {
      return {
        feedback: `${playedMove.san} hangs your ${movedPieceName} on ${playedMove.to} — ${oppSide} simply captures it for free with ${bestCap.san}.`,
        arrows: [{ from: bestCap.from, to: bestCap.to, color: 'rose' }],
        highlights,
      };
    }

    if (PIECE_VALUES[bestCap.piece] < movedPieceVal && capturedAlready < movedPieceVal) {
      return {
        feedback: `${playedMove.san} loses material — ${oppSide} wins your ${movedPieceName} with ${bestCap.san} (${PIECE_NAMES[bestCap.piece]} takes ${movedPieceName}).`,
        arrows: [{ from: bestCap.from, to: bestCap.to, color: 'rose' }],
        highlights,
      };
    }

    if (recaptures.length > 0 && capturedAlready === 0) {
      return {
        feedback: `${playedMove.san} allows ${oppSide} to simplify with ${bestCap.san}, neutralizing your tactical threat.`,
        arrows: [{ from: bestCap.from, to: bestCap.to, color: 'rose' }],
        highlights,
      };
    }
  }

  // 4. Does opponent win a valuable piece elsewhere on the board?
  const bigCaptures = replies
    .filter((r) => r.captured && PIECE_VALUES[r.captured] >= 3)
    .sort((a, b) => {
      const valDiff = PIECE_VALUES[b.captured!] - PIECE_VALUES[a.captured!];
      if (valDiff !== 0) return valDiff;
      return PIECE_VALUES[a.piece] - PIECE_VALUES[b.piece];
    });

  if (bigCaptures.length > 0) {
    const threat = bigCaptures[0];
    const simAfterThreat = new Chess(afterPlayerChess.fen());
    simAfterThreat.move(threat);
    const canRecap = simAfterThreat
      .moves({ verbose: true })
      .some((m) => m.to === threat.to);

    if (!canRecap || PIECE_VALUES[threat.piece] < PIECE_VALUES[threat.captured!]) {
      const targetName = PIECE_NAMES[threat.captured!];
      return {
        feedback: `${playedMove.san} overlooks ${oppSide}'s counter-threat — ${oppSide} can capture your ${targetName} with ${threat.san}.`,
        arrows: [{ from: threat.from, to: threat.to, color: 'rose' }],
        highlights: [
          ...highlights,
          { square: threat.to, color: 'amber' },
        ],
      };
    }
  }

  // 5. Does opponent seize the initiative with a counter-check?
  const checkReply = replies.find((r) => r.san.includes('+'));
  if (checkReply) {
    return {
      feedback: `${playedMove.san} hands over the initiative — ${oppSide} can hit back with a forcing check (${checkReply.san}).`,
      arrows: [{ from: checkReply.from, to: checkReply.to, color: 'rose', label: '+' }],
      highlights,
    };
  }

  // 6. Compare against the expected tactical strike without spoiling the exact move
  try {
    const refChess = new Chess(originalFen);
    const expectedMove = applyUciMove(refChess, expectedUci);
    if (expectedMove) {
      if (refChess.isCheckmate()) {
        return {
          feedback: `Close, but ${playedMove.san} lets the enemy king escape. There is an immediate checkmate on the board!`,
          arrows: [],
          highlights,
        };
      }
      if (refChess.isCheck() && !afterPlayerChess.isCheck()) {
        return {
          feedback: `${playedMove.san} is a bit too slow — look for a forcing check that keeps ${oppSide} on the back foot.`,
          arrows: [],
          highlights,
        };
      }
      if (expectedMove.captured && !playedMove.captured) {
        return {
          feedback: `${playedMove.san} misses a sharp tactical strike. Scan the board for undefended or overloaded pieces.`,
          arrows: [],
          highlights,
        };
      }
    }
  } catch {
    // Fallback below
  }

  return {
    feedback: `${playedMove.san} misses the sharpest continuation and gives ${oppSide} time to defend. Look for checks, captures, and double attacks.`,
    arrows: [],
    highlights,
  };
}

/**
 * Builds a step-by-step interactive replay timeline for a puzzle solution.
 * Step 0 is the puzzle starting position (after `setupMove` if present).
 * Subsequent steps walk through every player move and opponent reply with captions.
 */
export function buildReplayTimeline(puzzle: Puzzle): ReplayStep[] {
  const steps: ReplayStep[] = [];

  try {
    const chess = new Chess(puzzle.fen);
    let initialLastMove: { from: string; to: string } | undefined;
    let initialSan: string | undefined;

    if (puzzle.setupMove) {
      const setup = applyUciMove(chess, puzzle.setupMove);
      if (setup) {
        initialLastMove = { from: setup.from, to: setup.to };
        initialSan = setup.san;
      }
    }

    steps.push({
      index: 0,
      fen: chess.fen(),
      lastMove: initialLastMove,
      san: initialSan,
      uci: puzzle.setupMove,
      caption: puzzle.introNarrative,
      isPlayerMove: false,
    });

    for (let i = 0; i < puzzle.moves.length; i++) {
      const uci = puzzle.moves[i];
      const isPlayerMove = i % 2 === 0;
      const move = applyUciMove(chess, uci);
      if (!move) break;

      let caption: string;
      if (isPlayerMove) {
        const playerMoveIndex = Math.floor(i / 2);
        const explanation = puzzle.moveExplanations[playerMoveIndex];
        caption = explanation
          ? explanation
          : `Best move: ${move.san}.`;
      } else if (chess.isCheck()) {
        caption = `Opponent tries ${move.san} with check, but the tactic still lands.`;
      } else if (move.captured) {
        caption = `Opponent captures with ${move.san}.`;
      } else {
        caption = `Opponent responds with ${move.san}.`;
      }

      steps.push({
        index: steps.length,
        fen: chess.fen(),
        lastMove: { from: move.from, to: move.to },
        san: move.san,
        uci,
        caption,
        isPlayerMove,
      });
    }
  } catch {
    // Return whatever valid steps were built
  }

  return steps;
}
