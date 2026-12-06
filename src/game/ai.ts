import { createCard, normalizeType } from './deck';
import { PARTICLES, PARTICLE_TYPES } from './particles';
import { enumeratePlacements } from './placement';
import { calculateScore } from './scoring';
import { canStillBecomeValid, evaluateEnds, groupVertexEnds } from './vertices';
import type { GameOptions, GridPosition, ParticleCard, ParticleType, PlacedCard } from './types';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface AIMove {
  card: ParticleCard;
  position: GridPosition;
  /** Heuristic value of the diagram after the move. */
  expectedScore: number;
}

export interface AIContext {
  options?: Partial<GameOptions>;
  /** Cards the AI has not seen yet (deck + hidden cards). Used by 'hard'. */
  unseenCounts?: Partial<Record<ParticleType, number>>;
  /** Score as at the end of the game (used for the secret card). */
  final?: boolean;
  random?: () => number;
}

/**
 * Heuristic evaluation of a diagram:
 *  - complete vertices are worth their real points (−1 when invalid);
 *  - an open pair of different particles that can still be completed costs
 *    a little (it is a risk), one that can never be fixed costs the full point;
 *  - an open pair that can still become a valid vertex is a small bonus
 *    (it is an opportunity for the next cards);
 *  - loops and expert missions are added when those rules are enabled.
 */
export function evaluateDiagram(diagram: readonly PlacedCard[], context: AIContext = {}): number {
  let value = 0;
  groupVertexEnds(diagram).forEach(({ ends }) => {
    if (ends.length === 3) {
      value += evaluateEnds(ends).points;
    } else if (ends.length === 2) {
      const sameParticle = ends[0].type === ends[1].type && (ends[0].arrowIn === undefined || ends[0].arrowIn !== ends[1].arrowIn);
      const open = canStillBecomeValid(ends);
      if (context.final) value += sameParticle ? 0 : -1;
      else if (sameParticle) value += open ? 0.35 : 0;
      else value += open ? -0.3 : -1;
    }
  });
  const { advanced, expert } = context.options ?? {};
  if (advanced || expert) {
    const extra = calculateScore(diagram, { advanced, expert });
    value += extra.loops * 2 + extra.missions.reduce((s, m) => s + m.points, 0);
  }
  return value;
}

function allMoves(cards: readonly ParticleCard[], diagram: readonly PlacedCard[]) {
  return cards.flatMap(card => enumeratePlacements(card, diagram));
}

function scoreMoves(cards: readonly ParticleCard[], diagram: readonly PlacedCard[], context: AIContext): AIMove[] {
  return allMoves(cards, diagram)
    .map(m => ({ ...m, expectedScore: evaluateDiagram([...diagram, { ...m.card, position: m.position }], context) }))
    .sort((a, b) => b.expectedScore - a.expectedScore);
}

/** Default unseen distribution: full deck minus cards already on the table. */
function defaultUnseen(diagram: readonly PlacedCard[]): Record<ParticleType, number> {
  const counts = Object.fromEntries(PARTICLE_TYPES.map(t => [t, PARTICLES[t].count])) as Record<ParticleType, number>;
  diagram.forEach(c => {
    const t = normalizeType(c.type);
    counts[t] = Math.max(0, counts[t] - 1);
  });
  return counts;
}

/**
 * Depth-2 expectimax: for each promising move, estimate the best value we can
 * reach with the next card, averaged over the probability of each particle type.
 */
function lookahead(moves: AIMove[], diagram: readonly PlacedCard[], context: AIContext): AIMove[] {
  const counts = { ...defaultUnseen(diagram), ...(context.unseenCounts ?? {}) };
  const total = PARTICLE_TYPES.reduce((s, t) => s + (counts[t] ?? 0), 0);
  if (total === 0) return moves;

  const candidates = moves.slice(0, 8);
  return candidates
    .map(move => {
      const after = [...diagram, { ...move.card, position: move.position }];
      let expected = 0;
      PARTICLE_TYPES.forEach(type => {
        const p = (counts[type] ?? 0) / total;
        if (p === 0) return;
        const best = scoreMoves([createCard(type, `look-${type}`)], after, context)[0];
        expected += p * (best ? best.expectedScore : move.expectedScore);
      });
      // Blend: the immediate value is certain, the follow-up only expected.
      return { ...move, expectedScore: 0.5 * move.expectedScore + 0.5 * expected };
    })
    .sort((a, b) => b.expectedScore - a.expectedScore);
}

export function findBestMove(
  availableCards: readonly ParticleCard[],
  diagram: readonly PlacedCard[],
  difficulty: AIDifficulty,
  context: AIContext = {},
): AIMove | null {
  const random = context.random ?? Math.random;
  const moves = scoreMoves(availableCards, diagram, context);
  if (moves.length === 0) return null;

  switch (difficulty) {
    case 'easy':
      return moves[Math.floor(random() * moves.length)];
    case 'medium': {
      const top = moves.slice(0, Math.min(3, moves.length));
      return top[Math.floor(random() * top.length)];
    }
    case 'hard':
    default:
      return context.final ? moves[0] : lookahead(moves, diagram, context)[0];
  }
}

export function getAIName(difficulty: AIDifficulty): string {
  return { easy: 'Electron Bot', medium: 'Gluon AI', hard: 'Higgs Master' }[difficulty] ?? 'AI Opponent';
}
