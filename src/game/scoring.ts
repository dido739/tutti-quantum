import { normalizeType } from './deck';
import { cornerKey } from './hex';
import { COOP_RATINGS } from './particles';
import { findAllVertices } from './vertices';
import type {
  MissionId,
  MissionResult,
  PlacedCard,
  PlayerState,
  ScoreBreakdown,
  ScoringOptions,
  Vertex,
} from './types';

export const LOOP_BONUS = 2;

export const MISSION_POINTS: Record<MissionId, number> = {
  atoms: 2,
  blueSky: 2,
  nobel2004: 3,
  higgsDiscovery: 4,
};

/** Board-point keys of both ends of a card. */
function cardEnds(card: PlacedCard): [string, string] {
  return [cornerKey(card.position, card.lines[0]), cornerKey(card.position, card.lines[1])];
}

/**
 * Finds every closed loop of exactly 6 cards (a hexagon) in the diagram.
 * The diagram is treated as a graph: vertices are points, cards are edges.
 * Returns each loop once, as the list of its cards.
 */
export function findLoops(diagram: readonly PlacedCard[]): PlacedCard[][] {
  const adjacency = new Map<string, { card: PlacedCard; other: string }[]>();
  diagram.forEach(card => {
    const [a, b] = cardEnds(card);
    adjacency.set(a, [...(adjacency.get(a) ?? []), { card, other: b }]);
    adjacency.set(b, [...(adjacency.get(b) ?? []), { card, other: a }]);
  });

  const seen = new Set<string>();
  const loops: PlacedCard[][] = [];

  const walk = (start: string, current: string, path: PlacedCard[], visited: Set<string>) => {
    if (path.length === 6) {
      if (current === start) {
        const id = path.map(c => c.id).sort().join('|');
        if (!seen.has(id)) {
          seen.add(id);
          loops.push([...path]);
        }
      }
      return;
    }
    for (const { card, other } of adjacency.get(current) ?? []) {
      if (path.includes(card)) continue;
      if (other !== start && visited.has(other)) continue;
      if (other === start && path.length !== 5) continue;
      visited.add(other);
      path.push(card);
      walk(start, other, path, visited);
      path.pop();
      visited.delete(other);
    }
  };

  adjacency.forEach((_, start) => walk(start, start, [], new Set([start])));
  return loops;
}

function loopVertices(loop: readonly PlacedCard[], byKey: Map<string, Vertex>): Vertex[] {
  const keys = new Set(loop.flatMap(cardEnds));
  return [...keys].map(k => byKey.get(k)).filter((v): v is Vertex => Boolean(v));
}

/** A loop counts if all six of its vertices are valid (complete or not). */
function isValidLoop(loop: readonly PlacedCard[], byKey: Map<string, Vertex>): boolean {
  return loopVertices(loop, byKey).every(v => v.status === 'valid');
}

/** Expert scoring: detect the four physics sub-diagrams from the rules. */
export function findMissions(diagram: readonly PlacedCard[], vertices: readonly Vertex[]): MissionResult[] {
  const byKey = new Map(vertices.map(v => [v.key, v]));
  const endLabels = (card: PlacedCard) => cardEnds(card).map(k => byKey.get(k)?.label);
  const found = new Set<MissionId>();

  diagram.forEach(card => {
    const type = normalizeType(card.type);
    const [a, b] = endLabels(card);
    // 1. Why atoms stay together: a photon exchanged between an electron and a quark.
    if (type === 'photon' && ((a === 'e⁻ e⁺ γ' && b === 'q q̄ γ') || (a === 'q q̄ γ' && b === 'e⁻ e⁺ γ'))) {
      found.add('atoms');
    }
    // 2. The blue sky: a quark absorbs a photon and emits another one.
    if (type === 'quark' && a === 'q q̄ γ' && b === 'q q̄ γ') {
      found.add('blueSky');
    }
  });

  findLoops(diagram).forEach(loop => {
    const vs = loopVertices(loop, byKey);
    if (!vs.every(v => v.isComplete && v.status === 'valid')) return;
    const types = loop.map(c => normalizeType(c.type));
    // 3. Nobel Prize 2004: a closed loop of quarks and gluons (asymptotic freedom).
    if (types.every(t => t === 'quark' || t === 'gluon') && types.includes('gluon')) {
      found.add('nobel2004');
    }
    // 4. Discovery of the Higgs boson: Higgs → electron loop → two photons.
    if (types.every(t => t === 'electron')) {
      const higgs = vs.filter(v => v.label === 'e⁻ e⁺ H').length;
      const photons = vs.filter(v => v.label === 'e⁻ e⁺ γ').length;
      if (higgs >= 1 && photons >= 2) found.add('higgsDiscovery');
    }
  });

  return [...found].map(id => ({ id, points: MISSION_POINTS[id] }));
}

/**
 * Score a diagram.
 * During the game only complete vertices are scored (tokens are placed as soon
 * as a third card closes a vertex). At the end (`final`) incomplete vertices
 * with two different particles also cost 1 point.
 */
export function calculateScore(diagram: readonly PlacedCard[], options: ScoringOptions = {}): ScoreBreakdown {
  const vertices = findAllVertices(diagram);
  const result: ScoreBreakdown = {
    score: 0,
    validVertices: 0,
    invalidVertices: 0,
    loops: 0,
    missions: [],
    vertexValues: { 2: 0, 3: 0, 4: 0, 6: 0 },
  };

  vertices.forEach(v => {
    if (!v.isComplete && !options.final) return;
    if (v.status === 'valid' && v.isComplete) {
      result.validVertices += 1;
      result.score += v.points;
      result.vertexValues[v.points as 2 | 3 | 4 | 6] += 1;
    } else if (v.status === 'invalid') {
      result.invalidVertices += 1;
      result.score -= 1;
    }
  });

  if (options.advanced) {
    const byKey = new Map(vertices.map(v => [v.key, v]));
    result.loops = findLoops(diagram).filter(loop => isValidLoop(loop, byKey)).length;
    result.score += result.loops * LOOP_BONUS;
  }

  if (options.expert) {
    result.missions = findMissions(diagram, vertices);
    result.score += result.missions.reduce((s, m) => s + m.points, 0);
  }

  return result;
}

/**
 * Official tie-breakers: most points, then fewest invalid vertices, then most
 * 6-point vertices, then 4, 3 and finally 2-point vertices.
 */
export function rankPlayers<T extends Pick<PlayerState, 'diagram'>>(
  players: readonly T[],
  options: ScoringOptions = {},
): (T & { breakdown: ScoreBreakdown })[] {
  return players
    .map(p => ({ ...p, breakdown: calculateScore(p.diagram, { ...options, final: true }) }))
    .sort((a, b) => {
      const x = a.breakdown;
      const y = b.breakdown;
      return (
        y.score - x.score ||
        x.invalidVertices - y.invalidVertices ||
        y.vertexValues[6] - x.vertexValues[6] ||
        y.vertexValues[4] - x.vertexValues[4] ||
        y.vertexValues[3] - x.vertexValues[3] ||
        y.vertexValues[2] - x.vertexValues[2]
      );
    });
}

export function cooperativeRating(score: number): (typeof COOP_RATINGS)[number] {
  return COOP_RATINGS.find(r => score >= r.min) ?? COOP_RATINGS[COOP_RATINGS.length - 1];
}
