import type { GridPosition } from './types';

/** Axial neighbour offsets, clockwise starting from the top-right. */
export const HEX_DIRECTIONS: readonly GridPosition[] = [
  { q: 1, r: -1 },
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
];

const SQRT3 = Math.sqrt(3);

export const posKey = (p: GridPosition): string => `${p.q},${p.r}`;

export const samePos = (a: GridPosition, b: GridPosition): boolean => a.q === b.q && a.r === b.r;

export const normalizeCorner = (corner: number): number => ((corner % 6) + 6) % 6;

export function getNeighbors(p: GridPosition): GridPosition[] {
  return HEX_DIRECTIONS.map(d => ({ q: p.q + d.q, r: p.r + d.r }));
}

/** Centre of a pointy-top hexagon with radius `size`. */
export function hexToPixel(p: GridPosition, size = 1): { x: number; y: number } {
  return { x: size * SQRT3 * (p.q + p.r / 2), y: size * 1.5 * p.r };
}

/** Corner `corner` (0 = top, clockwise) of the hexagon at `p`. */
export function cornerPoint(p: GridPosition, corner: number, size = 1): { x: number; y: number } {
  const c = hexToPixel(p, size);
  const angle = ((-90 + 60 * normalizeCorner(corner)) * Math.PI) / 180;
  return { x: c.x + size * Math.cos(angle), y: c.y + size * Math.sin(angle) };
}

const round = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? 0 : r;
};

/** Stable key identifying a corner point shared by up to three hexagons. */
export function cornerKey(p: GridPosition, corner: number): string {
  const { x, y } = cornerPoint(p, corner);
  return `${round(x)}:${round(y)}`;
}

/** Hex distance between two axial positions. */
export function hexDistance(a: GridPosition, b: GridPosition): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}
