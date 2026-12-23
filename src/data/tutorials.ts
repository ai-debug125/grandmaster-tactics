import type { TutorialLesson } from '../lib/types';

export const TUTORIALS: TutorialLesson[] = [
  // =========================================================================
  // 1. FORK (Beginner)
  // =========================================================================
  {
    id: 'tutorial-fork',
    theme: 'fork',
    title: 'Royal & Knight Forks',
    subtitle: 'Attack two high-value targets at once so your opponent can only rescue one.',
    difficulty: 'beginner',
    estimatedMinutes: 5,
    overview:
      'A fork is a single move that attacks two or more enemy pieces simultaneously. Knights are the most dangerous forking pieces because their L-shaped jump cannot be blocked, and a queen can never strike back at a knight attacking her. When one of the targets is the enemy king—a royal fork—your opponent is legally forced to address the check while you harvest the second piece.',
    howToSpot: [
      'Check whether the enemy king and queen (or two loose pieces) stand on squares of the same color—a knight always attacks squares of the opposite color from where it lands.',
      'Scan all forcing knight checks first; even a square that looks far away can bridge two targets two ranks or files apart.',
      'Watch for undefended pieces ("loose pieces drop off") lined up with the enemy king or rook.',
      'Look for triple "family forks" on c7, f7, c2, or f2 when the enemy king has not castled safely.',
    ],
    commonPitfalls: [
      'Jumping into a fork square without checking whether an enemy pawn or minor piece defends that landing square.',
      'Missing a desperado counter-check or capture that lets the opponent save the second piece with tempo.',
      'Forgetting that pawns, queens, and kings can deliver devastating forks too—not just knights.',
    ],
    steps: [
      {
        title: '1. Spotting the Royal Fork Geometry',
        fen: '1r4k1/pp1q3p/2p3p1/8/4N3/8/PP1Q1PPP/4R1K1 w - - 0 1',
        explanation:
          'Notice Black’s king on g8 and queen on d7. Neither the g6 pawn nor any Black piece covers f6. By leaping to f6 with check, White’s knight attacks both the king and the queen at the same time—and because a queen cannot attack a knight’s jump away, Black has no way to capture the knight.',
        visualCues: {
          arrows: [
            { from: 'e4', to: 'f6', color: 'emerald', label: 'Nf6+' },
            { from: 'f6', to: 'g8', color: 'rose' },
            { from: 'f6', to: 'd7', color: 'rose' },
          ],
          highlights: [
            { square: 'f6', color: 'emerald' },
            { square: 'g8', color: 'rose' },
            { square: 'd7', color: 'amber' },
          ],
        },
      },
      {
        title: '2. Collecting the Material After Check',
        fen: '1r5k/pp1q3p/2p2Np1/8/8/8/PP1Q1PPP/4R1K1 w - - 1 2',
        explanation:
          'After 1. Nf6+ Kh8, Black was legally forced to move the king out of check, leaving the queen behind. White simply plays 2. Nxd7, winning the enemy queen cleanly while keeping a completely safe position.',
        visualCues: {
          arrows: [{ from: 'f6', to: 'd7', color: 'emerald', label: 'Nxd7' }],
          highlights: [
            { square: 'f6', color: 'sky' },
            { square: 'd7', color: 'rose' },
            { square: 'h8', color: 'amber' },
          ],
        },
      },
      {
        title: '3. The Family Fork (King, Queen & Rook)',
        fen: 'r3k3/pp3ppp/4q3/1N6/8/8/PPP2PPP/4R1K1 w - - 0 1',
        explanation:
          'When the enemy king stays in the center, c7 becomes a classic fork target. Here 1. Nc7+ attacks the king on e8, the queen on e6, and the rook on a8 all at once—a true "family fork" that wins the queen immediately after the king steps aside.',
        visualCues: {
          arrows: [
            { from: 'b5', to: 'c7', color: 'emerald', label: 'Nc7+' },
            { from: 'c7', to: 'e8', color: 'rose' },
            { from: 'c7', to: 'e6', color: 'rose' },
            { from: 'c7', to: 'a8', color: 'amber' },
          ],
          highlights: [
            { square: 'c7', color: 'emerald' },
            { square: 'e8', color: 'rose' },
            { square: 'e6', color: 'rose' },
            { square: 'a8', color: 'amber' },
          ],
        },
      },
    ],
    drill: {
      fen: '1rq3k1/pp5p/6p1/Q7/4N3/8/PP3PPP/4R1K1 b - - 0 1',
      setupMove: 'c8d7',
      moves: ['e4f6', 'g8g7', 'f6d7'],
      prompt:
        'Black just played 1...Qd7?? to protect the a7 pawn from your queen. Punish this blunder with a decisive royal fork!',
      hint: 'Look for a safe knight check that attacks both Black’s king on g8 and the queen on d7.',
      successExplanation:
        '1. Nf6+ forks the Black king and queen cleanly! After 1...Kg7, 2. Nxd7 wins the queen outright.',
      visualCues: {
        arrows: [
          { from: 'e4', to: 'f6', color: 'emerald', label: 'Nf6+' },
          { from: 'f6', to: 'g8', color: 'rose' },
          { from: 'f6', to: 'd7', color: 'rose' },
        ],
        highlights: [
          { square: 'f6', color: 'emerald' },
          { square: 'g8', color: 'rose' },
          { square: 'd7', color: 'amber' },
        ],
      },
    },
  },

  // =========================================================================
  // 2. PIN (Beginner)
  // =========================================================================
  {
    id: 'tutorial-pin',
    theme: 'pin',
    title: 'Absolute & Relative Pins',
    subtitle: 'Immobilize an enemy piece along a line—then pile on pressure until it falls.',
    difficulty: 'beginner',
    estimatedMinutes: 5,
    overview:
      'A pin occurs when a long-range piece (bishop, rook, or queen) attacks an enemy piece that shields a more valuable target behind it. In an absolute pin, the shielded piece is the king, making it illegal for the pinned piece to move. In a relative pin, moving is legal but exposes a queen or rook to capture. Once a piece is pinned, follow the golden rule: "PP on the PP"—put pressure on the pinned piece with pawns or minor pieces.',
    howToSpot: [
      'Look for an enemy king, queen, or undefended rook sharing a rank, file, or diagonal with a lesser enemy piece.',
      'Once you establish a pin, do not rush to trade immediately—check whether you can attack the frozen piece again with a pawn.',
      'Check every square between your pinning slider and the target so the opponent cannot block or counter-attack with tempo.',
      'Remember that a pinned piece is a phantom defender—it cannot actually guard other squares if moving exposes its king.',
    ],
    commonPitfalls: [
      'Cashing in too early by trading your bishop for a pinned knight instead of attacking it with a pawn to win it outright.',
      'Forgetting that in a relative pin, the pinned piece CAN still move—especially if it creates a checkmate or stronger counter-threat.',
      'Allowing the opponent to break the pin with an intermediate check or by chasing your pinning bishop away.',
    ],
    steps: [
      {
        title: '1. The Absolute Pin & Piling On',
        fen: 'r2qk2r/pp2pppp/2n5/1B6/3P4/8/PPP2PPP/R2Q2K1 w - - 0 1',
        explanation:
          'White’s bishop on b5 pins the knight on c6 directly to the Black king on e8. Because moving the knight would leave the king in check, Nc6 is completely paralyzed. Rather than trading Bxc6+, White advances 1. d5!, attacking the frozen knight with a pawn.',
        visualCues: {
          arrows: [
            { from: 'b5', to: 'e8', color: 'rose', label: 'Absolute Pin' },
            { from: 'd4', to: 'd5', color: 'emerald', label: 'd5!' },
          ],
          highlights: [
            { square: 'c6', color: 'amber' },
            { square: 'e8', color: 'rose' },
            { square: 'd5', color: 'emerald' },
          ],
        },
      },
      {
        title: '2. Winning the Frozen Piece',
        fen: '2r1k2r/pp1qpppp/2n5/1B1P4/8/8/PPP2PPP/R2Q2K1 w - - 1 2',
        explanation:
          'Even though Black added a defender with 1...Qd7, a pawn attacking a pinned knight is unstoppable. White simply captures 2. dxc6, winning a full knight because Black’s queen and b-pawn cannot save the paralyzed piece.',
        visualCues: {
          arrows: [
            { from: 'd5', to: 'c6', color: 'emerald', label: 'dxc6' },
            { from: 'b5', to: 'e8', color: 'sky' },
          ],
          highlights: [
            { square: 'c6', color: 'rose' },
            { square: 'e8', color: 'amber' },
          ],
        },
      },
      {
        title: '3. The Relative Pin Against the Queen',
        fen: '3qr1k1/ppp2ppp/3p1n2/3N2B1/8/8/PPPQ1PPP/4R1K1 w - - 0 1',
        explanation:
          'Here Black’s knight on f6 is pinned to the queen on d8—a relative pin. Moving the knight is legal, but doing so drops the queen. White’s knight on d5 piles onto f6; with two attackers on the pinned knight, White can shatter Black’s kingside or win material.',
        visualCues: {
          arrows: [
            { from: 'g5', to: 'd8', color: 'amber', label: 'Relative Pin' },
            { from: 'd5', to: 'f6', color: 'emerald', label: 'Pile On' },
          ],
          highlights: [
            { square: 'f6', color: 'amber' },
            { square: 'd8', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: 'rr4k1/pp4pp/8/8/B1q5/2P5/PP3PPP/3QR1K1 b - - 0 1',
      setupMove: 'c4f7',
      moves: ['a4b3', 'f7b3', 'a2b3'],
      prompt:
        'Black retreated the queen to f7 along the open a2-g8 diagonal. Pin the queen to the king and win decisive material!',
      hint: 'Move your light-squared bishop onto the a2-g8 diagonal to pin Black’s queen directly to g8.',
      successExplanation:
        '1. Bb3! pins Black’s queen to the king on g8 with no piece able to block the diagonal. Black is forced to give up the queen for the bishop (1...Qxb3 2. axb3).',
      visualCues: {
        arrows: [
          { from: 'a4', to: 'b3', color: 'emerald', label: 'Bb3!' },
          { from: 'b3', to: 'g8', color: 'rose', label: 'Pin' },
        ],
        highlights: [
          { square: 'f7', color: 'amber' },
          { square: 'g8', color: 'rose' },
          { square: 'b3', color: 'emerald' },
        ],
      },
    },
  },

  // =========================================================================
  // 3. SKEWER (Beginner)
  // =========================================================================
  {
    id: 'tutorial-skewer',
    theme: 'skewer',
    title: 'X-Ray Skewers',
    subtitle: 'The reverse pin: drive the higher-value piece aside to capture what sits behind it.',
    difficulty: 'beginner',
    estimatedMinutes: 5,
    overview:
      'A skewer is the mirror image of a pin. Instead of attacking a lesser piece in front of a valuable one, you attack the MORE valuable piece first—most often the king or queen—forcing it to step off the line so you can capture the rook, queen, or bishop standing directly behind it. Skewers decide countless endgames and open-board middlegames.',
    howToSpot: [
      'Scan open ranks, files, and long diagonals for an enemy king aligned directly in front of a queen, rook, or bishop.',
      'Remember that only sliders (bishops, rooks, and queens) can deliver skewers—knights cannot X-ray through pieces.',
      'Verify that the front target cannot simply capture your skewering piece or retreat along the same line to defend the rear piece.',
      'In endgames, check rook checks along the 7th or 8th rank whenever the enemy king and rook share a line.',
    ],
    commonPitfalls: [
      'Landing adjacent to the enemy king without protection, allowing the king to simply capture your skewering piece.',
      'Overlooking that the enemy king can step onto a square that defends the piece behind it.',
      'Missing an enemy pawn or piece that can interpose between the front and rear targets.',
    ],
    steps: [
      {
        title: '1. The Classic Endgame Rook Skewer',
        fen: '8/r3k3/p5p1/8/8/6P1/PP3PK1/7R w - - 0 1',
        explanation:
          'Black’s king on e7 and rook on a7 sit on the exact same 7th rank. White plays 1. Rh7+!, checking the king from a safe distance while X-raying the rook on a7. Because the king is in check, Black must move it away.',
        visualCues: {
          arrows: [
            { from: 'h1', to: 'h7', color: 'emerald', label: 'Rh7+' },
            { from: 'h7', to: 'a7', color: 'rose', label: 'X-Ray' },
          ],
          highlights: [
            { square: 'e7', color: 'rose' },
            { square: 'a7', color: 'amber' },
            { square: 'h7', color: 'emerald' },
          ],
        },
      },
      {
        title: '2. Harvesting the Rear Target',
        fen: '8/r6R/p4kp1/8/8/6P1/PP3PK1/8 w - - 1 2',
        explanation:
          'After 1...Kf6, the 7th rank clears completely. White’s rook glides across the board with 2. Rxa7, winning a full rook and an effortlessly won endgame.',
        visualCues: {
          arrows: [{ from: 'h7', to: 'a7', color: 'emerald', label: 'Rxa7' }],
          highlights: [
            { square: 'a7', color: 'rose' },
            { square: 'f6', color: 'sky' },
          ],
        },
      },
      {
        title: '3. The Diagonal Bishop Skewer',
        fen: '8/7B/4k3/8/8/1q6/PP3PPP/6K1 w - - 0 1',
        explanation:
          'Bishops excel at long-diagonal skewers. Notice Black’s king on e6 and queen on b3 share the a2-g8 diagonal. By stepping back to g8 with 1. Bg8+!, White checks the king from a safe square and wins the queen on b3 next turn.',
        visualCues: {
          arrows: [
            { from: 'h7', to: 'g8', color: 'emerald', label: 'Bg8+' },
            { from: 'g8', to: 'b3', color: 'rose', label: 'Skewer' },
          ],
          highlights: [
            { square: 'e6', color: 'rose' },
            { square: 'b3', color: 'amber' },
            { square: 'g8', color: 'emerald' },
          ],
        },
      },
    ],
    drill: {
      fen: '8/pq4pp/8/5k2/4P3/6P1/PP3P1P/5BK1 b - - 0 1',
      setupMove: 'f5e4',
      moves: ['f1g2', 'e4d4', 'g2b7'],
      prompt:
        'Black greedily captured your e4 pawn with 1...Kxe4??, stepping straight onto the long diagonal in front of the queen. Deliver the winning skewer!',
      hint: 'Check Black’s king along the a8-h1 diagonal so that your bishop X-rays the queen on b7.',
      successExplanation:
        '1. Bg2+! skewers the Black king on e4 to the queen on b7. Once Black’s king steps off the diagonal (1...Kd4), 2. Bxb7 wins the entire queen!',
      visualCues: {
        arrows: [
          { from: 'f1', to: 'g2', color: 'emerald', label: 'Bg2+' },
          { from: 'g2', to: 'b7', color: 'rose', label: 'X-Ray' },
        ],
        highlights: [
          { square: 'e4', color: 'rose' },
          { square: 'b7', color: 'amber' },
          { square: 'g2', color: 'emerald' },
        ],
      },
    },
  },

  // =========================================================================
  // 4. BACK RANK (Beginner)
  // =========================================================================
  {
    id: 'tutorial-back-rank',
    theme: 'back-rank',
    title: 'Back Rank Tactics & Mates',
    subtitle: 'Punish a castled king trapped behind its own wall of pawns on the first or eighth rank.',
    difficulty: 'beginner',
    estimatedMinutes: 6,
    overview:
      'After castling, a king tucked behind three unmoved pawns (f7-g7-h7 or f2-g2-h2) feels safe—until an enemy rook or queen invades the back rank. Without an escape square ("luft"), those very pawns become prison bars. Even when the opponent has a defender on the back rank, doubling heavy pieces or sacrificing a queen can overload that lone guardian for instant checkmate.',
    howToSpot: [
      'Immediately notice whenever a castled king has zero escape squares on the second or seventh rank.',
      'Count the attackers vs. defenders of the key back-rank entry squares (like d8 or e8)—if you outnumber the defender, a sacrifice wins.',
      'Check if an opponent’s heavy piece just left the back rank to chase a pawn or attack your pieces.',
      'Always evaluate whether your OWN king needs an escape square (like h3 or g3) before opening files.',
    ],
    commonPitfalls: [
      'Leaving your own back rank undefended while launching an attack and getting checkmated first.',
      'Forgetting an enemy bishop or queen on a long diagonal that can drop back to block the check on f8 or e8.',
      'Pushing a kingside pawn to create luft at the wrong moment when it weakens dark squares around your king.',
    ],
    steps: [
      {
        title: '1. The Trapped Castled King',
        fen: '6k1/pp3ppp/8/r7/8/7P/PP3PP1/3R2K1 w - - 0 1',
        explanation:
          'Black’s pawns on f7, g7, and h7 completely wall in the king on g8, and the rook on a5 has strayed off the back rank. White’s rook invades with 1. Rd8#, delivering checkmate in one. Notice how White’s h3 pawn already gave White’s own king a safe escape square on h2.',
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
        title: '2. Overloading the Lone Back-Rank Defender',
        fen: '3r2k1/pp3ppp/1q6/8/8/7P/PP2RPP1/4R1K1 w - - 0 1',
        explanation:
          'Black has one rook on d8 guarding the 8th rank, but White has DOUBLED rooks on the open e-file. By sacrificing the lead rook with 1. Re8+!, Black is forced to capture 1...Rxe8, and White’s second rook finishes the game with 2. Rxe8#.',
        visualCues: {
          arrows: [
            { from: 'e2', to: 'e8', color: 'emerald', label: '1. Re8+' },
            { from: 'e1', to: 'e8', color: 'sky', label: '2. Rxe8#' },
          ],
          highlights: [
            { square: 'd8', color: 'amber' },
            { square: 'g8', color: 'rose' },
            { square: 'e8', color: 'emerald' },
          ],
        },
      },
      {
        title: '3. Creating "Luft" to Prevent Disaster',
        fen: '6k1/pp3pp1/7p/8/8/7P/PP3PP1/3r2K1 w - - 0 1',
        explanation:
          'When you advance a flank pawn like h3 (or h6 for Black), you create "luft"—breathing room for your king. Here Black’s rook landed on d1 with check, yet White is completely safe thanks to 1. Kh2! Always remember to give your king an escape hatch before entering rook endgames.',
        visualCues: {
          arrows: [{ from: 'g1', to: 'h2', color: 'emerald', label: 'Kh2!' }],
          highlights: [
            { square: 'h2', color: 'emerald' },
            { square: 'h3', color: 'sky' },
            { square: 'd1', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: '2r3k1/ppq2ppp/8/8/3Q4/7P/PPP2PP1/3R2K1 b - - 0 1',
      setupMove: 'c7c2',
      moves: ['d4d8', 'c8d8', 'd1d8'],
      prompt:
        'Black grabbed the c2 pawn with 1...Qxc2??, attacking your rook on d1—but abandoned the defense of d8! Deliver forced back-rank checkmate in two moves.',
      hint: 'Your queen and rook form a battery on the d-file. Sacrifice the lead piece on d8!',
      successExplanation:
        '1. Qd8+! forces 1...Rxd8, and White’s rook recaptures with 2. Rxd8#—a clean back-rank checkmate.',
      visualCues: {
        arrows: [
          { from: 'd4', to: 'd8', color: 'emerald', label: 'Qd8+!' },
          { from: 'd1', to: 'd8', color: 'sky', label: 'Rxd8#' },
        ],
        highlights: [
          { square: 'g8', color: 'rose' },
          { square: 'c8', color: 'amber' },
          { square: 'd8', color: 'emerald' },
        ],
      },
    },
  },

  // =========================================================================
  // 5. DISCOVERED ATTACK (Intermediate)
  // =========================================================================
  {
    id: 'tutorial-discovered-attack',
    theme: 'discovered-attack',
    title: 'Discovered Attacks & Double Check',
    subtitle: 'Unmask a hidden slider behind your moving piece to unleash two threats in a single tempo.',
    difficulty: 'intermediate',
    estimatedMinutes: 7,
    overview:
      'A discovered attack happens when moving one piece uncovers an attack from a bishop, rook, or queen waiting behind it. The moving piece effectively gets a "free move" to capture material or create a second threat while the opponent scrambles to deal with the unmasked piece. When BOTH pieces give check simultaneously—a double check—the opponent cannot block or capture either attacker and MUST move the king.',
    howToSpot: [
      'Look for any battery where your rook, bishop, or queen is aligned with an enemy king or queen through one of your own pieces.',
      'Ask: "If the front piece jumps anywhere with check or captures something, what happens to the target behind it?"',
      'Always test discovered checks first—they strip the opponent of time to save an unmasked queen or rook.',
      'Look for double-check squares where the moving piece can even land en prise (attacked by pawns or pieces), since capturing it is illegal under double check.',
    ],
    commonPitfalls: [
      'Moving the front piece to a random square instead of finding the sharpest check, capture, or threat.',
      'Forgetting that in a regular discovered check (not double check), the opponent might block the slider AND capture or defend the second target.',
      'Missing that your opponent’s pieces might be aligned with YOUR king for a counter-discovered check.',
    ],
    steps: [
      {
        title: '1. Unmasking a Discovered Check',
        fen: 'r3k2r/pq3ppp/1p6/8/4B3/8/PP3PPP/4R1K1 w - - 0 1',
        explanation:
          'White’s rook on e1 is lined up directly with Black’s uncastled king on e8, separated only by White’s bishop on e4. Moving the bishop with 1. Bxb7+! unleashes a discovered check from the e1 rook while capturing Black’s undefended queen on b7 for free.',
        visualCues: {
          arrows: [
            { from: 'e4', to: 'b7', color: 'emerald', label: 'Bxb7+' },
            { from: 'e1', to: 'e8', color: 'rose', label: 'Discovered Check' },
          ],
          highlights: [
            { square: 'e4', color: 'sky' },
            { square: 'b7', color: 'emerald' },
            { square: 'e8', color: 'rose' },
          ],
        },
      },
      {
        title: '2. Clearing the File to Win the Queen',
        fen: '1r1q1rk1/ppp2ppp/8/3B4/8/8/PPP2PPP/3QR1K1 w - - 0 1',
        explanation:
          'Here White’s queen on d1 faces Black’s queen on d8 with only White’s bishop on d5 in between. By sacrificing the bishop with check—1. Bxf7+!—Black must deal with the check (1...Rxf7 or 1...Kxf7), leaving the Black queen on d8 completely exposed to 2. Qxd8.',
        visualCues: {
          arrows: [
            { from: 'd5', to: 'f7', color: 'emerald', label: 'Bxf7+!' },
            { from: 'd1', to: 'd8', color: 'rose', label: 'Unmasked Attack' },
          ],
          highlights: [
            { square: 'f7', color: 'emerald' },
            { square: 'd8', color: 'amber' },
            { square: 'g8', color: 'rose' },
          ],
        },
      },
      {
        title: '3. The Unstoppable Double Check Mate',
        fen: '1r1qkb2/pp1p1ppp/8/8/4N3/8/PP3PPP/4R1K1 w - - 0 1',
        explanation:
          'Double check is chess’s ultimate forcing weapon. White plays 1. Nf6#! Even though Black’s g7 pawn appears to guard f6, capturing the knight is ILLEGAL because White’s rook on e1 also checks the king on e8. With zero escape squares, it is instant checkmate!',
        visualCues: {
          arrows: [
            { from: 'e4', to: 'f6', color: 'emerald', label: 'Nf6#' },
            { from: 'f6', to: 'e8', color: 'rose' },
            { from: 'e1', to: 'e8', color: 'rose', label: 'Double Check' },
          ],
          highlights: [
            { square: 'e8', color: 'rose' },
            { square: 'f6', color: 'emerald' },
            { square: 'g7', color: 'amber' },
          ],
        },
      },
    ],
    drill: {
      fen: 'rr4k1/pppq2pp/5p2/8/4B3/8/PPP2PPP/4R1K1 b - - 0 1',
      setupMove: 'd7e6',
      moves: ['e4h7', 'g8h7', 'e1e6'],
      prompt:
        'Black stepped the queen onto e6—directly opposite your rook on e1! Use a discovered check to win Black’s queen.',
      hint: 'Move your bishop on e4 with check so your e1 rook is unmasked against Black’s queen.',
      successExplanation:
        '1. Bxh7+! sacrifices the bishop with check while unmasking the e1 rook against e6. After 1...Kxh7, 2. Rxe6 wins the queen cleanly!',
      visualCues: {
        arrows: [
          { from: 'e4', to: 'h7', color: 'emerald', label: 'Bxh7+!' },
          { from: 'e1', to: 'e6', color: 'rose', label: 'Unmasked!' },
        ],
        highlights: [
          { square: 'h7', color: 'emerald' },
          { square: 'e6', color: 'amber' },
          { square: 'g8', color: 'rose' },
        ],
      },
    },
  },

  // =========================================================================
  // 6. REMOVING THE DEFENDER (Intermediate)
  // =========================================================================
  {
    id: 'tutorial-removing-defender',
    theme: 'removing-defender',
    title: 'Removing the Defender',
    subtitle: 'Eliminate the enemy piece holding a key square or target together, then strike.',
    difficulty: 'intermediate',
    estimatedMinutes: 6,
    overview:
      'Whenever an enemy piece or critical square (like h7 near a castled king) looks safely guarded, ask who is doing the guarding. If a single piece holds the defense together, simply capturing, trading, or chasing away that defender causes the entire structure to collapse on the very next move.',
    howToSpot: [
      'Spot any enemy piece or mating square guarded by only ONE defender—especially the f6 knight guarding h7.',
      'Check whether you can capture that sole defender cleanly or force an unfavorable recapture.',
      'Before trading off the defender, verify the opponent cannot save the guarded piece with a counter-attack or check.',
      'Look for cases where recapturing your piece pulls another defender out of position or opens a lethal line.',
    ],
    commonPitfalls: [
      'Overlooking an intermediate counter-capture ("desperado") that lets the opponent trade off the target you wanted to win.',
      'Assuming a square is safe just because an enemy piece currently defends it—test if that defender can be removed first.',
      'Failing to check whether the opponent has a second, hidden defender (like a queen or bishop on the opposite flank).',
    ],
    steps: [
      {
        title: '1. Identifying the Sole Guardian of h7',
        fen: '5rk1/ppq2ppp/5n2/8/4Q3/1P1B4/PB3PPP/6K1 w - - 0 1',
        explanation:
          'White’s queen on e4 and bishop on d3 form a deadly battery aimed straight at h7, where Qxh7# would be checkmate because Black’s f8 rook blocks the king’s escape. Only Black’s knight on f6 defends h7. White plays 1. Bxf6!, eliminating the guardian.',
        visualCues: {
          arrows: [
            { from: 'b2', to: 'f6', color: 'emerald', label: 'Bxf6!' },
            { from: 'e4', to: 'h7', color: 'rose', label: 'Threat: Qxh7#' },
            { from: 'd3', to: 'h7', color: 'sky' },
          ],
          highlights: [
            { square: 'f6', color: 'amber' },
            { square: 'h7', color: 'rose' },
          ],
        },
      },
      {
        title: '2. Delivering Mate After the Defender Falls',
        fen: '5rk1/ppq2p1p/5p2/8/4Q3/1P1B4/P4PPP/6K1 w - - 0 2',
        explanation:
          'Black recaptured with 1...gxf6, keeping material level—but h7 is now completely undefended! White finishes the game immediately with 2. Qxh7#, showing why removing a key defender often forces either checkmate or a decisive loss of material.',
        visualCues: {
          arrows: [
            { from: 'e4', to: 'h7', color: 'emerald', label: 'Qxh7#' },
            { from: 'd3', to: 'h7', color: 'sky' },
          ],
          highlights: [
            { square: 'h7', color: 'emerald' },
            { square: 'g8', color: 'rose' },
          ],
        },
      },
      {
        title: '3. Stripping a Piece of Its Protector',
        fen: '4r1k1/ppp2ppp/5n2/3b2B1/8/8/PPP2PPP/3R2K1 w - - 0 1',
        explanation:
          'This tactic wins material in quiet positions too. Black’s centralized bishop on d5 is attacked by White’s rook on d1 and protected solely by the knight on f6. By playing 1. Bxf6!, White eliminates the defender; after 1...gxf6, 2. Rxd5 wins a full bishop.',
        visualCues: {
          arrows: [
            { from: 'g5', to: 'f6', color: 'emerald', label: '1. Bxf6!' },
            { from: 'd1', to: 'd5', color: 'sky', label: '2. Rxd5' },
          ],
          highlights: [
            { square: 'f6', color: 'amber' },
            { square: 'd5', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: '4r1k1/ppp2ppp/4bn2/6B1/8/8/PPP2PPP/3R2K1 b - - 0 1',
      setupMove: 'e6d5',
      moves: ['g5f6', 'g7f6', 'd1d5'],
      prompt:
        'Black centralized the bishop to d5, trusting the knight on f6 to hold it together. Eliminate the defender and win a clean piece!',
      hint: 'Ask which Black piece is protecting the bishop on d5—and capture it first.',
      successExplanation:
        '1. Bxf6! eliminates the sole defender of the d5 bishop. Once Black recaptures 1...gxf6, 2. Rxd5 scoops up the unguarded bishop for a winning material edge.',
      visualCues: {
        arrows: [
          { from: 'g5', to: 'f6', color: 'emerald', label: 'Bxf6!' },
          { from: 'd1', to: 'd5', color: 'sky', label: 'Rxd5' },
        ],
        highlights: [
          { square: 'f6', color: 'amber' },
          { square: 'd5', color: 'rose' },
        ],
      },
    },
  },

  // =========================================================================
  // 7. DEFLECTION (Intermediate)
  // =========================================================================
  {
    id: 'tutorial-deflection',
    theme: 'deflection',
    title: 'Deflection & Decoy',
    subtitle: 'Lure an overworked piece away from its post—or decoy the king onto a fatal square.',
    difficulty: 'intermediate',
    estimatedMinutes: 7,
    overview:
      'Deflection and decoy are twin sacrifices that manipulate where an enemy piece stands. A deflection pulls an overworked defender AWAY from a vital duty (such as guarding a mating square or back rank). A decoy lures an enemy piece—often the king—ONTO a terrible square where it walks straight into a fork, skewer, or checkmate.',
    howToSpot: [
      'Spot any enemy piece pulling double duty ("overloaded")—such as a queen guarding both a back-rank rook and a kingside mating square.',
      'Test sacrifices that force the overloaded piece to choose which of its two jobs to abandon.',
      'For decoys, look one move ahead: "If the enemy king were forced onto g8 (or e8), would I have a royal fork or skewer?"',
      'Always verify that declining the sacrifice also leaves your opponent losing material or getting mated.',
    ],
    commonPitfalls: [
      'Sacrificing a piece without checking whether the opponent can simply decline the gift and defend both threats.',
      'Deflecting a piece to a square from which it STILL guards the original critical square along another line.',
      'Misjudging material counts when a deflection wins only a pawn instead of the full piece or checkmate you calculated.',
    ],
    steps: [
      {
        title: '1. Spotting the Overloaded Queen (Deflection)',
        fen: '2r2qk1/pp3ppp/8/6Q1/8/8/PB3PPP/2R3K1 w - - 0 1',
        explanation:
          'Black’s queen on f8 is overworked: she must defend both the rook on c8 AND the g7 square against Qxg7#. White exploits this overload with 1. Rxc8!—forcing Black to either lose a full rook or deflect the queen away from g7.',
        visualCues: {
          arrows: [
            { from: 'c1', to: 'c8', color: 'emerald', label: 'Rxc8!' },
            { from: 'f8', to: 'c8', color: 'amber' },
            { from: 'f8', to: 'g7', color: 'amber' },
            { from: 'g5', to: 'g7', color: 'rose', label: 'Threat' },
          ],
          highlights: [
            { square: 'f8', color: 'amber' },
            { square: 'c8', color: 'emerald' },
            { square: 'g7', color: 'rose' },
          ],
        },
      },
      {
        title: '2. Punishing the Abandoned Duty',
        fen: '2q3k1/pp3ppp/8/6Q1/8/8/PB3PPP/6K1 w - - 0 2',
        explanation:
          'After 1...Qxc8, the Black queen was deflected to the queenside and no longer protects g7. Supported by the bishop on b2, White delivers 2. Qxg7# immediately.',
        visualCues: {
          arrows: [
            { from: 'g5', to: 'g7', color: 'emerald', label: 'Qxg7#' },
            { from: 'b2', to: 'g7', color: 'sky' },
          ],
          highlights: [
            { square: 'g7', color: 'emerald' },
            { square: 'g8', color: 'rose' },
            { square: 'c8', color: 'amber' },
          ],
        },
      },
      {
        title: '3. The Royal Decoy into a Knight Fork',
        fen: '6r1/pp3p1k/2q4p/5N2/8/8/PP3P1P/5KR1 w - - 0 1',
        explanation:
          'In a decoy, we lure the opponent ONTO a fatal square. White’s knight on f5 eyes e7—which would fork Black’s queen on c6 and a king on g8. White plays 1. Rxg8!: if Black recaptures 1...Kxg8, the king is decoyed straight into 2. Ne7+!, winning the queen!',
        visualCues: {
          arrows: [
            { from: 'g1', to: 'g8', color: 'emerald', label: '1. Rxg8!' },
            { from: 'f5', to: 'e7', color: 'sky', label: '2. Ne7+' },
            { from: 'e7', to: 'g8', color: 'rose' },
            { from: 'e7', to: 'c6', color: 'rose' },
          ],
          highlights: [
            { square: 'g8', color: 'emerald' },
            { square: 'e7', color: 'sky' },
            { square: 'c6', color: 'amber' },
          ],
        },
      },
    ],
    drill: {
      fen: '2r3k1/p2q1ppp/1p6/8/8/7P/PP3PP1/2R1R1K1 b - - 0 1',
      setupMove: 'c8c7',
      moves: ['c1c7', 'd7c7', 'e1e8'],
      prompt:
        'Black stepped the rook off the back rank with 1...Rc7??, leaving the queen on d7 overworked defending both c7 and e8. Deflect the queen and deliver checkmate!',
      hint: 'Capture the rook on c7 first to drag Black’s queen off the defense of the back rank.',
      successExplanation:
        '1. Rxc7! deflects Black’s overworked queen away from e8. After 1...Qxc7, the back rank is defenseless and 2. Re8# is checkmate!',
      visualCues: {
        arrows: [
          { from: 'c1', to: 'c7', color: 'emerald', label: '1. Rxc7!' },
          { from: 'e1', to: 'e8', color: 'rose', label: '2. Re8#' },
        ],
        highlights: [
          { square: 'd7', color: 'amber' },
          { square: 'c7', color: 'emerald' },
          { square: 'e8', color: 'rose' },
        ],
      },
    },
  },

  // =========================================================================
  // 8. ZWISCHENZUG (Advanced)
  // =========================================================================
  {
    id: 'tutorial-zwischenzug',
    theme: 'zwischenzug',
    title: 'Zwischenzug (The In-Between Move)',
    subtitle: 'Break the habit of automatic recaptures by inserting a forcing check or threat first.',
    difficulty: 'advanced',
    estimatedMinutes: 8,
    overview:
      'Zwischenzug (German for "in-between move") is one of the deadliest weapons in advanced chess. Instead of making the expected automatic recapture during a tactical exchange, you first insert an unexpected forcing move—usually a check, capture, or mate threat—that transforms the position before you complete the recapture. Mastering zwischenzug turns apparent losses into decisive wins.',
    howToSpot: [
      'Whenever an opponent initiates a capture or trade, pause before recapturing and scan all checks, captures, and threats.',
      'Check if your opponent’s defender of the just-captured piece is also tied down to a back-rank rook or king.',
      'Look for "danger levels": if your queen is attacked, ask whether you can deliver a check or counter-attack an equal or greater target first.',
      'Verify that the opponent cannot answer your in-between move with a stronger zwischenzug of their own!',
    ],
    commonPitfalls: [
      'Playing recaptures on autopilot without noticing that your rook or queen will hang right afterward.',
      'Inserting an in-between move that is NOT forcing, giving the opponent time to rescue their attacked piece.',
      'Miscounting pieces after a messy sequence of intermediate trades.',
    ],
    steps: [
      {
        title: '1. Resisting the Autopilot Recapture',
        fen: '2q1r1k1/pp3pp1/3p3p/8/8/5b1P/PPP2PP1/3QR1K1 w - - 0 1',
        explanation:
          'Black just captured White’s knight on f3, attacking the queen on d1. The autopilot recapture 1. Qxf3?? blunders 1...Rxe1+!, losing a full rook! Instead, White inserts the zwischenzug 1. Rxe8+!, forcing Black’s queen to trade rooks first.',
        visualCues: {
          arrows: [
            { from: 'e1', to: 'e8', color: 'emerald', label: '1. Rxe8+!' },
            { from: 'd1', to: 'f3', color: 'amber', label: 'Wait!' },
          ],
          highlights: [
            { square: 'e8', color: 'emerald' },
            { square: 'f3', color: 'amber' },
            { square: 'e1', color: 'rose' },
          ],
        },
      },
      {
        title: '2. Completing the Recapture Safely',
        fen: '4q1k1/pp3pp1/3p3p/8/8/5b1P/PPP2PP1/3Q2K1 w - - 0 2',
        explanation:
          'After 1...Qxe8, Black’s rook is gone and the danger on e1 has vanished. Now White calmly recaptures 2. Qxf3, emerging completely safe with equal material instead of losing a whole rook.',
        visualCues: {
          arrows: [{ from: 'd1', to: 'f3', color: 'emerald', label: '2. Qxf3' }],
          highlights: [
            { square: 'f3', color: 'emerald' },
            { square: 'e8', color: 'sky' },
          ],
        },
      },
      {
        title: '3. Offensive Zwischenzug Winning a Full Rook',
        fen: '4r1k1/ppq2pp1/2p4p/8/3r4/7P/PPP1QPP1/3R2K1 w - - 0 1',
        explanation:
          'Here Black just captured on d4, unmasking Re8 against White’s queen on e2. Automatic 1. Rxd4?? loses the queen to 1...Rxe2! Instead, White plays the devastating zwischenzug 1. Qxe8+!—capturing the e8 rook with check first, and then scooping up the d4 rook on move 2.',
        visualCues: {
          arrows: [
            { from: 'e2', to: 'e8', color: 'emerald', label: '1. Qxe8+!' },
            { from: 'd1', to: 'd4', color: 'sky', label: '2. Rxd4' },
          ],
          highlights: [
            { square: 'e8', color: 'emerald' },
            { square: 'd4', color: 'amber' },
            { square: 'g8', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: '2q1r1k1/pp3pp1/3pb2p/8/6P1/2N5/PPP2P1P/3QR1K1 b - - 0 1',
      setupMove: 'e6g4',
      moves: ['e1e8', 'c8e8', 'd1g4'],
      prompt:
        'Black grabbed your g4 pawn with 1...Bxg4??, attacking your queen while trusting Qc8 to defend the bishop. Use a sharp zwischenzug to win a full piece!',
      hint: 'Do not capture on g4 yet—insert a forcing check on the e-file to pull Black’s queen away from defending g4!',
      successExplanation:
        '1. Rxe8+! is a killer zwischenzug. Black must answer 1...Qxe8, abandoning the defense of g4 so White wins a full bishop with 2. Qxg4!',
      visualCues: {
        arrows: [
          { from: 'e1', to: 'e8', color: 'emerald', label: '1. Rxe8+!' },
          { from: 'd1', to: 'g4', color: 'sky', label: '2. Qxg4' },
        ],
        highlights: [
          { square: 'e8', color: 'emerald' },
          { square: 'c8', color: 'amber' },
          { square: 'g4', color: 'rose' },
        ],
      },
    },
  },

  // =========================================================================
  // 9. MATE PATTERN (Advanced)
  // =========================================================================
  {
    id: 'tutorial-mate-pattern',
    theme: 'mate-pattern',
    title: 'Classic Mating Nets (Smothered, Arabian & Anastasia)',
    subtitle: 'Memorize the timeless piece geometries that trap the enemy king with minimal material.',
    difficulty: 'advanced',
    estimatedMinutes: 8,
    overview:
      'Strong tacticians do not calculate mating nets from scratch—they recognize classic patterns instantly. Three of the most decisive knight-assisted patterns are Smothered Mate (where the enemy king is walled in by its own pieces), Arabian Mate (rook + knight trapping the king in the corner), and Anastasia’s Mate (a knight on e7 sealing the g-file so a rook delivers mate on the h-file).',
    howToSpot: [
      'Smothered Mate: watch for an enemy king tucked in the corner behind g7/h7 pawns with your queen on the a2-g8 diagonal and a knight poised near f7/h6.',
      'Arabian Mate: look for a knight on f6 (controlling g8 and protecting h7) combined with a rook ready to swing to the 7th rank or h-file.',
      'Anastasia’s Mate: spot an outpost knight on e7 (controlling g8 and g6) when your rook can reach the open h-file—even via a queen sacrifice on h7!',
      'Always check forcing queen sacrifices that lure the king or rook into the exact mating geometry.',
    ],
    commonPitfalls: [
      'Executing the knight jump before verifying that the opponent cannot capture the queen or block the diagonal.',
      'Missing an open flight square (like f8 or g6) that lets the king slip out of the net.',
      'Overlooking a defender on the back rank or 7th rank that can capture your mating rook.',
    ],
    steps: [
      {
        title: '1. Smothered Mate (Philidor’s Legacy)',
        fen: '6rk/pp4pp/2q4N/8/8/8/PP3PPP/6K1 w - - 0 1',
        explanation:
          'When Black’s king is hemmed into h8 by its own g7 and h7 pawns and a rook on g8, a single knight on f7 delivers checkmate! Usually White reaches this exact net via a queen sacrifice on g8 (Qg8+! Rxg8) that forces Black’s own rook to seal the king’s last escape square.',
        visualCues: {
          arrows: [
            { from: 'h6', to: 'f7', color: 'emerald', label: 'Nf7#' },
            { from: 'f7', to: 'h8', color: 'rose' },
          ],
          highlights: [
            { square: 'h8', color: 'rose' },
            { square: 'g8', color: 'amber' },
            { square: 'g7', color: 'amber' },
            { square: 'h7', color: 'amber' },
          ],
        },
      },
      {
        title: '2. Arabian Mate (Corner Rook + Knight)',
        fen: '2r4k/pp1R4/2p2N2/8/8/8/PP3PPP/6K1 w - - 0 1',
        explanation:
          'The Arabian Mate is pure rook-and-knight harmony. White’s knight on f6 simultaneously covers the g8 escape square AND protects the rook landing on h7. With 1. Rh7#, Black’s king on h8 is completely trapped in the corner.',
        visualCues: {
          arrows: [
            { from: 'd7', to: 'h7', color: 'emerald', label: 'Rh7#' },
            { from: 'f6', to: 'h7', color: 'sky', label: 'Protects' },
            { from: 'f6', to: 'g8', color: 'amber', label: 'Blocks g8' },
          ],
          highlights: [
            { square: 'h8', color: 'rose' },
            { square: 'f6', color: 'sky' },
            { square: 'h7', color: 'emerald' },
          ],
        },
      },
      {
        title: '3. Anastasia’s Mate (h-File Sacrifice)',
        fen: '1q1r3k/pp2Nppp/8/8/8/3QR3/PPP2PP1/6K1 w - - 0 1',
        explanation:
          'White’s knight on e7 locks down both g8 and g6, while Black’s own g7 pawn blocks g7. That sets up the iconic Anastasia’s Mate sacrifice: 1. Qxh7+! Kxh7 2. Rh3#—the rook delivers checkmate down the newly opened h-file.',
        visualCues: {
          arrows: [
            { from: 'd3', to: 'h7', color: 'emerald', label: '1. Qxh7+!' },
            { from: 'e3', to: 'h3', color: 'sky', label: '2. Rh3#' },
            { from: 'e7', to: 'g8', color: 'amber' },
            { from: 'e7', to: 'g6', color: 'amber' },
          ],
          highlights: [
            { square: 'e7', color: 'sky' },
            { square: 'h7', color: 'emerald' },
            { square: 'h8', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: '5rk1/pp4pp/2q4N/8/8/1Q6/PP3PPP/6K1 b - - 0 1',
      setupMove: 'g8h8',
      moves: ['b3g8', 'f8g8', 'h6f7'],
      prompt:
        'Your double check forced Black’s king into the corner (1...Kh8). Execute Philidor’s Legacy—a breathtaking queen sacrifice for Smothered Mate!',
      hint: 'Sacrifice your queen on g8 (protected by your knight) so Black’s rook is forced to trap its own king.',
      successExplanation:
        '1. Qg8+!! Rxg8 (Kxg8 is illegal because Nh6 guards g8) 2. Nf7#—the timeless Smothered Mate!',
      visualCues: {
        arrows: [
          { from: 'b3', to: 'g8', color: 'emerald', label: '1. Qg8+!!' },
          { from: 'h6', to: 'f7', color: 'rose', label: '2. Nf7#' },
        ],
        highlights: [
          { square: 'h8', color: 'rose' },
          { square: 'g8', color: 'emerald' },
          { square: 'f7', color: 'amber' },
        ],
      },
    },
  },

  // =========================================================================
  // 10. ENDGAME (Master)
  // =========================================================================
  {
    id: 'tutorial-endgame',
    theme: 'endgame',
    title: 'Endgame Tactics: Opposition, Breakthrough & Promotion',
    subtitle: 'Convert razor-thin endgames with king opposition, pawn sacrifices, and underpromotion.',
    difficulty: 'master',
    estimatedMinutes: 9,
    overview:
      'In the endgame, a single tempo or square decides the entire game. Master-level endgame play blends quiet positional precision—such as seizing direct king opposition to invade key squares—with explosive tactical strikes like the three-pawn breakthrough and knight underpromotion forks that flip seemingly lost positions on a dime.',
    howToSpot: [
      'In king-and-pawn endings, keep your king IN FRONT of your pawn and fight for direct opposition (kings facing each other with one square between them).',
      'When three opposing pawns stand face-to-face on the 5th and 7th ranks, calculate the central sacrifice (b6!! or g6!!) to force an unstoppable passer.',
      'Whenever a pawn reaches the 7th rank under severe counter-attack, check whether promoting to a KNIGHT delivers check or forks enemy pieces.',
      'Count promotion races move by move—checking whether the opponent’s king sits inside or outside the "square of the pawn."',
    ],
    commonPitfalls: [
      'Pushing your pawn ahead of your king too early, handing the opponent opposition and an easy draw.',
      'Auto-queening on the 8th rank without checking for stalemate tricks or back-rank checkmates.',
      'Miscalculating the order of captures in a pawn breakthrough and letting the enemy king catch the runner.',
    ],
    steps: [
      {
        title: '1. Seizing Direct Opposition & Outflanking',
        fen: '8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',
        explanation:
          'In king-and-pawn endgames, the king must lead the way. White plays 1. Ke5! (not 1. e4??), taking direct opposition with one square between the kings. Now Black is in zugzwang: whichever side Black’s king yields (1...Kd7 or 1...Kf7), White’s king outflanks to the opposite key square (f6 or d6) and escorts the e-pawn to promotion.',
        visualCues: {
          arrows: [
            { from: 'e4', to: 'e5', color: 'emerald', label: 'Ke5!' },
            { from: 'e5', to: 'd6', color: 'sky' },
            { from: 'e5', to: 'f6', color: 'sky' },
          ],
          highlights: [
            { square: 'e5', color: 'emerald' },
            { square: 'e7', color: 'rose' },
            { square: 'd6', color: 'sky' },
            { square: 'f6', color: 'sky' },
          ],
        },
      },
      {
        title: '2. The Three-Pawn Breakthrough',
        fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
        explanation:
          'Even with symmetrical pawns, a sacrifice creates an unstoppable passed pawn when the enemy king is too far away. White launches 1. b6!!: if 1...axb6, then 2. c6! bxc6 3. a6 promotes; if 1...cxb6, then 2. a6! bxa6 3. c6 wins the race easily.',
        visualCues: {
          arrows: [
            { from: 'b5', to: 'b6', color: 'emerald', label: '1. b6!!' },
            { from: 'a5', to: 'a6', color: 'sky', label: 'If cxb6' },
            { from: 'c5', to: 'c6', color: 'sky', label: 'If axb6' },
          ],
          highlights: [
            { square: 'b6', color: 'emerald' },
            { square: 'a7', color: 'amber' },
            { square: 'b7', color: 'amber' },
            { square: 'c7', color: 'amber' },
          ],
        },
      },
      {
        title: '3. Knight Underpromotion to Stop Mate & Win',
        fen: '8/1q1P1kpp/8/8/8/8/r5PP/2R4K w - - 0 1',
        explanation:
          'Never auto-queen without checking your opponent’s threats! Here Black threatens 1...Qxg2#, so 1. d8=Q?? loses on the spot! Instead, White plays the brilliant underpromotion 1. d8=N+!!—delivering check to stop mate while forking Black’s king on f7 and queen on b7.',
        visualCues: {
          arrows: [
            { from: 'd7', to: 'd8', color: 'emerald', label: 'd8=N+!' },
            { from: 'd8', to: 'f7', color: 'rose' },
            { from: 'd8', to: 'b7', color: 'rose' },
          ],
          highlights: [
            { square: 'd8', color: 'emerald' },
            { square: 'f7', color: 'rose' },
            { square: 'b7', color: 'amber' },
            { square: 'g2', color: 'rose' },
          ],
        },
      },
    ],
    drill: {
      fen: '8/2qrP1kp/5pp1/8/Q7/8/6PP/7K w - - 0 1',
      moves: ['e7e8n', 'g7f7', 'e8c7'],
      prompt:
        'Black threatens forced back-rank checkmate (...Qc1+), so auto-queening with 1. e8=Q?? gets mated! Find the master underpromotion that seizes the initiative and wins Black’s queen.',
      hint: 'Promote on e8 to a piece that gives check AND forks Black’s king on g7 and queen on c7.',
      successExplanation:
        '1. e8=N+!! stops Black’s ...Qc1+ mating attack with check while forking the king and queen! After 1...Kf7, 2. Nxc7 wins the queen—leaving White a full queen against a rook.',
      visualCues: {
        arrows: [
          { from: 'e7', to: 'e8', color: 'emerald', label: 'e8=N+!!' },
          { from: 'e8', to: 'g7', color: 'rose' },
          { from: 'e8', to: 'c7', color: 'rose' },
        ],
        highlights: [
          { square: 'e8', color: 'emerald' },
          { square: 'g7', color: 'rose' },
          { square: 'c7', color: 'amber' },
        ],
      },
    },
  },
];
