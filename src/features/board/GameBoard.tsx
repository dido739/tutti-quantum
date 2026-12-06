import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { findAllVertices, hexToPixel, posKey, type GridPosition, type ParticleCard, type PlacedCard } from '@/game';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { CardArt } from '@/features/cards/CardArt';

const SQRT3 = Math.sqrt(3);
const PADDING = 12;

export interface GameBoardProps {
  diagram: readonly PlacedCard[];
  /** Empty cells the selected card may be placed on. */
  legalCells?: readonly GridPosition[];
  onCellClick?: (position: GridPosition) => void;
  /** Preview of the card about to be placed. */
  ghost?: { card: ParticleCard; position: GridPosition } | null;
  /** Hexagon radius in px. */
  cellSize?: number;
  showVertices?: boolean;
  /** End-of-game view: incomplete mixed vertices count as invalid. */
  final?: boolean;
  className?: string;
  /** Minimum board height in px (keeps layouts from jumping). */
  minHeight?: number;
}

/**
 * Renders a player's Feynman diagram on the hexagonal grid together with
 * the cells where the selected card can go and a marker on every vertex.
 */
export function GameBoard({
  diagram,
  legalCells = [],
  onCellClick,
  ghost,
  cellSize = 46,
  showVertices = true,
  final = false,
  className,
  minHeight = 220,
}: GameBoardProps) {
  const { tr, language } = useI18n();
  const w = SQRT3 * cellSize;
  const h = 2 * cellSize;

  const shown = useMemo(() => (ghost ? [...diagram, { ...ghost.card, position: ghost.position }] : diagram), [diagram, ghost]);
  const vertices = useMemo(() => (showVertices ? findAllVertices(shown) : []), [shown, showVertices]);

  const layout = useMemo(() => {
    const cells = [...shown.map(c => c.position), ...legalCells];
    if (cells.length === 0) cells.push({ q: 0, r: 0 });
    const pts = cells.map(p => hexToPixel(p, cellSize));
    const minX = Math.min(...pts.map(p => p.x)) - w / 2 - PADDING;
    const maxX = Math.max(...pts.map(p => p.x)) + w / 2 + PADDING;
    const minY = Math.min(...pts.map(p => p.y)) - h / 2 - PADDING;
    const maxY = Math.max(...pts.map(p => p.y)) + h / 2 + PADDING;
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  }, [shown, legalCells, cellSize, w, h]);

  const place = (p: GridPosition) => {
    const { x, y } = hexToPixel(p, cellSize);
    return { left: x - w / 2 - layout.minX, top: y - h / 2 - layout.minY, width: w, height: h };
  };

  const ghostKey = ghost ? posKey(ghost.position) : null;

  return (
    <div className={cn('tq-board overflow-auto rounded-2xl border', className)} style={{ minHeight }}>
      <div className="mx-auto" style={{ width: layout.width, minHeight: Math.max(layout.height, minHeight - 2) }}>
        <div className="relative" style={{ width: layout.width, height: layout.height, marginTop: Math.max(0, (minHeight - 2 - layout.height) / 2) }}>
          {legalCells.map(p => {
            const key = posKey(p);
            if (key === ghostKey) return null;
            return (
              <button
                key={`cell-${key}`}
                type="button"
                onClick={() => onCellClick?.(p)}
                className="group absolute flex items-center justify-center"
                style={place(p)}
                aria-label={tr('Place card here', 'Постави картата тук')}
              >
                <svg viewBox="0 0 86.6 100" className="absolute inset-0 h-full w-full">
                  <polygon
                    points="43.3,3 83.6,26.5 83.6,73.5 43.3,97 3,73.5 3,26.5"
                    className="fill-primary/5 stroke-primary/50 transition-colors group-hover:fill-primary/20"
                    strokeWidth={2}
                    strokeDasharray="6 5"
                  />
                </svg>
                <Plus className="relative h-5 w-5 text-primary/70 group-hover:text-primary" />
              </button>
            );
          })}

          {shown.map(card => {
            const isGhost = ghost && card.id === ghost.card.id && posKey(card.position) === ghostKey;
            return (
              <div
                key={`card-${card.id}`}
                className={cn('absolute', isGhost ? 'animate-pulse opacity-80' : 'animate-card-drop')}
                style={place(card.position)}
                onClick={isGhost ? () => onCellClick?.(card.position) : undefined}
              >
                <CardArt card={card} width={w} language={language} minimal={cellSize < 34} />
              </div>
            );
          })}

          {showVertices && (
            <svg className="pointer-events-none absolute inset-0" width={layout.width} height={layout.height}>
              {vertices.map(v => {
                const x = v.point.x * cellSize - layout.minX;
                const y = v.point.y * cellSize - layout.minY;
                if (v.isComplete) {
                  const good = v.status === 'valid';
                  return (
                    <g key={v.key} className="animate-vertex-pop">
                      <title>{good ? `${v.label}: +${v.points}` : tr('Invalid vertex: −1', 'Невалиден връх: −1')}</title>
                      <circle cx={x} cy={y} r={11} className={good ? 'fill-card stroke-success' : 'fill-destructive stroke-card'} strokeWidth={2.5} />
                      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={800} className={good ? 'fill-success' : 'fill-destructive-foreground'}>
                        {good ? `+${v.points}` : '−1'}
                      </text>
                    </g>
                  );
                }
                if (v.cards.length === 2 && v.status === 'invalid') {
                  return (
                    <g key={v.key}>
                      <title>
                        {final
                          ? tr('Incomplete invalid vertex: −1', 'Незавършен невалиден връх: −1')
                          : tr('Two different particles: complete this vertex or lose 1 point at the end', 'Две различни частици: завърши върха или губиш 1 точка в края')}
                      </title>
                      <circle cx={x} cy={y} r={final ? 9 : 6} className={final ? 'fill-destructive' : 'fill-amber-400 stroke-card'} strokeWidth={2} />
                      {final && (
                        <text x={x} y={y + 3.5} textAnchor="middle" fontSize={9} fontWeight={800} className="fill-destructive-foreground">−1</text>
                      )}
                    </g>
                  );
                }
                return null;
              })}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
