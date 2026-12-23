import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import type { BoardArrow, BoardHighlight, VisualCue } from '../lib/types';
import { getLegalTargets, isPromotionMove, getCheckedKingSquare } from '../lib/chessEngine';
import { PieceSvg, type PieceColor, type PieceType } from './PieceSvg';

export type BoardTheme = 'walnut' | 'emerald' | 'slate' | 'parchment';

export interface BoardThemePalette {
  name: string;
  subtitle: string;
  light: string;
  dark: string;
  lightCoord: string;
  darkCoord: string;
  frame: string;
  lastMoveLight: string;
  lastMoveDark: string;
}

export const BOARD_THEMES: Record<BoardTheme, BoardThemePalette> = {
  walnut: {
    name: 'Walnut Study',
    subtitle: 'Classic club timber & warm ivory',
    light: '#ead9bc',
    dark: '#9d6b43',
    lightCoord: '#7f5230',
    darkCoord: '#f3e5cc',
    frame: '#2d1e13',
    lastMoveLight: 'rgba(212, 162, 89, 0.56)',
    lastMoveDark: 'rgba(229, 179, 98, 0.52)',
  },
  emerald: {
    name: 'Tournament Emerald',
    subtitle: 'Crisp championship green & cream',
    light: '#ebeedc',
    dark: '#527e5d',
    lightCoord: '#3b6246',
    darkCoord: '#edf1df',
    frame: '#1a2f22',
    lastMoveLight: 'rgba(218, 196, 86, 0.55)',
    lastMoveDark: 'rgba(222, 202, 92, 0.5)',
  },
  slate: {
    name: 'Midnight Slate',
    subtitle: 'Cool tournament steel & alabaster',
    light: '#dde4ee',
    dark: '#566d87',
    lightCoord: '#3b5068',
    darkCoord: '#e5ecf5',
    frame: '#1b2432',
    lastMoveLight: 'rgba(212, 162, 89, 0.52)',
    lastMoveDark: 'rgba(230, 186, 116, 0.48)',
  },
  parchment: {
    name: 'Antique Parchment',
    subtitle: 'Warm archival vellum & bronze',
    light: '#f3e8d2',
    dark: '#a88464',
    lightCoord: '#7b5c41',
    darkCoord: '#f7eee0',
    frame: '#33251a',
    lastMoveLight: 'rgba(52, 211, 153, 0.4)',
    lastMoveDark: 'rgba(52, 211, 153, 0.36)',
  },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

interface PieceOnBoard {
  color: PieceColor;
  type: PieceType;
}

function parseFenBoard(fen: string): Map<string, PieceOnBoard> {
  const map = new Map<string, PieceOnBoard>();
  const placement = fen.split(' ')[0] || '';
  const rows = placement.split('/');
  for (let r = 0; r < Math.min(rows.length, 8); r++) {
    let fileIdx = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        fileIdx += parseInt(ch, 10);
      } else if (fileIdx < 8) {
        const isUpper = ch === ch.toUpperCase();
        const type = ch.toLowerCase() as PieceType;
        if (['p', 'n', 'b', 'r', 'q', 'k'].includes(type)) {
          const sq = `${FILES[fileIdx]}${8 - r}`;
          map.set(sq, { color: isUpper ? 'w' : 'b', type });
        }
        fileIdx += 1;
      }
    }
  }
  return map;
}

function getTurnFromFen(fen: string): PieceColor {
  const parts = fen.split(' ');
  return parts[1] === 'b' ? 'b' : 'w';
}

function squareToGridPos(square: string, orientation: PieceColor): { col: number; row: number } | null {
  if (!/^[a-h][1-8]$/.test(square)) return null;
  const fileIdx = square.charCodeAt(0) - 97;
  const rankNum = parseInt(square[1], 10);
  if (orientation === 'w') {
    return { col: fileIdx, row: 8 - rankNum };
  }
  return { col: 7 - fileIdx, row: rankNum - 1 };
}

function squareToSvgCenter(square: string, orientation: PieceColor): { x: number; y: number } | null {
  const pos = squareToGridPos(square, orientation);
  if (!pos) return null;
  return { x: pos.col * 100 + 50, y: pos.row * 100 + 50 };
}

const CUE_COLORS: Record<
  BoardArrow['color'],
  { stroke: string; fill: string; glow: string; bg: string; border: string; text: string }
> = {
  emerald: {
    stroke: '#34d399',
    fill: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
    bg: 'rgba(52, 211, 153, 0.32)',
    border: '#34d399',
    text: '#d1fae5',
  },
  amber: {
    stroke: '#f5b951',
    fill: '#f5b951',
    glow: 'rgba(245, 185, 81, 0.45)',
    bg: 'rgba(245, 185, 81, 0.34)',
    border: '#f5b951',
    text: '#fef3c7',
  },
  rose: {
    stroke: '#fb7185',
    fill: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.48)',
    bg: 'rgba(251, 113, 133, 0.34)',
    border: '#fb7185',
    text: '#ffe4e6',
  },
  sky: {
    stroke: '#38bdf8',
    fill: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    bg: 'rgba(56, 189, 248, 0.3)',
    border: '#38bdf8',
    text: '#e0f2fe',
  },
};

export interface ChessBoardProps {
  fen: string;
  orientation?: PieceColor;
  boardTheme?: BoardTheme;
  interactive?: boolean;
  allowedColor?: PieceColor;
  lastMove?: { from: string; to: string } | null;
  visualCues?: VisualCue | null;
  extraArrows?: BoardArrow[];
  extraHighlights?: BoardHighlight[];
  shake?: boolean;
  onMove?: (from: string, to: string, promotion?: string) => void;
  className?: string;
}

interface DragState {
  from: string;
  piece: PieceOnBoard;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isDragging: boolean;
  hoverSquare: string | null;
  wasAlreadySelected: boolean;
}

interface PendingPromotion {
  from: string;
  to: string;
  color: PieceColor;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'w',
  boardTheme = 'walnut',
  interactive = true,
  allowedColor,
  lastMove = null,
  visualCues = null,
  extraArrows = [],
  extraHighlights = [],
  shake = false,
  onMove,
  className = '',
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);

  const palette = BOARD_THEMES[boardTheme] ?? BOARD_THEMES.walnut;
  const pieces = useMemo(() => parseFenBoard(fen), [fen]);
  const turn = useMemo(() => getTurnFromFen(fen), [fen]);
  const activeColor = allowedColor ?? turn;

  const checkedSquare = useMemo(() => {
    try {
      return getCheckedKingSquare(fen);
    } catch {
      return null;
    }
  }, [fen]);

  // Reset selection & pending promotion whenever FEN changes
  useEffect(() => {
    setSelectedSquare(null);
    setDragState(null);
    setPendingPromotion(null);
  }, [fen]);

  const legalTargets = useMemo(() => {
    const source = dragState?.from ?? selectedSquare;
    if (!interactive || !source) return new Set<string>();
    try {
      return new Set(getLegalTargets(fen, source));
    } catch {
      return new Set<string>();
    }
  }, [fen, interactive, selectedSquare, dragState?.from]);

  const orderedFiles = useMemo(() => (orientation === 'w' ? [...FILES] : [...FILES].reverse()), [orientation]);
  const orderedRanks = useMemo(() => (orientation === 'w' ? [...RANKS] : [...RANKS].reverse()), [orientation]);

  const allArrows = useMemo(() => {
    const base = visualCues?.arrows ?? [];
    return [...base, ...extraArrows];
  }, [visualCues, extraArrows]);

  const highlightMap = useMemo(() => {
    const map = new Map<string, BoardHighlight['color']>();
    for (const h of visualCues?.highlights ?? []) {
      map.set(h.square, h.color);
    }
    for (const h of extraHighlights) {
      map.set(h.square, h.color);
    }
    return map;
  }, [visualCues, extraHighlights]);

  const commitMove = useCallback(
    (from: string, to: string) => {
      if (!onMove) return;
      const piece = pieces.get(from);
      let promo = false;
      try {
        promo = isPromotionMove(fen, from, to);
      } catch {
        promo = false;
      }
      if (promo && piece) {
        setPendingPromotion({ from, to, color: piece.color });
        setSelectedSquare(null);
        return;
      }
      setSelectedSquare(null);
      onMove(from, to);
    },
    [fen, onMove, pieces]
  );

  const getSquareFromPoint = useCallback(
    (clientX: number, clientY: number): string | null => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return null;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
      const col = Math.min(7, Math.max(0, Math.floor((x / rect.width) * 8)));
      const row = Math.min(7, Math.max(0, Math.floor((y / rect.height) * 8)));
      return `${orderedFiles[col]}${orderedRanks[row]}`;
    },
    [orderedFiles, orderedRanks]
  );

  const handleSquarePointerDown = useCallback(
    (square: string, e: React.PointerEvent<HTMLDivElement>) => {
      if (!interactive || pendingPromotion) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const piece = pieces.get(square);

      // If a square is already selected and user taps a legal target square -> move immediately
      if (selectedSquare && legalTargets.has(square)) {
        e.preventDefault();
        commitMove(selectedSquare, square);
        return;
      }

      // If user touches one of their own movable pieces
      if (piece && piece.color === activeColor && piece.color === turn) {
        e.preventDefault();
        try {
          boardRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors on synthetic events
        }

        const wasAlreadySelected = selectedSquare === square;
        setSelectedSquare(square);
        setDragState({
          from: square,
          piece,
          startX: e.clientX,
          startY: e.clientY,
          currentX: e.clientX,
          currentY: e.clientY,
          isDragging: false,
          hoverSquare: square,
          wasAlreadySelected,
        });
        return;
      }

      // Tapped empty / opponent non-target square -> clear selection
      setSelectedSquare(null);
    },
    [interactive, pendingPromotion, pieces, selectedSquare, legalTargets, commitMove, activeColor, turn]
  );

  const handleBoardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragState) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 5;
      const hoverSquare = getSquareFromPoint(e.clientX, e.clientY);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentX: e.clientX,
              currentY: e.clientY,
              isDragging: movedEnough,
              hoverSquare,
            }
          : null
      );
    },
    [dragState, getSquareFromPoint]
  );

  const handleBoardPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragState) return;
      const dropSquare = getSquareFromPoint(e.clientX, e.clientY);
      const { from, isDragging, wasAlreadySelected } = dragState;
      setDragState(null);

      if (isDragging) {
        if (dropSquare && dropSquare !== from) {
          let targets: string[] = [];
          try {
            targets = getLegalTargets(fen, from);
          } catch {
            targets = [];
          }
          if (targets.includes(dropSquare)) {
            commitMove(from, dropSquare);
            return;
          }
        }
        // Invalid or same-square drag -> clear selection
        setSelectedSquare(null);
      } else if (wasAlreadySelected) {
        // Simple tap on an already-selected piece toggles selection off
        setSelectedSquare(null);
      }
    },
    [dragState, getSquareFromPoint, fen, commitMove]
  );

  const handleBoardPointerCancel = useCallback(() => {
    setDragState(null);
  }, []);

  const handlePromotionPick = useCallback(
    (promoPiece: 'q' | 'r' | 'b' | 'n') => {
      if (!pendingPromotion || !onMove) return;
      const { from, to } = pendingPromotion;
      setPendingPromotion(null);
      onMove(from, to, promoPiece);
    },
    [pendingPromotion, onMove]
  );

  // Compute floating dragged piece coordinates relative to board box
  const dragOverlayPos = useMemo(() => {
    if (!dragState?.isDragging || !boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    return {
      x: dragState.currentX - rect.left,
      y: dragState.currentY - rect.top,
      size: rect.width / 8,
    };
  }, [dragState]);

  return (
    <div
      className={`relative w-full max-w-[min(94vw,540px)] mx-auto select-none ${
        shake ? 'animate-shake' : ''
      } ${className}`}
    >
      {/* Tactile outer wooden/slate frame */}
      <div
        className="relative rounded-2xl p-[6px] sm:p-2 shadow-[0_22px_50px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
        style={{ backgroundColor: palette.frame }}
      >
        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerCancel={handleBoardPointerCancel}
          className="relative aspect-square w-full overflow-hidden rounded-xl ring-1 ring-black/40"
          style={{ touchAction: 'none' }}
          role="grid"
          aria-label="Interactive chess board"
        >
          {/* 8x8 Square Grid */}
          <div className="grid h-full w-full grid-cols-8 grid-rows-8">
            {orderedRanks.map((rank, rowIdx) =>
              orderedFiles.map((file, colIdx) => {
                const square = `${file}${rank}`;
                const fileIndex = file.charCodeAt(0) - 97;
                const rankIndex = parseInt(rank, 10) - 1;
                const isLight = (fileIndex + rankIndex) % 2 === 1;
                const piece = pieces.get(square);

                const isLastMove = lastMove?.from === square || lastMove?.to === square;
                const isSelected = selectedSquare === square;
                const isLegalTarget = legalTargets.has(square);
                const isChecked = checkedSquare === square;
                const isDragOrigin = dragState?.isDragging && dragState.from === square;
                const isDragHover =
                  dragState?.isDragging && dragState.hoverSquare === square && isLegalTarget;
                const cueHighlight = highlightMap.get(square);
                const canInteractPiece =
                  interactive && piece && piece.color === activeColor && piece.color === turn;

                const showRankLabel = colIdx === 0;
                const showFileLabel = rowIdx === 7;

                return (
                  <div
                    key={square}
                    data-square={square}
                    onPointerDown={(e) => handleSquarePointerDown(square, e)}
                    className={`relative flex items-center justify-center ${
                      canInteractPiece
                        ? 'cursor-grab active:cursor-grabbing'
                        : isLegalTarget
                          ? 'cursor-pointer'
                          : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: isLight ? palette.light : palette.dark,
                      touchAction: 'none',
                    }}
                  >
                    {/* Last move tint */}
                    {isLastMove && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          backgroundColor: isLight ? palette.lastMoveLight : palette.lastMoveDark,
                        }}
                      />
                    )}

                    {/* Selected square glow */}
                    {isSelected && (
                      <div
                        className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-[#d4a259]"
                        style={{ backgroundColor: 'rgba(212, 162, 89, 0.36)' }}
                      />
                    )}

                    {/* Visual cue square highlight */}
                    {cueHighlight && (
                      <div
                        className="pointer-events-none absolute inset-[3%] rounded-[4px]"
                        style={{
                          backgroundColor: CUE_COLORS[cueHighlight].bg,
                          boxShadow: `inset 0 0 0 2.5px ${CUE_COLORS[cueHighlight].border}`,
                        }}
                      />
                    )}

                    {/* Checked king radial crimson warning */}
                    {isChecked && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle at center, rgba(244,63,94,0.88) 0%, rgba(225,29,72,0.55) 48%, rgba(190,18,60,0) 80%)',
                        }}
                      />
                    )}

                    {/* Drag hover target ring */}
                    {isDragHover && (
                      <div className="pointer-events-none absolute inset-[3%] rounded-md ring-3 ring-[#d4a259] bg-[#d4a259]/20" />
                    )}

                    {/* Coordinate labels */}
                    {showRankLabel && (
                      <span
                        className="pointer-events-none absolute left-[3px] top-[2px] font-mono-code text-[9px] sm:text-[10px] font-semibold leading-none select-none opacity-85"
                        style={{ color: isLight ? palette.lightCoord : palette.darkCoord }}
                      >
                        {rank}
                      </span>
                    )}
                    {showFileLabel && (
                      <span
                        className="pointer-events-none absolute bottom-[2px] right-[3px] font-mono-code text-[9px] sm:text-[10px] font-semibold leading-none select-none opacity-85"
                        style={{ color: isLight ? palette.lightCoord : palette.darkCoord }}
                      >
                        {file}
                      </span>
                    )}

                    {/* Piece SVG */}
                    {piece && (
                      <div
                        className={`relative z-10 h-[88%] w-[88%] transition-transform duration-150 ${
                          isDragOrigin ? 'opacity-20 scale-90' : 'opacity-100'
                        }`}
                      >
                        <PieceSvg color={piece.color} type={piece.type} />
                      </div>
                    )}

                    {/* Legal move indicators (dot for quiet move, corner ring for capture) */}
                    {isLegalTarget && !piece && (
                      <div className="pointer-events-none relative z-20 h-[28%] w-[28%] rounded-full bg-black/28 ring-1 ring-white/25" />
                    )}
                    {isLegalTarget && piece && (
                      <div className="pointer-events-none absolute inset-[5%] z-20 rounded-full border-[4px] sm:border-[5px] border-black/32 ring-1 ring-white/20" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* SVG Tactical Visualization Overlay (Arrows & Badges) */}
          {allArrows.length > 0 && (
            <svg
              viewBox="0 0 800 800"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                {(['emerald', 'amber', 'rose', 'sky'] as const).map((colorKey) => (
                  <marker
                    key={colorKey}
                    id={`arrowhead-${colorKey}`}
                    markerWidth="4.2"
                    markerHeight="4.2"
                    refX="2.75"
                    refY="2.1"
                    orient="auto"
                  >
                    <path d="M0.3,0.35 L3.8,2.1 L0.3,3.85 L1.05,2.1 Z" fill={CUE_COLORS[colorKey].fill} />
                  </marker>
                ))}
              </defs>

              {allArrows.map((arrow, idx) => {
                const start = squareToSvgCenter(arrow.from, orientation);
                const end = squareToSvgCenter(arrow.to, orientation);
                if (!start || !end) return null;
                if (start.x === end.x && start.y === end.y) return null;

                const themeColor = CUE_COLORS[arrow.color] ?? CUE_COLORS.amber;
                const dx = end.x - start.x;
                const dy = end.y - start.y;
                const len = Math.hypot(dx, dy);
                const ux = dx / len;
                const uy = dy / len;

                // Trim start & end slightly so arrow emerges cleanly from piece center and lands neatly on target
                const sx = start.x + ux * 16;
                const sy = start.y + uy * 16;
                const ex = end.x - ux * 22;
                const ey = end.y - uy * 22;

                // Detect Knight L-move for sleek curved trajectory
                const isKnightJump =
                  (Math.abs(dx) === 100 && Math.abs(dy) === 200) ||
                  (Math.abs(dx) === 200 && Math.abs(dy) === 100);

                let pathD = `M ${sx} ${sy} L ${ex} ${ey}`;
                let labelX = (start.x + end.x) / 2;
                let labelY = (start.y + end.y) / 2;

                if (isKnightJump) {
                  // Bend smoothly along the longer axis first
                  const cx = Math.abs(dx) > Math.abs(dy) ? end.x : start.x;
                  const cy = Math.abs(dx) > Math.abs(dy) ? start.y : end.y;
                  pathD = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;
                  labelX = 0.25 * sx + 0.5 * cx + 0.25 * ex;
                  labelY = 0.25 * sy + 0.5 * cy + 0.25 * ey;
                }

                return (
                  <g key={`${arrow.from}-${arrow.to}-${arrow.color}-${idx}`} opacity="0.92">
                    {/* Subtle dark halo for contrast across light/dark squares */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="rgba(10, 12, 18, 0.55)"
                      strokeWidth="17"
                      strokeLinecap="round"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={themeColor.stroke}
                      strokeWidth="11.5"
                      strokeLinecap="round"
                      markerEnd={`url(#arrowhead-${arrow.color})`}
                    />
                    {arrow.label && (
                      <g transform={`translate(${labelX}, ${labelY})`}>
                        <rect
                          x={-Math.max(28, arrow.label.length * 4.5 + 12)}
                          y={-13}
                          width={Math.max(56, arrow.label.length * 9 + 24)}
                          height={26}
                          rx={13}
                          fill="rgba(15, 18, 24, 0.92)"
                          stroke={themeColor.stroke}
                          strokeWidth="2.2"
                        />
                        <text
                          x="0"
                          y="4.5"
                          textAnchor="middle"
                          fill={themeColor.text}
                          fontSize="14.5"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {arrow.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Floating Dragged Piece */}
          {dragState?.isDragging && dragOverlayPos && (
            <div
              className="pointer-events-none absolute z-30"
              style={{
                width: `${dragOverlayPos.size * 1.18}px`,
                height: `${dragOverlayPos.size * 1.18}px`,
                left: `${dragOverlayPos.x}px`,
                top: `${dragOverlayPos.y}px`,
                transform: 'translate(-50%, -58%)',
                filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.6))',
              }}
            >
              <PieceSvg color={dragState.piece.color} type={dragState.piece.type} />
            </div>
          )}

          {/* Promotion Chooser Popover */}
          {pendingPromotion && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#0f1218]/75 backdrop-blur-[2px] p-4 animate-fade-up">
              <div className="study-card rounded-2xl p-4 sm:p-5 text-center max-w-[280px] w-full">
                <p className="font-serif-display text-base font-semibold text-[#f5f2eb] mb-1">
                  Promote Pawn
                </p>
                <p className="text-xs text-[#a1a8b8] mb-3.5">Choose your piece</p>
                <div className="grid grid-cols-4 gap-2">
                  {(['q', 'r', 'b', 'n'] as const).map((pType) => (
                    <button
                      key={pType}
                      type="button"
                      onClick={() => handlePromotionPick(pType)}
                      className="flex flex-col items-center justify-center min-h-[56px] rounded-xl bg-white/5 hover:bg-[#d4a259]/20 border border-white/10 hover:border-[#d4a259]/60 transition-colors p-1.5"
                      aria-label={`Promote to ${pType}`}
                    >
                      <div className="w-10 h-10">
                        <PieceSvg color={pendingPromotion.color} type={pType} />
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPendingPromotion(null)}
                  className="mt-3 w-full min-h-[40px] rounded-lg text-xs font-medium text-[#a1a8b8] hover:text-[#f5f2eb] hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChessBoard;
