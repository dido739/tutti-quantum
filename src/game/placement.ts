import { orientations } from './deck';
import { cornerKey, getNeighbors, posKey, samePos } from './hex';
import type { GridPosition, ParticleCard, PlacedCard } from './types';

/**
 * Placement rules from the rulebook:
 *  1. The first card can go anywhere.
 *  2. Every following card must be adjacent to a card already in the diagram
 *     and its line must meet the line of an existing card at a point (vertex).
 *  3. A cell holds one card and a point holds at most three line ends.
 */

export function isOccupied(position: GridPosition, diagram: readonly PlacedCard[]): boolean {
  return diagram.some(c => samePos(c.position, position));
}

export function isAdjacentToExisting(position: GridPosition, diagram: readonly PlacedCard[]): boolean {
  if (diagram.length === 0) return true;
  const occupied = new Set(diagram.map(c => posKey(c.position)));
  return getNeighbors(position).some(n => occupied.has(posKey(n)));
}

function endpointKeys(diagram: readonly PlacedCard[]): Set<string> {
  const keys = new Set<string>();
  diagram.forEach(card => card.lines.forEach(corner => keys.add(cornerKey(card.position, corner))));
  return keys;
}

const blockedCache = new WeakMap<readonly PlacedCard[], boolean>();

/**
 * True when no empty cell touches an open line end, i.e. the diagram cannot be
 * extended by connecting lines. In that rare case any adjacent cell is allowed
 * so the game never gets stuck.
 */
export function isDiagramBlocked(diagram: readonly PlacedCard[]): boolean {
  const cached = blockedCache.get(diagram);
  if (cached !== undefined) return cached;
  const ends = endpointKeys(diagram);
  const blocked =
    diagram.length > 0 &&
    !getCandidatePositions(diagram).some(p => [0, 1, 2, 3, 4, 5].some(c => ends.has(cornerKey(p, c))));
  blockedCache.set(diagram, blocked);
  return blocked;
}

export function isLegalPlacement(card: ParticleCard, position: GridPosition, diagram: readonly PlacedCard[]): boolean {
  if (isOccupied(position, diagram)) return false;
  if (diagram.length === 0) return true;
  if (!isAdjacentToExisting(position, diagram)) return false;
  if (isDiagramBlocked(diagram)) return true;
  const ends = endpointKeys(diagram);
  return card.lines.some(corner => ends.has(cornerKey(position, corner)));
}

/** Empty cells next to the diagram (or the origin for an empty diagram). */
export function getCandidatePositions(diagram: readonly PlacedCard[]): GridPosition[] {
  if (diagram.length === 0) return [{ q: 0, r: 0 }];
  const occupied = new Set(diagram.map(c => posKey(c.position)));
  const result = new Map<string, GridPosition>();
  diagram.forEach(card =>
    getNeighbors(card.position).forEach(n => {
      const key = posKey(n);
      if (!occupied.has(key)) result.set(key, n);
    }),
  );
  return [...result.values()];
}

/** All orientations of `card` that are legal at `position`. */
export function legalOrientations<T extends ParticleCard>(card: T, position: GridPosition, diagram: readonly PlacedCard[]): T[] {
  return orientations(card).filter(o => isLegalPlacement(o, position, diagram));
}

/** Cells where the card can be placed in at least one orientation. */
export function getLegalPositions(card: ParticleCard, diagram: readonly PlacedCard[]): GridPosition[] {
  return getCandidatePositions(diagram).filter(p => legalOrientations(card, p, diagram).length > 0);
}

/**
 * Pick the orientation to show when a player drops a card on a cell: keep the
 * current orientation if it is legal, otherwise the first legal one.
 */
export function autoOrientCardForPlacement<T extends ParticleCard>(
  card: T,
  position: GridPosition,
  diagram: readonly PlacedCard[],
): T | null {
  if (isLegalPlacement(card, position, diagram)) return card;
  const options = legalOrientations(card, position, diagram);
  if (options.length === 0) return null;
  // Prefer the orientation that keeps the arrow pointing the same way on screen.
  return options.find(o => o.rotation === card.rotation) ?? options[0];
}

export function placeCard(card: ParticleCard, position: GridPosition, diagram: readonly PlacedCard[]): PlacedCard[] {
  return [...diagram, { ...card, position }];
}

/** Every legal (orientation, position) pair for a card. */
export function enumeratePlacements<T extends ParticleCard>(
  card: T,
  diagram: readonly PlacedCard[],
): { card: T; position: GridPosition }[] {
  const moves: { card: T; position: GridPosition }[] = [];
  getCandidatePositions(diagram).forEach(position =>
    legalOrientations(card, position, diagram).forEach(o => moves.push({ card: o, position })),
  );
  return moves;
}
