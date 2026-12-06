/**
 * Ready-made diagrams used by the tutorial, the home page and the tests.
 */
import { isCharged } from './particles';
import { cornerKey, getNeighbors, normalizeCorner } from './hex';
import type { GridPosition, ParticleType, PlacedCard } from './types';
import type { VertexRule } from './particles';

let counter = 0;

/**
 * A card on `position` whose line touches `corner`. For charged particles
 * `arrow` says whether the arrow points into ('in') or out of that corner.
 */
export function cardAt(type: ParticleType, position: GridPosition, corner: number, arrow?: 'in' | 'out'): PlacedCard {
  counter += 1;
  const c = normalizeCorner(corner);
  const opposite = normalizeCorner(c + 3);
  // The arrow flows lines[0] -> lines[1]; 'in' at `corner` means lines[1] === corner.
  const lines = arrow === 'out' ? [c, opposite] : [opposite, c];
  return {
    id: `${type}-${counter}`,
    type,
    lines,
    arrowDirection: isCharged(type) ? 'in' : undefined,
    rotation: 0,
    position,
  };
}

/** The three (cell, corner) pairs that meet at corner `corner` of `origin`. */
export function cellsAroundCorner(origin: GridPosition, corner: number): { position: GridPosition; corner: number }[] {
  const key = cornerKey(origin, corner);
  const result = [{ position: origin, corner }];
  getNeighbors(origin).forEach(n => {
    for (let c = 0; c < 6; c++) {
      if (cornerKey(n, c) === key) result.push({ position: n, corner: c });
    }
  });
  return result;
}

/** Cards meeting at the top corner of (0,0). */
export function vertexOf(...ends: { type: ParticleType; arrow?: 'in' | 'out' }[]): PlacedCard[] {
  const cells = cellsAroundCorner({ q: 0, r: 0 }, 0);
  return ends.map((e, i) => cardAt(e.type, cells[i].position, cells[i].corner, e.arrow));
}

/** Example diagram for one of the seven valid vertices. */
export function vertexExample(rule: VertexRule): PlacedCard[] {
  let chargedSeen = 0;
  return vertexOf(
    ...rule.particles.map(type => {
      if (!isCharged(type)) return { type };
      chargedSeen += 1;
      return { type, arrow: chargedSeen === 1 ? ('in' as const) : ('out' as const) };
    }),
  );
}

/** Six cards around (0,0) whose lines form a closed hexagon (a loop). */
export function ringOf(type: ParticleType): PlacedCard[] {
  const center = { q: 0, r: 0 };
  const centreKeys = new Set([0, 1, 2, 3, 4, 5].map(c => cornerKey(center, c)));
  const ring = getNeighbors(center);
  const cornersOf = (p: GridPosition) => new Set([0, 1, 2, 3, 4, 5].map(k => cornerKey(p, k)));
  return ring.map((cell, i) => {
    const c = [0, 1, 2].find(k => !centreKeys.has(cornerKey(cell, k)) && !centreKeys.has(cornerKey(cell, k + 3)))!;
    // The arrow runs from the point shared with the previous card to the next one.
    const prev = cornersOf(ring[(i + 5) % 6]);
    const lines = prev.has(cornerKey(cell, c)) ? [c, c + 3] : [c + 3, c];
    return {
      id: `ring-${type}-${i}`,
      type,
      lines: lines.map(normalizeCorner),
      arrowDirection: isCharged(type) ? 'in' : undefined,
      rotation: 0,
      position: cell,
    };
  });
}

/** "Why atoms stay together": a photon between an electron and a quark (3 + 2 points). */
export const ATOM_DIAGRAM: PlacedCard[] = [
  { id: 'a-photon', type: 'photon', lines: [3, 0], rotation: 0, position: { q: 0, r: 0 } },
  { id: 'a-e1', type: 'electron', lines: [1, 4], arrowDirection: 'in', rotation: 0, position: { q: 1, r: -1 } },
  { id: 'a-e2', type: 'electron', lines: [2, 5], arrowDirection: 'in', rotation: 0, position: { q: 0, r: -1 } },
  { id: 'a-q1', type: 'quark', lines: [2, 5], arrowDirection: 'in', rotation: 0, position: { q: 0, r: 1 } },
  { id: 'a-q2', type: 'quark', lines: [1, 4], arrowDirection: 'in', rotation: 0, position: { q: -1, r: 1 } },
];
