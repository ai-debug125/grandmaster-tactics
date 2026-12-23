import type { Puzzle } from '../lib/types';

export const INTERMEDIATE_PUZZLES: Puzzle[] = [
  // =========================================================================
  // 1. DISCOVERED ATTACK (1180, White to move)
  // =========================================================================
  {
    id: 'int-01',
    title: 'Uncovering the Queen Ambush',
    difficulty: 'intermediate',
    rating: 1180,
    themes: ['discovered-attack'],
    fen: 'r4rk1/ppp2ppp/2n5/3q4/8/3B4/PPP2PPP/R2QR1K1 w - - 0 1',
    moves: ['d3h7', 'g8h7', 'd1d5'],
    introNarrative:
      'Black’s queen struts boldly in the center on d5 without a single defender behind her. White’s bishop on d3 is the only piece standing between White’s queen and that exposed target—can you clear the d-file with tempo?',
    hints: [
      'Notice how White’s queen on d1 and Black’s queen on d5 share the exact same open d-file, separated only by your light-squared bishop.',
      'If your bishop moves away with check, Black will have no time to rescue the queen on d5.',
      'Play 1. Bxh7+! Whether Black’s king captures on h7 or retreats to h8, the d-file opens wide for 2. Qxd5.',
    ],
    moveExplanations: [
      '1. Bxh7+! clears the d-file with a forcing check against Black’s king, robbing Black of the tempo needed to move the undefended queen on d5.',
      '2. Qxd5 harvests Black’s exposed queen cleanly—White emerges up a queen and a pawn for a single bishop.',
    ],
    solutionSummary:
      'A classic discovered attack with check: sacrificing the bishop on h7 forces Black’s king to respond while White’s queen silently unleashes down the d-file to capture on d5.',
    visualCues: {
      arrows: [
        { from: 'd3', to: 'h7', color: 'emerald', label: 'Bxh7+' },
        { from: 'd1', to: 'd5', color: 'rose', label: 'Discovered' },
      ],
      highlights: [
        { square: 'd3', color: 'sky' },
        { square: 'h7', color: 'emerald' },
        { square: 'd5', color: 'rose' },
        { square: 'g8', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 2. SKEWER (1210, Black to move)
  // =========================================================================
  {
    id: 'int-02',
    title: 'Piercing the Long Diagonal',
    difficulty: 'intermediate',
    rating: 1210,
    themes: ['skewer'],
    fen: '3r4/pp3pkp/4b1p1/8/8/N1P2KP1/1P3P1P/7R b - - 0 1',
    moves: ['e6d5', 'f3e3', 'd5h1'],
    introNarrative:
      'White’s king has marched into the center to stay active in the endgame, unwittingly stepping onto the same light-squared diagonal as the corner rook on h1. Find the razor-sharp bishop stroke that spears both pieces at once.',
    hints: [
      'Trace the long a8–h1 diagonal: both White’s king on f3 and rook on h1 sit along that exact ray.',
      'Can your light-squared bishop deliver check from a square that also sees straight through the king to h1?',
      'Strike with 1... Bd5+! White’s king is forced off the diagonal, leaving the rook on h1 completely helpless.',
    ],
    moveExplanations: [
      '1... Bd5+! launches a lethal diagonal skewer—White’s king must step aside because no piece can block on e4 or capture on d5.',
      '2... Bxh1 collects the stranded rook in the corner, leaving Black a full rook ahead with a completely safe escape path for the bishop.',
    ],
    solutionSummary:
      'A textbook king-to-rook skewer: by checking along the a8–h1 diagonal, Black forces White’s more valuable king out of the way and captures the rook standing directly behind it.',
    visualCues: {
      arrows: [
        { from: 'e6', to: 'd5', color: 'emerald', label: 'Bd5+' },
        { from: 'd5', to: 'h1', color: 'rose', label: 'Skewer' },
      ],
      highlights: [
        { square: 'd5', color: 'emerald' },
        { square: 'f3', color: 'amber' },
        { square: 'h1', color: 'rose' },
      ],
    },
  },

  // =========================================================================
  // 3. DEFLECTION + BACK-RANK + SACRIFICE (1250, White to move, Mate in 2)
  // =========================================================================
  {
    id: 'int-03',
    title: 'Overloaded on the Seventh',
    difficulty: 'intermediate',
    rating: 1250,
    themes: ['deflection', 'back-rank', 'sacrifice'],
    fen: '7k/2q3pp/b6B/1pp5/1r6/1PQ5/5PPP/3R2K1 w - - 0 1',
    moves: ['d1d8', 'c7d8', 'c3g7'],
    introNarrative:
      'White’s queen on c3 and bishop on h6 are locked onto g7, poised for checkmate—only Black’s queen on c7 holds the seventh rank together. Notice that she is also the lone guardian of the back rank.',
    hints: [
      'Black’s queen on c7 is performing two critical defensive jobs at once: guarding g7 and guarding d8.',
      'Can you force Black’s queen off the seventh rank with a back-rank rook sacrifice?',
      'Play 1. Rd8+! Black’s only legal move is 1... Qxd8, abandoning g7 and allowing 2. Qxg7#.',
    ],
    moveExplanations: [
      '1. Rd8+! sacrifices the rook on the back rank to deflect Black’s overloaded queen—since Kh8 has no escape squares, 1... Qxd8 is completely forced.',
      '2. Qxg7# delivers checkmate! With the queen lured away from the seventh rank, White’s queen crashes through on g7 under the protection of the bishop on h6.',
    ],
    solutionSummary:
      'When a single piece defends two mating threats at once, strike the square that forces it to abandon the other. 1. Rd8+! rips Black’s queen away from g7 for an unstoppable mate.',
    visualCues: {
      arrows: [
        { from: 'd1', to: 'd8', color: 'emerald', label: 'Rd8+' },
        { from: 'c7', to: 'd8', color: 'amber', label: 'Forced' },
        { from: 'c3', to: 'g7', color: 'rose', label: 'Qxg7#' },
      ],
      highlights: [
        { square: 'c7', color: 'amber' },
        { square: 'd8', color: 'emerald' },
        { square: 'g7', color: 'rose' },
        { square: 'h6', color: 'sky' },
      ],
    },
  },

  // =========================================================================
  // 4. REMOVING THE DEFENDER (1280, White to move)
  // =========================================================================
  {
    id: 'int-04',
    title: 'Cutting the Anchor Loose',
    difficulty: 'intermediate',
    rating: 1280,
    themes: ['removing-defender'],
    fen: 'r4rk1/pp2qppp/5n2/1Bpb2B1/8/2P5/PP3PPP/2RQ1RK1 w - - 0 1',
    moves: ['g5f6', 'e7f6', 'd1d5'],
    introNarrative:
      'Black’s dark-squared bishop dominates the center on d5, but look closely at what keeps it alive: only the knight on f6 defends it. Eliminate that protector while keeping the initiative.',
    hints: [
      'Count the attackers and defenders on Black’s bishop on d5—only one Black piece protects it.',
      'Your dark-squared bishop on g5 can remove that defender AND simultaneously threaten Black’s queen on e7.',
      'Play 1. Bxf6! After Black recaptures with 1... Qxf6 (or 1... gxf6), 2. Qxd5 wins the stranded bishop cleanly.',
    ],
    moveExplanations: [
      '1. Bxf6! eliminates the sole defender of d5 while attacking Black’s queen on e7, forcing Black to recapture rather than rescuing the bishop.',
      '2. Qxd5 scoops up the now-undefended bishop cleanly—Black’s queen on f6 cannot protect d5, and White’s c3 pawn and f1 rook keep every counter-capture harmless.',
    ],
    solutionSummary:
      'Removing the defender is deadliest when the capture itself creates an urgent threat. By trading off f6 with an attack on Black’s queen, White leaves d5 completely unguarded.',
    visualCues: {
      arrows: [
        { from: 'g5', to: 'f6', color: 'emerald', label: 'Bxf6' },
        { from: 'f6', to: 'd5', color: 'amber', label: 'Defender' },
        { from: 'd1', to: 'd5', color: 'rose', label: 'Qxd5' },
      ],
      highlights: [
        { square: 'f6', color: 'emerald' },
        { square: 'd5', color: 'rose' },
        { square: 'e7', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 5. PIN (1320, Black to move)
  // =========================================================================
  {
    id: 'int-05',
    title: 'Frozen on the Open Diagonal',
    difficulty: 'intermediate',
    rating: 1320,
    themes: ['pin'],
    fen: 'r1r3k1/ppq1bppp/8/8/3Q1P2/2N5/PP4PP/R2R2K1 b - - 0 1',
    moves: ['e7c5', 'd4c5', 'c7c5'],
    introNarrative:
      'White pushed the f-pawn to f4 earlier, weakening the a7–g1 diagonal directly in front of the castled king. With White’s queen perched carelessly on d4, clamp down on that fatal diagonal.',
    hints: [
      'Look at the open a7–g1 diagonal running straight through White’s queen on d4 to the king on g1.',
      'Your dark-squared bishop can pin the queen to the king—and you have strong support on c5.',
      'Play 1... Bc5! White’s queen is absolutely pinned to the king and can do no better than capture on c5 before 2... Qxc5+.',
    ],
    moveExplanations: [
      '1... Bc5! clamps an absolute pin onto White’s queen along the a7–g1 diagonal—White cannot move the queen off the line, and c5 is rock-solidly backed by Black’s queen and rook.',
      '2... Qxc5+ recaptures with check, cementing a decisive material advantage of a queen for a single bishop.',
    ],
    solutionSummary:
      'Pushing the f-pawn opens the a7–g1 diagonal like a trapdoor. Pinning an enemy queen to her own king with a well-supported bishop wins the queen on the spot.',
    visualCues: {
      arrows: [
        { from: 'e7', to: 'c5', color: 'emerald', label: 'Bc5' },
        { from: 'c5', to: 'g1', color: 'rose', label: 'Absolute Pin' },
        { from: 'c7', to: 'c5', color: 'sky', label: 'Support' },
      ],
      highlights: [
        { square: 'c5', color: 'emerald' },
        { square: 'd4', color: 'rose' },
        { square: 'g1', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 6. FORK + SACRIFICE + REMOVING THE DEFENDER (1350, White to move)
  // =========================================================================
  {
    id: 'int-06',
    title: 'Paving the Way for the Royal Fork',
    difficulty: 'intermediate',
    rating: 1350,
    themes: ['fork', 'sacrifice', 'removing-defender'],
    fen: '1rb1nk2/pp3ppp/q2p4/3N4/2P5/P7/1PQB1PPP/4R1K1 w - - 0 1',
    moves: ['e1e8', 'f8e8', 'd5c7'],
    introNarrative:
      'White’s knight on d5 is dreaming of leaping to c7, right next to Black’s stranded queen on a6—but Black’s knight on e8 guards c7 and keeps the king tucked away on f8. One bold exchange sacrifice solves both problems at once.',
    hints: [
      'Look at the c7 square: if Black’s king were on e8 and the e8 knight were gone, a knight landing on c7 would fork king and queen.',
      'Can you sacrifice the rook on e8 to simultaneously eliminate the defender of c7 and drag Black’s king onto the forking square?',
      'Play 1. Rxe8+! Black’s only legal move is 1... Kxe8, walking straight into 2. Nc7+.',
    ],
    moveExplanations: [
      '1. Rxe8+! sacrifices the rook to eliminate the e8 knight guarding c7 AND forces Black’s king onto e8—every other square around f8 is blocked or controlled.',
      '2. Nc7+! lands the devastating royal fork on Ke8 and Qa6, guaranteeing the win of Black’s queen on the very next move for a massive material advantage.',
    ],
    solutionSummary:
      'A two-in-one sacrifice: 1. Rxe8+! both removes the defender of the c7 fork square and attracts Black’s king onto e8 so 2. Nc7+ wins the queen cleanly.',
    visualCues: {
      arrows: [
        { from: 'e1', to: 'e8', color: 'emerald', label: 'Rxe8+' },
        { from: 'd5', to: 'c7', color: 'sky', label: 'Nc7+' },
        { from: 'c7', to: 'e8', color: 'rose' },
        { from: 'c7', to: 'a6', color: 'rose' },
      ],
      highlights: [
        { square: 'e8', color: 'emerald' },
        { square: 'c7', color: 'sky' },
        { square: 'a6', color: 'rose' },
        { square: 'f8', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 7. MATE-PATTERN + SACRIFICE (1380, White to move, Anastasia's Mate)
  // =========================================================================
  {
    id: 'int-07',
    title: 'Anastasia’s Classic Finale',
    difficulty: 'intermediate',
    rating: 1380,
    themes: ['mate-pattern', 'sacrifice'],
    fen: 'r2r3k/pbq1Nppp/1pp5/7Q/8/3R4/PPP2PPP/R5K1 w - - 0 1',
    moves: ['h5h7', 'h8h7', 'd3h3'],
    introNarrative:
      'White’s knight on e7 already seals off the g8 and g6 escape squares, while Black’s own pawn on g7 walls in the king from the side. Rip open the h-file with a fearless queen sacrifice to complete one of chess’s most famous mating patterns.',
    hints: [
      'Notice how White’s knight on e7 covers both g8 and g6, trapping Black’s king along the edge of the board.',
      'If the h7 pawn disappears and Black’s king is drawn to h7, your rook on d3 can swing straight to the h-file.',
      'Sacrifice the queen with 1. Qxh7+! After the forced 1... Kxh7, 2. Rh3# delivers Anastasia’s Mate.',
    ],
    moveExplanations: [
      '1. Qxh7+! sacrifices the queen to strip away the h7 pawn and drag Black’s king onto h7—because Ne7 controls g8, 1... Kxh7 is Black’s only legal move.',
      '2. Rh3# completes Anastasia’s Mate! The rook seals the h-file while Ne7 covers g8 and g6, and Black’s own g7 pawn blocks the last square.',
    ],
    solutionSummary:
      'Anastasia’s Mate pairs a knight covering the two flight squares on the g-file with a rook mating along the h-file—unlocked here by the forcing queen sacrifice 1. Qxh7+! Kxh7 2. Rh3#.',
    visualCues: {
      arrows: [
        { from: 'h5', to: 'h7', color: 'emerald', label: 'Qxh7+' },
        { from: 'd3', to: 'h3', color: 'rose', label: 'Rh3#' },
        { from: 'e7', to: 'g8', color: 'sky' },
        { from: 'e7', to: 'g6', color: 'sky' },
      ],
      highlights: [
        { square: 'e7', color: 'sky' },
        { square: 'h7', color: 'emerald' },
        { square: 'h3', color: 'rose' },
        { square: 'g7', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 8. BACK-RANK + SACRIFICE + MATE-PATTERN (1420, Black to move, Mate in 2)
  // =========================================================================
  {
    id: 'int-08',
    title: 'Crashing the Back-Rank Battery',
    difficulty: 'intermediate',
    rating: 1420,
    themes: ['back-rank', 'sacrifice', 'mate-pattern'],
    fen: '2r1r1k1/R4pp1/pQ5p/1p2q3/8/1P6/P4PPP/3R2K1 b - - 0 1',
    moves: ['e5e1', 'd1e1', 'e8e1'],
    introNarrative:
      'White’s rook on the seventh and queen on b6 look menacing, but White forgot to create breathing room for the king on g1. Black’s queen and rook are already lined up in a lethal e-file battery—break straight through.',
    hints: [
      'White’s king is boxed in behind the f2, g2, and h2 pawns, leaving only the rook on d1 guarding the back rank.',
      'Black has two heavy pieces aimed at e1—don’t hesitate to send the front piece in first!',
      'Play 1... Qe1+! White is forced to recapture with 2. Rxe1, and 2... Rxe1# finishes the game.',
    ],
    moveExplanations: [
      '1... Qe1+! unleashes a fearless queen sacrifice on the back rank—White’s king has no luft, so 2. Rxe1 is the only legal response.',
      '2... Rxe1# delivers a clean back-rank checkmate as the trailing rook storms down the cleared e-file.',
    ],
    solutionSummary:
      'A classic back-rank battery breakthrough: when two heavy pieces outnumber a lone first-rank defender, sacrificing the queen up front forces the defender away and hands the rook checkmate.',
    visualCues: {
      arrows: [
        { from: 'e5', to: 'e1', color: 'emerald', label: 'Qe1+' },
        { from: 'e8', to: 'e1', color: 'rose', label: 'Rxe1#' },
        { from: 'd1', to: 'e1', color: 'amber', label: 'Forced' },
      ],
      highlights: [
        { square: 'e1', color: 'emerald' },
        { square: 'd1', color: 'amber' },
        { square: 'g1', color: 'rose' },
      ],
    },
  },

  // =========================================================================
  // 9. DISCOVERED ATTACK + MATE-PATTERN (1460, White to move, Double Check Mate)
  // =========================================================================
  {
    id: 'int-09',
    title: 'Unstoppable Double Check',
    difficulty: 'intermediate',
    rating: 1460,
    themes: ['discovered-attack', 'mate-pattern'],
    fen: 'r2r1bk1/pp3Npp/2q1Q3/2pp4/8/8/PPP2PPP/R2R2K1 w - - 0 1',
    moves: ['f7h6', 'g8h8', 'e6g8'],
    introNarrative:
      'Black’s queen on c6 is aiming straight at White’s queen on e6, so any ordinary discovered check will fail to ...Qxe6. Find the one knight leap that makes capturing either checking piece completely illegal.',
    hints: [
      'Because Black’s queen attacks e6, a single discovered check lets Black simply capture your queen.',
      'Only a double check—where both the knight and the revealed queen give check at once—forces Black’s king to move.',
      'Play 1. Nh6+! Neither 1... Qxe6 nor 1... gxh6 is legal against a double check, forcing 1... Kh8 and 2. Qg8#.',
    ],
    moveExplanations: [
      '1. Nh6+! delivers an unstoppable double check from both the knight on h6 and the queen on e6—Black cannot capture either piece and is forced to tuck the king into the corner with 1... Kh8.',
      '2. Qg8# ends the game immediately! Protected by the knight on h6, White’s queen traps the king with no escape or capture available.',
    ],
    solutionSummary:
      'Double check is chess’s ultimate forcing weapon: neither attacker can be captured and no piece can block, forcing 1... Kh8 so the queen and knight combine for 2. Qg8#.',
    visualCues: {
      arrows: [
        { from: 'f7', to: 'h6', color: 'emerald', label: 'Nh6++' },
        { from: 'e6', to: 'g8', color: 'rose', label: 'Qg8#' },
        { from: 'h6', to: 'g8', color: 'sky', label: 'Guards g8' },
      ],
      highlights: [
        { square: 'h6', color: 'emerald' },
        { square: 'e6', color: 'sky' },
        { square: 'g8', color: 'rose' },
        { square: 'c6', color: 'amber' },
      ],
    },
  },

  // =========================================================================
  // 10. DEFLECTION + FORK + SACRIFICE (1490, Black to move)
  // =========================================================================
  {
    id: 'int-10',
    title: 'Luring the Queen into the Fork',
    difficulty: 'intermediate',
    rating: 1490,
    themes: ['deflection', 'fork', 'sacrifice'],
    fen: '4r1k1/1pq2pp1/3p3p/5bn1/3R4/2N3P1/PP3P1P/3QB1K1 b - - 0 1',
    moves: ['e8e1', 'd1e1', 'g5f3'],
    introNarrative:
      'White’s fianchetto structure leaves the f3 square critically weak, and Black’s knight on g5 is eyeing a royal fork—except White’s queen on d1 currently covers f3 and stays out of fork range. Draw her straight into the trap.',
    hints: [
      'Look at the f3 square: a knight there checks White’s king on g1 AND hits e1, but right now White’s queen on d1 guards f3.',
      'What happens if you sacrifice your rook on e1 first? Notice how White’s queen is forced onto e1 to avoid losing immediately.',
      'Play 1... Rxe1+! After 2. Qxe1, White’s queen has abandoned f3 and stepped directly into the royal fork 2... Nf3+.',
    ],
    moveExplanations: [
      '1... Rxe1+! sacrifices the rook for the bishop on e1—if White flees with 2. Kg2, Black wins the queen with 2... Rxd1, so 2. Qxe1 is forced, pulling White’s queen off f3 and onto the fork square.',
      '2... Nf3+! delivers a crushing royal fork on Kg1 and Qe1, winning White’s queen on the very next move for a decisive material advantage.',
    ],
    solutionSummary:
      'A sharp deflection-into-fork combination: 1... Rxe1+! simultaneously strips White’s queen away from defending f3 and lures her onto e1, where 2... Nf3+ forks king and queen.',
    visualCues: {
      arrows: [
        { from: 'e8', to: 'e1', color: 'emerald', label: 'Rxe1+' },
        { from: 'd1', to: 'e1', color: 'amber', label: 'Deflected' },
        { from: 'g5', to: 'f3', color: 'sky', label: 'Nf3+' },
        { from: 'f3', to: 'g1', color: 'rose' },
        { from: 'f3', to: 'e1', color: 'rose' },
      ],
      highlights: [
        { square: 'e1', color: 'emerald' },
        { square: 'f3', color: 'sky' },
        { square: 'g1', color: 'rose' },
        { square: 'd1', color: 'amber' },
      ],
    },
  },
];
