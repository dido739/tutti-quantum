import { memo, useId } from 'react';
import { arrowFlow, normalizeType, PARTICLES, type ParticleCard, type ParticleType } from '@/game';

/**
 * Original vector artwork for the particle cards, drawn from the card data so
 * the picture always matches what the game engine scores.
 *
 * The card is a pointy-top hexagon. At rotation 0 the particle line runs from
 * the top corner to the bottom corner. The half-rings at both ends become full
 * circles when three cards meet at a vertex, like on the printed cards.
 */

export const CARD_VIEW_W = 86.6; // √3 × 50
export const CARD_VIEW_H = 100;
const CX = CARD_VIEW_W / 2;
const HEX_POINTS = `${CX},0 ${CARD_VIEW_W},25 ${CARD_VIEW_W},75 ${CX},100 0,75 0,25`;

interface Style {
  from: string;
  to: string;
  line: string;
  ring: string;
  ringInner?: string;
  text: string;
}

const STYLES: Record<ParticleType, Style> = {
  quark: { from: 'hsl(var(--tq-blue))', to: 'hsl(var(--tq-sky))', line: 'hsl(242 49% 25%)', ring: 'hsl(242 49% 25%)', ringInner: 'hsl(var(--tq-sky))', text: 'hsl(242 49% 22%)' },
  electron: { from: 'hsl(var(--tq-coral))', to: 'hsl(var(--tq-pink))', line: 'hsl(355 70% 45%)', ring: 'hsl(355 70% 48%)', ringInner: 'hsl(var(--tq-pink))', text: 'hsl(355 70% 35%)' },
  gluon: { from: 'hsl(var(--tq-indigo))', to: 'hsl(242 49% 30%)', line: 'hsl(var(--tq-coral))', ring: 'hsl(var(--tq-coral))', text: 'hsl(var(--tq-coral))' },
  photon: { from: 'hsl(var(--tq-teal))', to: 'hsl(176 90% 30%)', line: 'hsl(var(--tq-yellow))', ring: 'hsl(var(--tq-yellow))', text: 'hsl(var(--tq-yellow))' },
  higgs: { from: 'hsl(var(--tq-yellow))', to: 'hsl(44 100% 52%)', line: 'hsl(var(--tq-indigo))', ring: 'hsl(var(--tq-indigo))', text: 'hsl(var(--tq-indigo))' },
};

function wave(amplitude: number, periods: number, y0 = 22, y1 = 78): string {
  const steps = 60;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = y0 + (y1 - y0) * t;
    const x = CX + amplitude * Math.sin(t * periods * 2 * Math.PI);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(' ');
}

/** Gluon "spring": a trochoid gives the classic loops. */
function coil(loops = 7, y0 = 24, y1 = 76): string {
  const steps = 160;
  const total = loops * 2 * Math.PI;
  const speed = (y1 - y0) / total;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * total;
    const x = CX + 5 * Math.sin(t);
    const y = y0 + speed * t + 3.6 * (1 - Math.cos(t));
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${Math.min(y, y1 + 3).toFixed(2)}`);
  }
  return pts.join(' ');
}

function ParticleLine({ type, style }: { type: ParticleType; style: Style }) {
  const stroke = { stroke: style.line, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const };
  const ends = (
    <>
      <line x1={CX} y1={10} x2={CX} y2={22} {...stroke} />
      <line x1={CX} y1={78} x2={CX} y2={90} {...stroke} />
    </>
  );
  switch (type) {
    case 'quark':
      return (
        <g>
          <line x1={CX} y1={10} x2={CX} y2={90} {...stroke} />
          {/* Triangle arrow, pointing along the flow (down) */}
          <path d={`M${CX - 7},42 L${CX + 7},42 L${CX},56 Z`} fill="none" stroke={style.line} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
      );
    case 'electron':
      return (
        <g>
          <line x1={CX} y1={10} x2={CX} y2={90} {...stroke} />
          <path d={`M${CX - 8},43 L${CX},53 L${CX + 8},43`} {...stroke} strokeLinejoin="round" />
          {/* little branches suggest the electron's charge field */}
          <path d={`M${CX},70 l-7,-7 M${CX},70 l7,-7 M${CX},30 l-7,-7 M${CX},30 l7,-7`} {...stroke} strokeWidth={1.2} opacity={0.6} />
        </g>
      );
    case 'photon':
      return (
        <g>
          {ends}
          <path d={wave(5, 5)} {...stroke} />
        </g>
      );
    case 'gluon':
      return (
        <g>
          {ends}
          <path d={coil()} {...stroke} strokeWidth={1.8} />
        </g>
      );
    case 'higgs':
      return <line x1={CX} y1={10} x2={CX} y2={90} {...stroke} strokeDasharray="5 4" />;
  }
}

export interface CardArtProps {
  card: Pick<ParticleCard, 'type' | 'lines' | 'arrowDirection'>;
  /** Width in px; height is derived from the hexagon ratio. */
  width?: number;
  className?: string;
  /** Hide the labels for tiny previews. */
  minimal?: boolean;
  title?: string;
  language?: 'en' | 'bg';
}

function CardArtImpl({ card, width = 120, className, minimal = false, title, language = 'en' }: CardArtProps) {
  const uid = useId().replace(/:/g, '');
  const type = normalizeType(card.type);
  const info = PARTICLES[type];
  const style = STYLES[type];
  const from = info.charged ? arrowFlow(card as ParticleCard).from : card.lines[0];
  const angle = from * 60;
  const height = (width * CARD_VIEW_H) / CARD_VIEW_W;
  const name = info.name[language].toUpperCase();
  const anti = info.antiSymbol;

  return (
    <svg
      viewBox={`0 0 ${CARD_VIEW_W} ${CARD_VIEW_H}`}
      width={width}
      height={height}
      className={className}
      role="img"
      aria-label={title ?? info.name[language]}
    >
      <defs>
        <clipPath id={`hex-${uid}`}>
          <polygon points={HEX_POINTS} />
        </clipPath>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={style.from} />
          <stop offset="100%" stopColor={style.to} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#hex-${uid})`}>
        <g transform={`rotate(${angle} ${CX} 50)`}>
          {/* oversized so the rotated gradient still covers the hexagon */}
          <rect x={-20} y={-10} width={CARD_VIEW_W + 40} height={120} fill={`url(#bg-${uid})`} />
          {/* half-rings at the two vertices */}
          {[0, 100].map(y => (
            <g key={y}>
              <circle cx={CX} cy={y} r={15} fill="none" stroke={style.ring} strokeWidth={6} />
              {style.ringInner && <circle cx={CX} cy={y} r={9.5} fill="none" stroke={style.ringInner} strokeWidth={3} />}
            </g>
          ))}
          <ParticleLine type={type} style={style} />
          {!minimal && (
            <g fill={style.text} fontFamily="Outfit, Inter, sans-serif" fontWeight={700}>
              <text x={CX - 19} y={30} fontSize={8} textAnchor="middle" textDecoration={anti === 'q̄' ? 'overline' : undefined}>
                {anti === 'q̄' ? 'q' : anti ?? info.symbol}
              </text>
              <text x={CX + 19} y={76} fontSize={8} textAnchor="middle">{info.symbol}</text>
              <text
                x={CARD_VIEW_W - 9}
                y={50}
                fontSize={4.6}
                letterSpacing={0.6}
                textAnchor="middle"
                transform={`rotate(90 ${CARD_VIEW_W - 9} 50)`}
                opacity={0.85}
              >
                {name}
              </text>
            </g>
          )}
        </g>
      </g>
      <polygon points={HEX_POINTS} fill="none" stroke="hsl(var(--shadow-color) / 0.12)" strokeWidth={0.8} />
    </svg>
  );
}

export const CardArt = memo(CardArtImpl);
