import type { Puzzle } from '../lib/types';

export const BEGINNER_PUZZLES: Puzzle[] = [
  {
    id: 'beg-01',
    title: 'Trapped Behind the Shield',
    difficulty: 'beginner',
    rating: 800,
    themes: ['back-rank', 'mate-pattern'],
    fen: '6k1/pp3ppp/8/2r5/8/8/PP3PPP/3R2K1 w - - 0 1',
    moves: ['d1d8'],
    introNarrative:
      'Black’s king looks cozy behind its three kingside pawns, but those very pawns form a prison wall. White’s rook controls the open d-file—deliver the knockout blow.',
    hints: [
      'Notice how Black’s f7, g7, and h7 pawns block the king from stepping forward.',
      'Look at the empty eighth rank—does any Black piece guard the d8 square?',
      'Slide your rook all the way down the d-file to d8 for checkmate.',
    ],
    moveExplanations: [
      'Rd8# sweeps into the undefended back rank. Black’s own pawns seal every escape square, delivering an instant checkmate.',
    ],
    solutionSummary:
      'Back-rank checkmates punish a king hemmed in by its own pawns. Always watch for an open file leading straight to the eighth rank.',
    visualCues: {
      arrows: [{ from: 'd1', to: 'd8', color: 'emerald', label: 'Rd8#' }],
      highlights: [
        { square: 'g8', color: 'rose' },
        { square: 'f7', color: 'amber' },
        { square: 'g7', color: 'amber' },
        { square: 'h7', color: 'amber' },
      ],
    },
  },
  {
    id: 'beg-02',
    title: 'Diagonal Battery Knockout',
    difficulty: 'beginner',
    rating: 830,
    themes: ['mate-pattern'],
    fen: '5rk1/pp3ppp/1q2p3/4Q3/8/1P6/PB3PPP/6K1 w - - 0 1',
    moves: ['e5g7'],
    introNarrative:
      'White’s bishop on b2 aims like a laser across the long dark-squared diagonal straight toward g7. Team up your queen with that bishop to smash through and end the game on the spot.',
    hints: [
      'Trace the diagonal from your bishop on b2 all the way to Black’s kingside pawn shield.',
      'Which pawn right in front of Black’s king is attacked by both your queen and your bishop on b2?',
      'Capture the g7 pawn with your queen—the bishop guards her so the king cannot take back.',
    ],
    moveExplanations: [
      'Qxg7# smashes through on the king’s doorstep. Supported by the bishop on b2, the queen cuts off h8 while Black’s own rook on f8 and pawns block every other exit.',
    ],
    solutionSummary:
      'A queen-and-bishop battery aimed at g7 creates an unstoppable mating kiss when the defender has no piece guarding the square.',
    visualCues: {
      arrows: [
        { from: 'e5', to: 'g7', color: 'emerald', label: 'Qxg7#' },
        { from: 'b2', to: 'g7', color: 'sky', label: 'Support' },
      ],
      highlights: [
        { square: 'g7', color: 'emerald' },
        { square: 'g8', color: 'rose' },
      ],
    },
  },
  {
    id: 'beg-03',
    title: 'The Royal Knight Fork',
    difficulty: 'beginner',
    rating: 860,
    themes: ['fork'],
    fen: '4k3/pp3ppp/8/1N1q4/8/8/PPQ2PPP/6K1 w - - 0 1',
    moves: ['b5c7', 'e8d7', 'c7d5'],
    introNarrative:
      'Black’s king is still stranded in the center while the queen stands boldly on d5. Your knight on b5 is one leap away from attacking both royal pieces at once.',
    hints: [
      'Knights love attacking two high-value pieces simultaneously because neither can block a knight check.',
      'Look for a square where your b5 knight gives check to the king on e8 and also eyes the queen on d5.',
      'Jump with Nc7+! Once Black’s king steps out of check, scoop up the queen on d5.',
    ],
    moveExplanations: [
      'Nc7+ forks the Black king on e8 and the queen on d5. Because the king is in check, Black has no time to save the queen.',
      'Nxd5 wins Black’s queen cleanly, leaving White with a decisive material advantage.',
    ],
    solutionSummary:
      'A royal fork attacking the king and queen is one of chess’s most devastating tactics. Always scan for knight jumps that strike two valuable targets at once.',
    visualCues: {
      arrows: [
        { from: 'b5', to: 'c7', color: 'emerald', label: 'Nc7+' },
        { from: 'c7', to: 'e8', color: 'rose' },
        { from: 'c7', to: 'd5', color: 'amber' },
      ],
      highlights: [
        { square: 'c7', color: 'emerald' },
        { square: 'e8', color: 'rose' },
        { square: 'd5', color: 'amber' },
      ],
    },
  },
  {
    id: 'beg-04',
    title: 'Queen Fork on the First Rank',
    difficulty: 'beginner',
    rating: 900,
    themes: ['fork'],
    fen: '5rk1/pp3ppp/3q4/8/R6P/7Q/PP4P1/6K1 b - - 0 1',
    moves: ['d6d1', 'g1f2', 'd1a4'],
    introNarrative:
      'White’s rook on a4 has wandered off without a single defender, and the first rank is wide open. Use your queen to check the king and hit that loose rook in one stroke.',
    hints: [
      'Spot the undefended White rook sitting on a4—can you attack it while giving check?',
      'Trace the diagonals out of a4 until one intersects the first rank.',
      'Drop your queen to d1 with check! After Kf2, capture the stranded rook on a4.',
    ],
    moveExplanations: [
      'Qd1+ attacks White’s king along the first rank and simultaneously targets the undefended rook on a4 along the d1–a4 diagonal.',
      'Qxa4 cashes in the loose rook cleanly after White’s king is forced to step to f2.',
    ],
    solutionSummary:
      'Queens excel at double attacks along ranks and diagonals. Whenever an enemy rook stands undefended, look for a checking square that lines up with it.',
    visualCues: {
      arrows: [
        { from: 'd6', to: 'd1', color: 'emerald', label: 'Qd1+' },
        { from: 'd1', to: 'g1', color: 'rose' },
        { from: 'd1', to: 'a4', color: 'amber' },
      ],
      highlights: [
        { square: 'd1', color: 'emerald' },
        { square: 'g1', color: 'rose' },
        { square: 'a4', color: 'amber' },
      ],
    },
  },
  {
    id: 'beg-05',
    title: 'Pinned to the Crown',
    difficulty: 'beginner',
    rating: 930,
    themes: ['pin'],
    fen: '4k2r/pp1q1ppp/5n2/8/P7/8/1P2BPPP/2Q2RK1 w - - 0 1',
    moves: ['e2b5', 'd7b5', 'a4b5'],
    introNarrative:
      'Black’s king and queen stand lined up on the a4–e8 diagonal with no c-pawn left to get in the way. Nail the queen to her king with a protected bishop.',
    hints: [
      'Look at the diagonal connecting Black’s queen on d7 and king on e8.',
      'Your pawn on a4 guards the b5 square—what happens if your bishop lands there?',
      'Play Bb5! Black’s queen is pinned to the king and has no way to escape.',
    ],
    moveExplanations: [
      'Bb5 creates an absolute pin: Black’s queen on d7 cannot legally leave the a4–e8 diagonal without exposing the king on e8.',
      'axb5 recaptures after Black’s desperate Qxb5, leaving White ahead a queen for a bishop.',
    ],
    solutionSummary:
      'An absolute pin freezes an enemy piece in front of its king. When a lower-value piece pins a queen and is well protected, the queen is doomed.',
    visualCues: {
      arrows: [
        { from: 'e2', to: 'b5', color: 'emerald', label: 'Bb5' },
        { from: 'b5', to: 'e8', color: 'rose', label: 'Pin' },
        { from: 'a4', to: 'b5', color: 'sky' },
      ],
      highlights: [
        { square: 'd7', color: 'amber' },
        { square: 'e8', color: 'rose' },
      ],
    },
  },
  {
    id: 'beg-06',
    title: 'Diagonal Skewer',
    difficulty: 'beginner',
    rating: 960,
    themes: ['skewer'],
    fen: '8/ppp1r1kp/8/3K3b/5P2/PR4PN/7P/8 b - - 0 1',
    moves: ['h5f7', 'd5d4', 'f7b3'],
    introNarrative:
      'White’s active king has stepped onto the same dark-squared diagonal as the unprotected rook on b3. Check the king from afar so it must step aside and abandon the rook.',
    hints: [
      'Draw a line through White’s king on d5 and rook on b3—which diagonal do they share?',
      'Your bishop on h5 can reach that diagonal with check on a safe square.',
      'Play Bf7+ to skewer the king and rook, then take the rook on b3 next move.',
    ],
    moveExplanations: [
      'Bf7+ checks White’s king along the f7–b3 diagonal while X-raying the undefended rook behind it. No White piece can block on e6.',
      'Bxb3 collects the abandoned rook after White’s king is forced off the diagonal.',
    ],
    solutionSummary:
      'A skewer is the reverse of a pin: you attack the more valuable piece (here the king) in front so that when it moves to safety, you win the piece hiding behind it.',
    visualCues: {
      arrows: [
        { from: 'h5', to: 'f7', color: 'emerald', label: 'Bf7+' },
        { from: 'f7', to: 'b3', color: 'rose', label: 'Skewer' },
      ],
      highlights: [
        { square: 'd5', color: 'rose' },
        { square: 'b3', color: 'amber' },
      ],
    },
  },
  {
    id: 'beg-07',
    title: 'Eliminate the Bodyguard',
    difficulty: 'beginner',
    rating: 990,
    themes: ['removing-defender'],
    fen: 'R2rk3/pp3ppp/8/5q2/3b4/2Q5/PP2BPPP/6K1 w - - 0 1',
    moves: ['a8d8', 'e8d8', 'c3d4'],
    introNarrative:
      'Black’s bishop on d4 looks fiercely planted in the center, attacking your queen on c3. Only one piece keeps that bishop alive—eliminate its bodyguard with check!',
    hints: [
      'Check which Black piece is defending the bishop on d4 right now.',
      'Your rook on a8 can capture that defender while giving check to Black’s king.',
      'Play Rxd8+! After Kxd8, the d4 bishop is completely undefended for Qxd4+.',
    ],
    moveExplanations: [
      'Rxd8+ eliminates the rook that was the sole defender of Black’s bishop on d4, forcing the king to recapture.',
      'Qxd4+ saves the queen and captures the now-unprotected bishop with check, winning a clean piece.',
    ],
    solutionSummary:
      'Removing the defender works best when you capture the guardian with check, leaving your opponent no time to rescue the piece left behind.',
    visualCues: {
      arrows: [
        { from: 'a8', to: 'd8', color: 'emerald', label: 'Rxd8+' },
        { from: 'c3', to: 'd4', color: 'amber', label: 'Qxd4+' },
      ],
      highlights: [
        { square: 'd8', color: 'rose' },
        { square: 'd4', color: 'amber' },
      ],
    },
  },
  {
    id: 'beg-08',
    title: 'Heavy Battery on the Back Rank',
    difficulty: 'beginner',
    rating: 1020,
    themes: ['back-rank', 'mate-pattern'],
    fen: '3r2k1/pp1r1ppp/8/8/R7/8/PP3PPP/2R3K1 b - - 0 1',
    moves: ['d7d1', 'c1d1', 'd8d1'],
    introNarrative:
      'White’s c1 rook is holding the entire first rank together single-handedly. With your rooks doubled on the open d-file, overwhelm the lone defender.',
    hints: [
      'Count how many rooks you have aimed at d1 compared to White’s defenders.',
      'Send your front rook onto the first rank with check—White has only one legal reply.',
      'Play Rd1+! After Rxd1, your second rook recaptures with Rxd1# for checkmate.',
    ],
    moveExplanations: [
      'Rd1+ crashes onto the first rank. White’s c1 rook is forced to capture on d1 to stop the check.',
      'Rxd1# finishes the job: White’s king is sealed in by its f2, g2, and h2 pawns with no defense left.',
    ],
    solutionSummary:
      'Doubled rooks on an open file overpower a single back-rank defender. Even when the first rank looks guarded, always count attackers versus defenders.',
    visualCues: {
      arrows: [
        { from: 'd7', to: 'd1', color: 'emerald', label: 'Rd1+' },
        { from: 'd8', to: 'd1', color: 'sky', label: 'Rxd1#' },
      ],
      highlights: [
        { square: 'c1', color: 'amber' },
        { square: 'g1', color: 'rose' },
      ],
    },
  },
  {
    id: 'beg-09',
    title: 'Second-Rank Pin',
    difficulty: 'beginner',
    rating: 1050,
    themes: ['pin'],
    fen: '1q4k1/pr3ppp/8/8/R7/P4PP1/4Q1KP/8 b - - 0 1',
    moves: ['b7b2', 'e2b2', 'b8b2'],
    introNarrative:
      'White’s king and queen are sharing the wide-open second rank. Your rook and queen are already lined up on the b-file—use the rook to pin White’s queen to her king.',
    hints: [
      'Look along the second rank: White’s queen on e2 stands directly in front of the king on g2.',
      'Your rook on b7 is backed up by your queen on b8—drop the rook onto the second rank.',
      'Play Rb2! Supported by your queen on b8, the rook pins White’s queen and wins it for a rook.',
    ],
    moveExplanations: [
      'Rb2 pins White’s queen on e2 straight to the king on g2. Supported by Qb8, the rook cannot be ignored and no piece can block.',
      'Qxb2+ recaptures with check after White’s forced Qxb2, winning the queen for a rook.',
    ],
    solutionSummary:
      'When lining up a battery to create a pin, lead with the less valuable piece! Leading with the rook instead of the queen wins huge material.',
    visualCues: {
      arrows: [
        { from: 'b7', to: 'b2', color: 'emerald', label: 'Rb2' },
        { from: 'b2', to: 'g2', color: 'rose', label: 'Pin' },
        { from: 'b8', to: 'b2', color: 'sky' },
      ],
      highlights: [
        { square: 'e2', color: 'amber' },
        { square: 'g2', color: 'rose' },
      ],
    },
  },
  {
    id: 'beg-10',
    title: 'Open h-File Guillotine',
    difficulty: 'beginner',
    rating: 1090,
    themes: ['mate-pattern'],
    fen: '6k1/pp2ppp1/1q6/2r5/4Q3/8/PP3PP1/6KR w - - 0 1',
    moves: ['e4h7', 'g8f8', 'h7h8'],
    introNarrative:
      'Black’s h-pawn is gone and your rook stands coiled on h1. Swing your queen into the open h-file to drive the enemy king to f8 and seal the corner.',
    hints: [
      'Your rook on h1 guards every square up the h-file—where can your queen safely give check?',
      'Start with Qh7+! Black’s king cannot take because of your rook on h1, forcing Kf8.',
      'Once Black plays Kf8, step your queen up to h8 for a clean checkmate.',
    ],
    moveExplanations: [
      'Qh7+ invades with rook support from h1, leaving Black’s king only one legal square on f8.',
      'Qh8# delivers checkmate along the eighth rank, with Black’s own pawns on e7, f7, and g7 blocking every flight square.',
    ],
    solutionSummary:
      'An open h-file backed by a rook turns Qh7+ into a lethal two-move mating net whenever the enemy king lacks an escape route via e7.',
    visualCues: {
      arrows: [
        { from: 'e4', to: 'h7', color: 'emerald', label: '1. Qh7+' },
        { from: 'h7', to: 'h8', color: 'amber', label: '2. Qh8#' },
        { from: 'h1', to: 'h7', color: 'sky' },
      ],
      highlights: [
        { square: 'g8', color: 'rose' },
        { square: 'f8', color: 'rose' },
      ],
    },
  },
];
