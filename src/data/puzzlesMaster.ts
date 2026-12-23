import type { Puzzle } from '../lib/types';

export const MASTER_PUZZLES: Puzzle[] = [
  {
    id: 'mst-01',
    title: 'The Royal Suffocation',
    difficulty: 'master',
    rating: 1960,
    themes: ['smothered-mate', 'sacrifice', 'mate-pattern'],
    fen: '1n1bkr2/ppq1np1p/6p1/P1p5/2NQ4/2P5/1P3PPP/3RR1K1 b - - 0 1',
    setupMove: 'c7a5',
    moves: ['d4d7', 'b8d7', 'c4d6'],
    introNarrative:
      'Black’s queen just snatched the a5 pawn (1...Qxa5??), abandoning control of d6 while leaving the king stranded on e8. An immediate 1. Nd6+ lets the king slip out to d7—seal that sole escape square with a shocking queen sacrifice.',
    hints: [
      'Black’s king is already hemmed in by its own bishop on d8, rook on f8, knight on e7, and f7 pawn—only d7 remains open.',
      'If a Black piece were forced to stand on d7, your c4 knight could deliver a center-board smothered mate from d6.',
      'Sacrifice the queen on the open d7 square with 1. Qd7+!!—Black must reply 1...Nxd7, walking straight into 2. Nd6#.',
    ],
    moveExplanations: [
      '1. Qd7+!! sacrifices the queen on d7 (protected by the d1 rook so 1...Kxd7 is illegal), forcing Black’s b8 knight to block the king’s sole flight square with 1...Nxd7.',
      '2. Nd6# delivers a textbook center-board smothered checkmate: every square around e8 is entombed by Black’s own army.',
    ],
    solutionSummary:
      'Because 1. Nd6+ allows 1...Kd7, White first plays the stunning decoy sacrifice 1. Qd7+!! Nxd7 to seal the escape hatch, finishing with 2. Nd6# smothered mate.',
    visualCues: {
      arrows: [
        { from: 'd4', to: 'd7', color: 'rose', label: 'Qd7+!!' },
        { from: 'c4', to: 'd6', color: 'emerald', label: 'Nd6#' },
        { from: 'd1', to: 'd7', color: 'sky' },
      ],
      highlights: [
        { square: 'd7', color: 'rose' },
        { square: 'd6', color: 'emerald' },
        { square: 'e8', color: 'amber' },
        { square: 'd1', color: 'sky' },
      ],
    },
  },
  {
    id: 'mst-02',
    title: 'Long-Diagonal Shatter',
    difficulty: 'master',
    rating: 1990,
    themes: ['sacrifice', 'discovered-attack', 'mate-pattern'],
    fen: 'r3r1k1/pb3ppp/1p6/7q/2Bn4/2P5/PPQ2PPP/R4RK1 w - - 0 1',
    setupMove: 'c2a4',
    moves: ['d4f3', 'g2f3', 'h5g5', 'g1h1', 'b7f3'],
    introNarrative:
      'White’s queen just stepped out of your knight fork to a4 (1. Qa4??), counter-attacking your e8 rook while leaving the kingside pawns exposed to your knight, queen, and b7 sniper bishop. Tear open White’s pawn shield with a lethal knight sacrifice.',
    hints: [
      'Your d4 knight can leap into f3 with check—notice that 2. Kh1 would allow an instant checkmate on h2!',
      'After 1...Nf3+! forces 2. gxf3, the g-file and the a8–h1 diagonal both crack wide open toward White’s king.',
      'Follow up with 2...Qg5+! to drive the king into the corner (3. Kh1), then sweep in with 3...Bxf3#.',
    ],
    moveExplanations: [
      '1...Nf3+!! shatters White’s kingside pawn structure with check; retreating 2. Kh1 runs straight into 2...Qxh2#, forcing 2. gxf3.',
      '2...Qg5+! seizes the newly ripped-open g-file with check, herding White’s king into its sole legal square on h1 (3. Kh1).',
      '3...Bxf3# unleashes the b7 sniper bishop down the long diagonal—protected by the g5 queen for a clean checkmate.',
    ],
    solutionSummary:
      'Ignoring 1. Qa4??, Black plays the destructive sacrifice 1...Nf3+!! (2. Kh1 Qxh2#) 2. gxf3, opening the g-file and long diagonal for 2...Qg5+ 3. Kh1 Bxf3#.',
    visualCues: {
      arrows: [
        { from: 'd4', to: 'f3', color: 'rose', label: 'Nf3+!!' },
        { from: 'h5', to: 'g5', color: 'amber', label: 'Qg5+' },
        { from: 'b7', to: 'f3', color: 'emerald', label: 'Bxf3#' },
      ],
      highlights: [
        { square: 'f3', color: 'rose' },
        { square: 'g5', color: 'amber' },
        { square: 'h1', color: 'sky' },
        { square: 'b7', color: 'emerald' },
      ],
    },
  },
  {
    id: 'mst-03',
    title: 'Double Zwischenzug Coup',
    difficulty: 'master',
    rating: 2020,
    themes: ['zwischenzug', 'removing-defender'],
    fen: '3rr1k1/pp3ppp/1qp2n2/2b5/3B4/1RN4P/PPPQ1PP1/4R1K1 w - - 0 1',
    setupMove: 'd4c5',
    moves: ['d8d2', 'c5b6', 'e8e1', 'g1h2', 'a7b6'],
    introNarrative:
      'White just played 1. Bxc5??, capturing your bishop and attacking your queen on b6—expecting an automatic recapture 1...Qxc5?. Look deeper: stepping off d4 unmasked your d8 rook, and White’s queen on d2 is the lone guard of the e1 rook!',
    hints: [
      'Do not rescue your b6 queen or recapture on c5 automatically—look at what your d8 rook now sees down the d-file.',
      'Insert a shocking counter-capture 1...Rxd2!!, eliminating White’s queen and stripping the e1 rook of its sole defender.',
      'Even after 2. Bxb6, insert a SECOND zwischenzug—2...Rxe1+! with check—before calmly recapturing 3...axb6 a full rook ahead.',
    ],
    moveExplanations: [
      '1...Rxd2!! is the first zwischenzug: Black ignores the attack on b6 to eliminate White’s queen, which was the sole defender of the e1 rook. White captures the queen with 2. Bxb6.',
      '2...Rxe1+! is the second killer zwischenzug—instead of recapturing on b6 immediately, Black scoops up the undefended e1 rook with check, forcing 3. Kh2.',
      '3...axb6 completes the sequence: after the smoke clears, Black emerges a clean full rook ahead.',
    ],
    solutionSummary:
      'A masterclass in double zwischenzugs: 1...Rxd2!! removes the sole defender of e1, 2. Bxb6 allows the in-between capture with check 2...Rxe1+! 3. Kh2, and 3...axb6 nets a clean full rook.',
    visualCues: {
      arrows: [
        { from: 'd8', to: 'd2', color: 'emerald', label: 'Rxd2!!' },
        { from: 'e8', to: 'e1', color: 'rose', label: 'Rxe1+!' },
        { from: 'a7', to: 'b6', color: 'sky', label: 'axb6' },
      ],
      highlights: [
        { square: 'd2', color: 'emerald' },
        { square: 'e1', color: 'rose' },
        { square: 'b6', color: 'amber' },
      ],
    },
  },
  {
    id: 'mst-04',
    title: 'The Diagonal Skewer Decoy',
    difficulty: 'master',
    rating: 2060,
    themes: ['deflection', 'skewer', 'sacrifice'],
    fen: '3r1r2/pp4kp/1qp2np1/3p4/3P3P/2P5/PPQ3P1/R1B2RK1 b - - 0 1',
    setupMove: 'f8e8',
    moves: ['f1f6', 'g7f6', 'c1g5', 'f6g7', 'g5d8'],
    introNarrative:
      'Black just shifted 1...Rfe8?? to contest the e-file, leaving the f6 knight defended solely by the g7 king. Notice the alignment of f6 and Black’s undefended rook on d8—spring a tactical rook sacrifice that lures the king onto a fatal diagonal.',
    hints: [
      'Black’s f6 knight is now defended only by the g7 king, and f6 sits on the exact same dark-squared diagonal as Black’s d8 rook.',
      'Strike first with 1. Rxf6!!—if Black declines, you are already up a clean knight; if Black recaptures 1...Kxf6, the king lands right on the h4–d8 diagonal.',
      'After 1. Rxf6!! Kxf6, play 2. Bg5+! (protected by your h4 pawn!) to skewer the Black king and d8 rook, winning a clean full piece after 3. Bxd8.',
    ],
    moveExplanations: [
      '1. Rxf6!! sacrifices the exchange temporarily to eliminate the knight and decoy Black’s king onto the vulnerable f6 square (1...Kxf6).',
      '2. Bg5+! springs the diagonal skewer—the h4 pawn guards g5 so Black’s king must step aside (2...Kg7), exposing the undefended d8 rook.',
      '3. Bxd8 harvests the rook cleanly, leaving White a full bishop ahead with a dominant kingside initiative.',
    ],
    solutionSummary:
      'Exploiting the undefended d8 rook, 1. Rxf6!! Kxf6 decoys Black’s king onto the h4–d8 diagonal so 2. Bg5+! Kg7 3. Bxd8 recovers the rook and nets a clean full piece.',
    visualCues: {
      arrows: [
        { from: 'f1', to: 'f6', color: 'rose', label: 'Rxf6!!' },
        { from: 'c1', to: 'g5', color: 'emerald', label: 'Bg5+!' },
        { from: 'g5', to: 'd8', color: 'sky', label: 'Bxd8' },
      ],
      highlights: [
        { square: 'f6', color: 'rose' },
        { square: 'g5', color: 'emerald' },
        { square: 'd8', color: 'amber' },
        { square: 'h4', color: 'sky' },
      ],
    },
  },
  {
    id: 'mst-05',
    title: 'The Saavedra Underpromotion',
    difficulty: 'master',
    rating: 2100,
    themes: ['endgame'],
    fen: '8/2P5/8/8/8/3r4/2K5/k7 b - - 0 1',
    setupMove: 'd3d4',
    moves: ['c7c8r', 'd4a4', 'c2b3'],
    introNarrative:
      'Black just played 1...Rd4!, setting the most famous endgame trap in chess history. If you impulsively promote to a queen (1. c8=Q??), Black draws immediately with 1...Rc4+! 2. Qxc4 stalemate! Find the legendary master solution.',
    hints: [
      'Why does 1. c8=Q?? fail? Because 1...Rc4+! forces either stalemate after Qxc4 or loss of the queen.',
      'Promote to a piece that STILL threatens mate on a8, yet refuses the stalemate trick on c4.',
      'Underpromote with 1. c8=R!! threatening 2. Ra8#; after Black’s sole defense 1...Ra4, play 2. Kb3! to simultaneously attack the rook and threaten 3. Rc1#.',
    ],
    moveExplanations: [
      '1. c8=R!! is the iconic Saavedra underpromotion: it threatens 2. Ra8# while refuting 1...Rc4+? because 2. Rxc4 leaves Black’s king with a legal move (no stalemate!). Black must play 1...Ra4 to cover a8.',
      '2. Kb3!! delivers the quiet knockout blow—attacking the a4 rook while threatening 3. Rc1# mate. Black cannot parry both threats and loses the rook immediately.',
    ],
    solutionSummary:
      'The immortal Saavedra study (1895): underpromoting with 1. c8=R!! sidesteps 1...Rc4+ stalemate, forces 1...Ra4, and sets up the decisive double threat 2. Kb3!! (winning the rook or mating on c1).',
    visualCues: {
      arrows: [
        { from: 'c7', to: 'c8', color: 'emerald', label: 'c8=R!!' },
        { from: 'c2', to: 'b3', color: 'sky', label: 'Kb3!!' },
        { from: 'c8', to: 'c1', color: 'rose' },
      ],
      highlights: [
        { square: 'c8', color: 'emerald' },
        { square: 'a4', color: 'amber' },
        { square: 'b3', color: 'sky' },
        { square: 'a1', color: 'rose' },
      ],
    },
  },
  {
    id: 'mst-06',
    title: 'The Horwitz Rook Skewer',
    difficulty: 'master',
    rating: 2140,
    themes: ['endgame', 'skewer', 'deflection'],
    fen: 'R7/P7/4kpp1/7p/8/5P1P/r5PK/8 b - - 0 1',
    setupMove: 'e6f7',
    moves: ['a8h8', 'a2a7', 'h8h7', 'f7e6', 'h7a7'],
    introNarrative:
      'Your rook looks entombed in front of your a7 passed pawn, and Black just stepped 1...Kf7?? onto the 7th rank to guard the kingside. There is exactly ONE winning move on the board—find the 8th-rank decoy that unleashes a decisive skewer.',
    hints: [
      'Moving your rook along the 8th rank threatens 2. a8=Q, forcing Black to capture on a7—unless Black’s king can capture your rook directly.',
      'Squares b8–d8 fail because Black takes on a7 and stops any skewer, while e8–g8 lose the rook to the Black king. Which square on the 8th rank is safe AND stands behind the Black king?',
      'Play 1. Rh8!!—if Black takes the pawn (1...Rxa7), 2. Rh7+! skewers the Black king and rook along the 7th rank.',
    ],
    moveExplanations: [
      '1. Rh8!! is the only winning square on the 8th rank: it stays out of the Black king’s reach, supports 2. a8=Q, and prepares a deadly 7th-rank skewer. Black must stop promotion with 1...Rxa7.',
      '2. Rh7+! springs the tactical skewer along the 7th rank, checking Black’s king on f7 right through to the undefended rook on a7.',
      '3. Rxa7 collects the full rook cleanly, converting a seemingly trapped pawn into an effortless endgame victory.',
    ],
    solutionSummary:
      'A quintessential rook-endgame motif: 1. Rh8!! frees the promotion square from behind the enemy king, forcing 1...Rxa7 into the lethal 7th-rank skewer 2. Rh7+ Ke6 3. Rxa7.',
    visualCues: {
      arrows: [
        { from: 'a8', to: 'h8', color: 'emerald', label: 'Rh8!!' },
        { from: 'h8', to: 'h7', color: 'sky', label: 'Rh7+' },
        { from: 'h7', to: 'a7', color: 'rose', label: 'Rxa7' },
      ],
      highlights: [
        { square: 'h8', color: 'emerald' },
        { square: 'h7', color: 'sky' },
        { square: 'f7', color: 'amber' },
        { square: 'a7', color: 'rose' },
      ],
    },
  },
  {
    id: 'mst-07',
    title: 'Réti–Tartakower Immortal',
    difficulty: 'master',
    rating: 2180,
    themes: ['sacrifice', 'discovered-attack', 'mate-pattern'],
    fen: 'rnb1kb1r/pp3ppp/2p2n2/4q3/4N3/3Q4/PPPB1PPP/2KR1BNR b kq - 1 8',
    setupMove: 'f6e4',
    moves: ['d3d8', 'e8d8', 'd2g5', 'd8e8', 'd1d8'],
    introNarrative:
      'Vienna, 1910: Savielly Tartakower just captured your knight with 8...Nxe4??, overlooking a thunderbolt along the open d-file. Unleash Richard Réti’s immortal queen sacrifice and double-check checkmate.',
    hints: [
      'Black’s king is stranded on e8, and your d1 rook and d2 bishop are lined up directly against the d-file.',
      'Lure the Black king onto the d-file with a shocking queen sacrifice: 1. Qd8+!!',
      'After 1...Kxd8, unleash the double check 2. Bg5+!!—whether Black retreats to e8 or c7, checkmate follows on d8.',
    ],
    moveExplanations: [
      '1. Qd8+!! sacrifices the queen to drag Black’s king onto the lethal d-file; 1...Kxd8 is Black’s sole legal reply.',
      '2. Bg5+!! delivers a devastating double check from both the bishop and the d1 rook. Neither piece can be captured or blocked, forcing the king to e8 (or c7, which meets 3. Bd8#).',
      '3. Rd8# is checkmate! The g5 bishop protects the rook on d8 and cuts off e7 while Black’s own pieces block every remaining flight square.',
    ],
    solutionSummary:
      'One of chess’s timeless masterpieces (Réti–Tartakower, 1910): 1. Qd8+! Kxd8 decoys the king onto the d-file, 2. Bg5+! unleashes an unstoppable double check, and 3. Rd8# (or 2...Kc7 3. Bd8#) finishes in style.',
    visualCues: {
      arrows: [
        { from: 'd3', to: 'd8', color: 'rose', label: 'Qd8+!!' },
        { from: 'd2', to: 'g5', color: 'emerald', label: 'Bg5+!' },
        { from: 'd1', to: 'd8', color: 'amber', label: 'Rd8#' },
      ],
      highlights: [
        { square: 'd8', color: 'rose' },
        { square: 'g5', color: 'emerald' },
        { square: 'e8', color: 'amber' },
        { square: 'd1', color: 'sky' },
      ],
    },
  },
  {
    id: 'mst-08',
    title: 'The Overloaded Queen',
    difficulty: 'master',
    rating: 2210,
    themes: ['deflection', 'removing-defender', 'sacrifice', 'mate-pattern'],
    fen: '3r2k1/pb1r1ppp/1pq5/8/8/2P2N2/PP2Q1PP/2RR3K w - - 0 1',
    setupMove: 'f3e5',
    moves: ['d7d1', 'c1d1', 'd8d1', 'e2d1', 'c6g2'],
    introNarrative:
      'White’s knight just jumped to e5 (1. Ne5??), forking your queen and d7 rook—but stepping off f3 unleashed your lethal b7–g2 battery! White’s queen on e2 is now overloaded guarding both d1 and g2. Tear away White’s back-rank defenders to force mate.',
    hints: [
      'Ignore the knight fork completely! Notice that your c6 queen and b7 bishop aim straight at g2, guarded solely by White’s queen on e2.',
      'Crash through on the d-file with your doubled rooks—every capture comes with check against White’s king on h1.',
      'Play 1...Rxd1+! 2. Rxd1 Rxd1+! 3. Qxd1, deflecting White’s queen off the 2nd rank so 3...Qxg2# delivers mate.',
    ],
    moveExplanations: [
      '1...Rxd1+! eliminates White’s first back-rank defender with check (2. Qxd1 allows 2...Qxg2# immediately, and 2. Qf1 is pinned allowing 2...Qxg2#), forcing 2. Rxd1.',
      '2...Rxd1+! sacrifices the second rook to forcibly deflect White’s overloaded queen away from the 2nd rank (3. Qxd1).',
      '3...Qxg2# delivers checkmate! With White’s queen lured to d1, the b7 bishop backs up the queen for a clean kill.',
    ],
    solutionSummary:
      'White’s greedy fork 1. Ne5?? unblocks the long diagonal: Black’s doubled rooks demolish the 1st-rank defense (1...Rxd1+! 2. Rxd1 Rxd1+! 3. Qxd1) to deflect the overloaded queen and mate with 3...Qxg2#.',
    visualCues: {
      arrows: [
        { from: 'd7', to: 'd1', color: 'rose', label: 'Rxd1+!' },
        { from: 'd8', to: 'd1', color: 'amber', label: 'Rxd1+!' },
        { from: 'c6', to: 'g2', color: 'emerald', label: 'Qxg2#' },
      ],
      highlights: [
        { square: 'd1', color: 'rose' },
        { square: 'e2', color: 'amber' },
        { square: 'g2', color: 'emerald' },
        { square: 'b7', color: 'sky' },
      ],
    },
  },
  {
    id: 'mst-09',
    title: 'Windmill Queen Harvest',
    difficulty: 'master',
    rating: 2250,
    themes: ['discovered-attack', 'zwischenzug'],
    fen: '2r2rk1/p4pp1/1pnpbB1p/1q5N/8/2P3R1/PP1Q1PPP/5RK1 b - - 0 1',
    setupMove: 'b5h5',
    moves: ['g3g7', 'g8h8', 'g7g5', 'h8h7', 'g5h5'],
    introNarrative:
      'Black greedily snatched your knight on h5 (1...Qxh5??), assuming the g7 pawn was harmlessly protected by the king. Notice the alignment of your f6 bishop and g3 rook against Black’s king—trigger a surgical discovered-check windmill to win the Black queen outright.',
    hints: [
      'Your g3 rook and f6 bishop form a classic windmill mechanism pointing directly at Black’s cornered king.',
      'Start with 1. Rxg7+! to drive Black’s king into the corner on h8 (f8 is blocked by Black’s own rook).',
      'Once Black’s king is on h8, pull the rook back to a square on the g-file that unleashes a discovered check from the f6 bishop AND attacks Black’s queen on h5.',
    ],
    moveExplanations: [
      '1. Rxg7+! rips open the g-file and forces 1...Kh8—the only legal move, since Black’s f8 rook blocks f8 and the f6 bishop covers g7.',
      '2. Rg5+!! is the razor-sharp discovered check: the f6 bishop checks the h8 king while the rook simultaneously attacks Black’s exposed queen on h5. Black cannot capture the rook and must flee with 2...Kh7.',
      '3. Rxh5 harvests the Black queen completely free of charge, leaving White up a queen for a minor piece with a crushing kingside attack.',
    ],
    solutionSummary:
      'Classic windmill geometry: 1. Rxg7+! Kh8 sets up the discovered-check battery, 2. Rg5+!! simultaneously checks with the f6 bishop and attacks the h5 queen, and 3. Rxh5 wins the queen cleanly.',
    visualCues: {
      arrows: [
        { from: 'g3', to: 'g7', color: 'emerald', label: 'Rxg7+!' },
        { from: 'g7', to: 'g5', color: 'sky', label: 'Rg5+!!' },
        { from: 'g5', to: 'h5', color: 'rose', label: 'Rxh5' },
      ],
      highlights: [
        { square: 'g7', color: 'emerald' },
        { square: 'g5', color: 'sky' },
        { square: 'f6', color: 'amber' },
        { square: 'h5', color: 'rose' },
      ],
    },
  },
  {
    id: 'mst-10',
    title: "Damiano's Clearance Sacrifice",
    difficulty: 'master',
    rating: 2290,
    themes: ['sacrifice', 'deflection', 'mate-pattern'],
    fen: 'r2q1rk1/pb3pp1/2p2nP1/7R/4P3/8/PPPN2PP/3QR1K1 b - - 0 1',
    setupMove: 'f6e4',
    moves: ['h5h8', 'g8h8', 'd1h5', 'h8g8', 'h5h7'],
    introNarrative:
      'Black’s f6 knight just abandoned the kingside to snatch your central pawn (1...Nxe4??). Your pawn wedge on g6 already locks down h7 and f7—the only obstacle standing in your queen’s way is your own rook on h5! Clear the square with a thunderous sacrifice.',
    hints: [
      'Your g6 pawn is a dagger aimed at h7; if your queen could reach h5 with check, mate on h7 would be unstoppable.',
      'Your own h5 rook is blocking the d1–h5 diagonal—sacrifice it with check to vacate h5 AND drag the king onto the h-file.',
      'Play 1. Rh8+!! Kxh8 2. Qh5+ Kg8 3. Qh7# for Damiano’s classic mating finish.',
    ],
    moveExplanations: [
      '1. Rh8+!! is a brilliant clearance and decoy sacrifice: it vacates h5 for the queen while dragging Black’s king to h8 via the forced recapture 1...Kxh8.',
      '2. Qh5+! sweeps onto the newly vacated square with check, herding the helpless king straight back to g8 (2...Kg8).',
      '3. Qh7# delivers Damiano’s Mate—supported by the immovable g6 pawn while Black’s own f8 rook and f7/g7 pawns trap the king completely.',
    ],
    solutionSummary:
      'The master-level clearance sacrifice 1. Rh8+!! Kxh8 opens h5 with tempo, letting 2. Qh5+ Kg8 3. Qh7# seal Damiano’s unstoppable checkmate.',
    visualCues: {
      arrows: [
        { from: 'h5', to: 'h8', color: 'rose', label: 'Rh8+!!' },
        { from: 'd1', to: 'h5', color: 'emerald', label: 'Qh5+' },
        { from: 'h5', to: 'h7', color: 'amber', label: 'Qh7#' },
      ],
      highlights: [
        { square: 'h8', color: 'rose' },
        { square: 'h5', color: 'emerald' },
        { square: 'g6', color: 'sky' },
        { square: 'h7', color: 'amber' },
      ],
    },
  },
];
