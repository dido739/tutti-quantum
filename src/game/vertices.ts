import { arrowFlow, normalizeType } from './deck';
import { cornerKey, cornerPoint } from './hex';
import { PARTICLES, VERTEX_RULES, type VertexRule } from './particles';
import type { PlacedCard, ParticleType, Vertex } from './types';

/** A card end touching a vertex, with the arrow orientation at that point. */
export interface VertexEnd {
  card: PlacedCard;
  type: ParticleType;
  /** For charged particles: does the arrow point into the vertex? */
  arrowIn?: boolean;
}

interface VertexGroup {
  key: string;
  point: { x: number; y: number };
  ends: VertexEnd[];
}

/** Groups the line ends of all cards by the board point they touch. */
export function groupVertexEnds(diagram: readonly PlacedCard[]): Map<string, VertexGroup> {
  const groups = new Map<string, VertexGroup>();
  diagram.forEach(card => {
    const type = normalizeType(card.type);
    const charged = PARTICLES[type].charged;
    const flow = charged ? arrowFlow(card) : null;
    card.lines.forEach(corner => {
      const key = cornerKey(card.position, corner);
      let group = groups.get(key);
      if (!group) {
        group = { key, point: cornerPoint(card.position, corner), ends: [] };
        groups.set(key, group);
      }
      group.ends.push({ card, type, arrowIn: flow ? flow.to === corner : undefined });
    });
  });
  return groups;
}

/** Charged particles at a vertex must come as a pair with one arrow in and one out. */
function chargedPairsAreConsistent(ends: readonly VertexEnd[]): boolean {
  const charged = ends.filter(e => e.arrowIn !== undefined);
  const byType = new Map<ParticleType, VertexEnd[]>();
  charged.forEach(e => byType.set(e.type, [...(byType.get(e.type) ?? []), e]));
  for (const group of byType.values()) {
    if (group.length !== 2) return false;
    if (group[0].arrowIn === group[1].arrowIn) return false;
  }
  return true;
}

const sortedTypes = (types: readonly ParticleType[]) => [...types].sort().join('|');

export function matchVertexRule(ends: readonly VertexEnd[]): VertexRule | null {
  if (ends.length !== 3) return null;
  if (!chargedPairsAreConsistent(ends)) return null;
  const key = sortedTypes(ends.map(e => e.type));
  return VERTEX_RULES.find(rule => sortedTypes(rule.particles) === key) ?? null;
}

/**
 * Evaluate the ends meeting at one point.
 * - 1 end: ignored.
 * - 2 ends (incomplete): valid only if both are the same particle (arrows continuing).
 * - 3 ends (complete): valid if it matches one of the seven official vertices.
 */
export function evaluateEnds(ends: readonly VertexEnd[]): Pick<Vertex, 'status' | 'points' | 'label'> {
  if (ends.length <= 1) return { status: 'ignored', points: 0 };
  if (ends.length === 2) {
    const same = ends[0].type === ends[1].type && chargedPairsAreConsistent(ends);
    return same ? { status: 'valid', points: 0 } : { status: 'invalid', points: -1 };
  }
  const rule = matchVertexRule(ends);
  return rule ? { status: 'valid', points: rule.points, label: rule.label } : { status: 'invalid', points: -1 };
}

export function findAllVertices(diagram: readonly PlacedCard[]): Vertex[] {
  return [...groupVertexEnds(diagram).values()].map(group => ({
    key: group.key,
    point: group.point,
    cards: group.ends.map(e => e.card),
    isComplete: group.ends.length === 3,
    ...evaluateEnds(group.ends),
  }));
}

/**
 * Could the two ends at an incomplete vertex still become a valid complete
 * vertex with a third card? Used by the AI to value open opportunities.
 */
export function canStillBecomeValid(ends: readonly VertexEnd[]): boolean {
  if (ends.length !== 2) return false;
  const [a, b] = ends;
  if (a.arrowIn !== undefined && b.arrowIn !== undefined && a.type === b.type && a.arrowIn === b.arrowIn) return false;
  return VERTEX_RULES.some(rule => {
    const remaining = [...rule.particles];
    for (const end of ends) {
      const idx = remaining.indexOf(end.type);
      if (idx === -1) return false;
      remaining.splice(idx, 1);
    }
    return true;
  });
}
