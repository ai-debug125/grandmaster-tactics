import type { Puzzle } from '../lib/types';

export const ADVANCED_PUZZLES: Puzzle[] = [
  {
    id: 'adv-01',
    title: 'The Double-Pinned Shield',
    difficulty: 'advanced',
    rating: 1560,
    themes: ['pin', 'removing-defender'],
    fen: 'r3k2r/p2qnppp/1pnp4/1B6/8/2N5/PPP1QPPP/3RR1K1 b - - 0 1',
    setupMove: 'a7a6',
    moves: ['b5c6', 'e8f8', 'c6d7'],
    introNarrative:
      'Black just played 1...a6, trying to drive your bishop off the a4–e8 diagonal. Look closely at Black’s uncastled king on e8: the knight on e7 is frozen in an absolute pin along the e-file, leaving the queen on d7 dangerously overloaded.',
    hints: [
      'Check which Black pieces are truly free to recapture on c6—one apparent defender is pinned to the king.',
      'If Black’s queen recaptures on c6, she abandons the pinned knight on e7 and allows immediate checkmate.',
      'Capture the knight on c6 with your bishop (Bxc6). Black cannot play Nxc6 (illegal) or Qxc6 (Qxe7#), so the queen falls.',
    ],
    moveExplanations: [
      '1. Bxc6! destroys the knight and pins Black’s queen to the king on e8. Because Ne7 is already pinned along the e-file, 1...Nxc6 is illegal, and 1...Qxc6 runs straight into 2. Qxe7#.',
      '2. Bxd7 collects the Black queen cleanly after 1...Kf8 steps out of the pin to avoid checkmate, leaving White up a decisive queen and knight.',
    ],
    solutionSummary:
      'By combining a vertical pin on the e-file with a diagonal pin on the a4–e8 axis, 1. Bxc6! removes the c6 knight while making both recaptures impossible, forcing Black to surrender the queen.',
    visualCues: {
      arrows: [
        { from: 'b5', to: 'c6', color: 'emerald', label: 'Bxc6!' },
        { from: 'c6', to: 'e8', color: 'amber' },
        { from: 'e2', to: 'e7', color: 'rose', label: 'Pin' },
      ],
      highlights: [
        { square: 'c6', color: 'emerald' },
        { square: 'e7', color: 'rose' },
        { square: 'd7', color: 'amber' },
        { square: 'e8', color: 'rose' },
      ],
    },
  },
  {
    id: 'adv-02',
    title: "Philidor's Legacy",
    difficulty: 'advanced',
    rating: 1600,
    themes: ['smothered-mate', 'sacrifice', 'discovered-attack', 'mate-pattern'],
    fen: 'r2q1rk1/pp1b1Npp/2pp4/8/8/1QP5/PP3PPP/3RR1K1 b - - 0 1',
    setupMove: 'd8c7',
    moves: ['f7h6', 'g8h8', 'b3g8', 'f8g8', 'h6f7'],
    introNarrative:
      'Black stepped aside with 1...Qc7, overlooking the lethal battery formed by your queen on b3 and knight on f7 aimed straight at g8. Unleash the classic smothered mate sequence!',
    hints: [
      'Moving your knight from f7 unleashes a discovered check from the queen on b3—can you make it a double check?',
      'After 1. Nh6+ Kh8, Black’s king is boxed in the corner. How can you force Black’s own rook to seal the g8 escape square?',
      'Sacrifice the queen with 2. Qg8+! Black must recapture 2...Rxg8, allowing 3. Nf7# smothered checkmate.',
    ],
    moveExplanations: [
      '1. Nh6+! delivers a double check from both the knight and the queen on b3. Black cannot capture either attacker and is forced into the corner with 1...Kh8.',
      '2. Qg8+!! is the famous queen sacrifice: Kxg8 is illegal because the knight on h6 defends g8, so Black must seal the king’s coffin with 2...Rxg8.',
      '3. Nf7# delivers a textbook smothered checkmate! Surrounded by its own rook and pawns, Black’s king has zero flight squares.',
    ],
    solutionSummary:
      'Double check (1. Nh6+), a forcing queen sacrifice (2. Qg8+!! Rxg8), and the final knight hop (3. Nf7#) complete Philidor’s Legacy—the most iconic smothered mate pattern in chess.',
    visualCues: {
      arrows: [
        { from: 'f7', to: 'h6', color: 'emerald', label: 'Nh6++' },
        { from: 'b3', to: 'g8', color: 'rose', label: 'Qg8+!' },
        { from: 'h6', to: 'f7', color: 'sky', label: 'Nf7#' },
      ],
      highlights: [
        { square: 'g8', color: 'rose' },
        { square: 'h8', color: 'amber' },
        { square: 'f7', color: 'emerald' },
      ],
    },
  },
  {
    id: 'adv-03',
    title: 'The In-Between Thunderbolt',
    difficulty: 'advanced',
    rating: 1640,
    themes: ['zwischenzug', 'deflection'],
    fen: '4r1k1/rp3ppp/b1qp4/8/8/3Q1N2/1PP2PPP/4RRK1 b - - 0 1',
    setupMove: 'a6c4',
    moves: ['e1e8', 'c6e8', 'd3c4'],
    introNarrative:
      'Black just thrust 1...Bc4, attacking your queen on d3 and x-raying your rook on f1 while counting on the queen on c6 to guard c4. Do not retreat passively—find the forcing zwischenzug that punishes Black’s overloaded queen.',
    hints: [
      'Ask what else Black’s queen on c6 is responsible for defending besides the bishop on c4.',
      'Before dealing with the attack on your queen, insert a forcing check on the open e-file.',
      'Play 1. Rxe8+! Black’s only legal move is 1...Qxe8, deflecting the queen off the c-file so 2. Qxc4 wins a full bishop.',
    ],
    moveExplanations: [
      '1. Rxe8+! is a crushing zwischenzug (in-between move). Instead of fleeing the bishop’s attack, White forces Black’s queen off the c-file with check.',
      '2. Qxc4 now harvests the undefended bishop cleanly! Once Black’s queen was dragged to e8, she lost sight of c4, leaving White a full piece ahead.',
    ],
    solutionSummary:
      'Whenever an opponent’s tactical thrust relies on one defender doing two jobs, check for an in-between forcing move. 1. Rxe8+! deflects the queen from c6 so 2. Qxc4 wins the bishop outright.',
    visualCues: {
      arrows: [
        { from: 'e1', to: 'e8', color: 'emerald', label: 'Rxe8+!' },
        { from: 'c6', to: 'e8', color: 'amber' },
        { from: 'd3', to: 'c4', color: 'sky', label: 'Qxc4' },
      ],
      highlights: [
        { square: 'e8', color: 'rose' },
        { square: 'c6', color: 'amber' },
        { square: 'c4', color: 'emerald' },
      ],
    },
  },
  {
    id: 'adv-04',
    title: 'The Unmasked Long Diagonal',
    difficulty: 'advanced',
    rating: 1680,
    themes: ['discovered-attack', 'fork'],
    fen: '4rrk1/pbpq1ppp/1p6/3n4/8/2PQ2P1/PP1BBP1P/3R1R1K w - - 0 1',
    setupMove: 'd3c4',
    moves: ['d5e3', 'f2f3', 'e3c4'],
    introNarrative:
      'White just moved 1. Qc4 to pressure your centralized knight, completely forgetting that the white king sits on h1 directly across from your fianchettoed bishop on b7. Spring the discovered check to win the white queen!',
    hints: [
      'Any move by your knight on d5 unleashes a discovered check from the bishop on b7 against White’s king on h1.',
      'Look for the knight landing square that simultaneously attacks the white queen on c4—even if a white pawn appears to guard that square.',
      'Play 1...Ne3+! White cannot capture with fxe3 because the king is in check from Bb7, so after 2. f3 (or 2. Kg1), 2...Nxc4 wins the queen.',
    ],
    moveExplanations: [
      '1...Ne3+! unleashes a devastating discovered check from the b7 bishop while attacking White’s queen on c4 and both rooks. Playing 2. fxe3 is illegal because it leaves White’s king in check.',
      '2...Nxc4 captures White’s queen cleanly after 2. f3 blocks the diagonal, leaving Black up a queen for a knight in a completely winning position.',
    ],
    solutionSummary:
      'A discovered check turns a seemingly guarded square into a lethal fork outpost: 1...Ne3+! ignores the f2 pawn because White must answer the bishop’s check first, winning the queen on c4.',
    visualCues: {
      arrows: [
        { from: 'd5', to: 'e3', color: 'emerald', label: 'Ne3+!' },
        { from: 'b7', to: 'h1', color: 'rose', label: 'Check' },
        { from: 'e3', to: 'c4', color: 'amber' },
      ],
      highlights: [
        { square: 'e3', color: 'emerald' },
        { square: 'c4', color: 'amber' },
        { square: 'h1', color: 'rose' },
      ],
    },
  },
  {
    id: 'adv-05',
    title: "Anastasia's Corridor",
    difficulty: 'advanced',
    rating: 1720,
    themes: ['sacrifice', 'mate-pattern'],
    fen: '3r1rk1/pbq2ppp/2p5/3p1N1Q/8/4R3/PPP2PPP/6K1 b - - 0 1',
    setupMove: 'c7b6',
    moves: ['f5e7', 'g8h8', 'h5h7', 'h8h7', 'e3h3'],
    introNarrative:
      'Black played 1...Qb6 to go pawn hunting on the queenside, ignoring the storm gathering around g8. Although you are down significant material, your knight, queen, and rook form a forced mating net—just be careful with your move order!',
    hints: [
      'Do not play 1. Qxh7+ immediately—after 1...Kxh7 2. Rh3+, Black’s king would slip out to g6.',
      'First jump your knight to a square that checks the king into the corner AND takes away both g8 and g6 forever.',
      'Play 1. Ne7+! Kh8, then sacrifice the queen with 2. Qxh7+! Kxh7 to open the h-file for 3. Rh3#.',
    ],
    moveExplanations: [
      '1. Ne7+! is the essential first step, forcing Black’s king to h8 while clamping down on both g8 and g6—the exact escape squares needed for Anastasia’s Mate.',
      '2. Qxh7+!! clears the h-file by force. Black’s king must capture on h7, stepping directly into the rook’s firing lane.',
      '3. Rh3# seals Anastasia’s Mate! With the e7 knight guarding g8 and g6 and Black’s own g7 pawn blocking the g-file, the king is trapped on the edge of the board.',
    ],
    solutionSummary:
      'Precise move order is everything in Anastasia’s Mate: 1. Ne7+! locks down g6 and g8 first, setting up the forcing queen sacrifice 2. Qxh7+!! Kxh7 and the rook delivery 3. Rh3#.',
    visualCues: {
      arrows: [
        { from: 'f5', to: 'e7', color: 'emerald', label: 'Ne7+' },
        { from: 'h5', to: 'h7', color: 'rose', label: 'Qxh7+!' },
        { from: 'e3', to: 'h3', color: 'sky', label: 'Rh3#' },
      ],
      highlights: [
        { square: 'e7', color: 'emerald' },
        { square: 'h7', color: 'rose' },
        { square: 'g6', color: 'amber' },
        { square: 'g8', color: 'amber' },
      ],
    },
  },
  {
    id: 'adv-06',
    title: 'The Opera House Sacrifice',
    difficulty: 'advanced',
    rating: 1760,
    themes: ['deflection', 'sacrifice', 'mate-pattern'],
    fen: '4kb1r/p2n1ppp/1q6/4p1B1/4P3/1Q6/PPP2PPP/2KR4 b k - 0 1',
    setupMove: 'b6e6',
    moves: ['b3b8', 'd7b8', 'd1d8'],
    introNarrative:
      'Black just offered a queen trade with 1...Qe6 to untangle the cramped kingside. Immortalized by Paul Morphy at the Paris Opera in 1858, this position conceals a breathtaking queen sacrifice that deflects the sole defender of the d8 square.',
    hints: [
      'Notice how Black’s king on e8 is boxed in by its own bishop on f8 and queen on e6, while your bishop on g5 already guards d8.',
      'Black’s knight on d7 is the only piece blocking your rook from delivering checkmate on d8—how can you force it away?',
      'Sacrifice your queen with 1. Qb8+! Black has only one legal move (1...Nxb8), allowing 2. Rd8#.',
    ],
    moveExplanations: [
      '1. Qb8+!! is Morphy’s immortal deflection sacrifice. Because Black’s king has no escape squares, the knight on d7 is legally forced to abandon the d-file with 1...Nxb8.',
      '2. Rd8# completes the Opera Mate! Supported by the bishop on g5, the rook delivers checkmate to the suffocated king on e8.',
    ],
    solutionSummary:
      'When an opponent’s king is stranded in the center, a single blocker can be deflected by force: 1. Qb8+!! Nxb8 clears the d-file for the classic bishop-and-rook Opera Mate 2. Rd8#.',
    visualCues: {
      arrows: [
        { from: 'b3', to: 'b8', color: 'rose', label: 'Qb8+!' },
        { from: 'd1', to: 'd8', color: 'emerald', label: 'Rd8#' },
        { from: 'g5', to: 'd8', color: 'sky' },
      ],
      highlights: [
        { square: 'b8', color: 'rose' },
        { square: 'd7', color: 'amber' },
        { square: 'd8', color: 'emerald' },
        { square: 'e8', color: 'rose' },
      ],
    },
  },
  {
    id: 'adv-07',
    title: 'Dragging the Sole Defender',
    difficulty: 'advanced',
    rating: 1800,
    themes: ['removing-defender', 'deflection'],
    fen: '3qrbk1/p4pp1/np5p/8/3B4/1P3N2/P4PPP/3QR1K1 w - - 0 1',
    setupMove: 'd1c2',
    moves: ['e8e1', 'f3e1', 'd8d4'],
    introNarrative:
      'White just stepped off the d-file with 1. Qc2, leaving the centralized bishop on d4 and the rook on e1 both guarded solely by the knight on f3. Punish this subtle overload to win a full piece cleanly.',
    hints: [
      'Notice which single White piece is defending both the rook on e1 and the bishop on d4.',
      'Your queen already targets d4, but capturing immediately fails to Nxd4. Can you yank the f3 knight away with check first?',
      'Play 1...Rxe1+! White’s only legal reply is 2. Nxe1, abandoning d4 so 2...Qxd4 wins the bishop outright.',
    ],
    moveExplanations: [
      '1...Rxe1+! forces White’s knight off its f3 post. Because Qc2 no longer protects e1 and White’s king is boxed behind its pawns, 2. Nxe1 is White’s only legal move.',
      '2...Qxd4 captures the now-undefended bishop cleanly! With the knight dragged back to e1, White has zero counterplay and drops a full piece.',
    ],
    solutionSummary:
      'When a single defender supports two targets on different sectors of the board, attack the back-rank target with check: 1...Rxe1+! forces 2. Nxe1, leaving d4 unprotected for 2...Qxd4.',
    visualCues: {
      arrows: [
        { from: 'e8', to: 'e1', color: 'emerald', label: 'Rxe1+!' },
        { from: 'f3', to: 'e1', color: 'amber' },
        { from: 'd8', to: 'd4', color: 'sky', label: 'Qxd4' },
      ],
      highlights: [
        { square: 'f3', color: 'amber' },
        { square: 'e1', color: 'rose' },
        { square: 'd4', color: 'emerald' },
      ],
    },
  },
  {
    id: 'adv-08',
    title: 'Clearing the Promotion Square',
    difficulty: 'advanced',
    rating: 1840,
    themes: ['endgame', 'deflection', 'pin'],
    fen: '4r1k1/ppP2ppp/2p5/5b2/8/B5P1/PP3PKP/4R3 b - - 0 1',
    setupMove: 'f5d7',
    moves: ['e1e8', 'd7e8', 'c7c8q', 'h7h6', 'c8e8'],
    introNarrative:
      'Black rushed back with 1...Bd7, trying to cover the c8 promotion square while keeping the rook on e8 defended. Find the surgical endgame combination that rips the bishop off its post, promotes with a deadly pin, and wins a full piece.',
    hints: [
      'Black’s bishop on d7 is doing two jobs: guarding the c8 queening square and defending the rook on e8.',
      'Force the bishop away from controlling c8 by trading rooks on e8 with check—notice Black’s king has no luft.',
      'Play 1. Rxe8+! Bxe8, then promote with 2. c8=Q! pinning the bishop to the back-rank king and winning it after 2...h6 3. Qxe8+.',
    ],
    moveExplanations: [
      '1. Rxe8+! deflects Black’s bishop away from the c8–h3 diagonal. Because Black’s king is boxed behind its pawns, 1...Bxe8 is the only legal move.',
      '2. c8=Q! promotes on the newly vacated square and pins the bishop on e8 directly to Black’s king, threatening Qxe8# (since White’s bishop on a3 cuts off f8!).',
      '3. Qxe8+ scoops up the pinned bishop after Black creates luft with 2...h6, leaving White ahead a full queen in a completely won endgame.',
    ],
    solutionSummary:
      'Endgame precision turns a blockade into instant defeat: 1. Rxe8+! Bxe8 deflects the blockading bishop, 2. c8=Q! promotes with a lethal back-rank pin (aided by Ba3 covering f8), and 3. Qxe8+ wins the bishop too.',
    visualCues: {
      arrows: [
        { from: 'e1', to: 'e8', color: 'emerald', label: 'Rxe8+!' },
        { from: 'c7', to: 'c8', color: 'sky', label: 'c8=Q' },
        { from: 'a3', to: 'f8', color: 'amber' },
      ],
      highlights: [
        { square: 'd7', color: 'amber' },
        { square: 'e8', color: 'rose' },
        { square: 'c8', color: 'emerald' },
      ],
    },
  },
  {
    id: 'adv-09',
    title: "Boden's Criss-Cross",
    difficulty: 'advanced',
    rating: 1870,
    themes: ['sacrifice', 'mate-pattern'],
    fen: '3r1rk1/pp2bppp/2p2q2/3p1b2/5Q2/2N1PNP1/PP4PP/2KR3R w - - 0 1',
    setupMove: 'f3d2',
    moves: ['f6c3', 'b2c3', 'e7a3'],
    introNarrative:
      'White just retreated 1. Nd2 to reinforce the queenside, unintentionally plugging the king’s last escape square on d2. Your light-squared bishop on f5 already slices across b1 and c2—crack open the a3–c1 diagonal for a classic Boden’s Mate!',
    hints: [
      'Look at White’s king on c1: d1 and d2 are blocked by White’s own pieces, and your bishop on f5 already controls b1 and c2.',
      'Only the white b2 pawn blocks your dark-squared bishop on e7 from delivering checkmate on a3.',
      'Sacrifice your queen with 1...Qxc3+! White’s only legal move is 2. bxc3, clearing the diagonal for 2...Ba3#.',
    ],
    moveExplanations: [
      '1...Qxc3+!! is the signature Boden’s Mate queen sacrifice. White’s king has no flight squares and nothing can block on c2, so 2. bxc3 is forced.',
      '2...Ba3# delivers Boden’s Mate! Your two bishops criss-cross like scissor blades across the a3–c1 and f5–b1 diagonals, leaving the white king helpless.',
    ],
    solutionSummary:
      'Whenever an opponent castles queenside and clogs the d-file, watch for the criss-cross bishop pattern: 1...Qxc3+!! bxc3 clears the b2 pawn so 2...Ba3# finishes Boden’s Mate.',
    visualCues: {
      arrows: [
        { from: 'f6', to: 'c3', color: 'rose', label: 'Qxc3+!' },
        { from: 'e7', to: 'a3', color: 'emerald', label: 'Ba3#' },
        { from: 'f5', to: 'b1', color: 'sky' },
      ],
      highlights: [
        { square: 'c3', color: 'rose' },
        { square: 'a3', color: 'emerald' },
        { square: 'c1', color: 'amber' },
      ],
    },
  },
  {
    id: 'adv-10',
    title: 'The Diagonal Vice',
    difficulty: 'advanced',
    rating: 1900,
    themes: ['sacrifice', 'deflection', 'mate-pattern'],
    fen: '3r1rk1/ppq2p1p/2pb4/3p4/2P2N2/3Q2P1/PB1P4/1K2R3 b - - 0 1',
    setupMove: 'd6b4',
    moves: ['d3h7', 'g8h7', 'e1h1', 'h7g8', 'h1h8'],
    introNarrative:
      'Black just played 1...Bb4 to attack your rook on e1, leaving the kingside exposed without a g-pawn. Your bishop on b2 controls the entire long diagonal to h8 and your knight on f4 guards g6—calculate the forcing queen sacrifice that drags Black’s king to its doom!',
    hints: [
      'Notice that your bishop on b2 already controls both g7 and h8, while your knight on f4 seals off the g6 escape square.',
      'If you can swing your rook onto the open h-file with check, Black’s king will be driven straight back into the h8 corner.',
      'Sacrifice your queen with 1. Qxh7+! Kxh7, swing over with 2. Rh1+ Kg8, and finish with 3. Rh8#.',
    ],
    moveExplanations: [
      '1. Qxh7+!! tears open the h-file and decoys Black’s king onto h7. Because Bb2 covers h8 and Rf8 occupies f8, 1...Kxh7 is Black’s only legal move.',
      '2. Rh1+! seizes the open h-file with check. Since White’s knight on f4 covers g6 and Bb2 covers f6, Black is forced straight back with 2...Kg8.',
      '3. Rh8# is checkmate! Backed by the monster bishop on b2 (which simultaneously guards h8 and seals g7), the rook finishes the mating net.',
    ],
    solutionSummary:
      'When a fianchettoed bishop commands the long diagonal to h8 and the g6 escape square is covered, 1. Qxh7+!! Kxh7 opens the h-file for the unstoppable rook swing 2. Rh1+ Kg8 3. Rh8#.',
    visualCues: {
      arrows: [
        { from: 'd3', to: 'h7', color: 'rose', label: 'Qxh7+!' },
        { from: 'e1', to: 'h1', color: 'emerald', label: 'Rh1+' },
        { from: 'h1', to: 'h8', color: 'emerald', label: 'Rh8#' },
        { from: 'b2', to: 'h8', color: 'sky' },
      ],
      highlights: [
        { square: 'h7', color: 'rose' },
        { square: 'h8', color: 'emerald' },
        { square: 'g6', color: 'amber' },
        { square: 'b2', color: 'sky' },
      ],
    },
  },
];
