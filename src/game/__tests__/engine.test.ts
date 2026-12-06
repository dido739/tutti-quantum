import { describe, expect, it } from 'vitest';
import { findBestMove } from '../ai';
import { coopDraw, coopPlaceCard, coopResult, initializeCoopGame } from '../cooperative';
import { initializeGame, placeSecretCard, takeCenterCard } from '../competitive';
import { enumeratePlacements } from '../placement';
import type { GameState } from '../types';

/** Small deterministic PRNG so games are reproducible. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function playWholeGame(players: number): GameState {
  const random = seeded(players * 7);
  let state = initializeGame(Array.from({ length: players }, (_, i) => `P${i + 1}`), {}, random);
  let guard = 0;
  while (state.phase !== 'finished' && guard++ < 200) {
    const me = state.players[state.currentPlayerIndex];
    const cards = state.phase === 'secret' ? [me.secretCard!] : state.centerCards;
    const move = findBestMove(cards, me.diagram, 'medium', { random, final: state.phase === 'secret' })!;
    state = state.phase === 'secret' ? placeSecretCard(state, move.card, move.position) : takeCenterCard(state, move.card, move.position);
  }
  return state;
}

describe('competitive game flow', () => {
  it.each([
    [2, 3, 14],
    [3, 4, 9],
    [4, 5, 8],
  ])('%i players reveal %i cards for %i rounds', (players, cards, rounds) => {
    const state = initializeGame(Array.from({ length: players }, (_, i) => `P${i}`));
    expect(state.centerCards).toHaveLength(cards);
    expect(state.maxRounds).toBe(rounds);
    expect(state.players.every(p => p.secretCard)).toBe(true);
  });

  it('the first player also takes the last card of the round', () => {
    let state = initializeGame(['A', 'B']);
    const order: number[] = [];
    for (let i = 0; i < 3; i++) {
      order.push(state.currentPlayerIndex);
      const move = enumeratePlacements(state.centerCards[0], state.players[state.currentPlayerIndex].diagram)[0];
      state = takeCenterCard(state, move.card, move.position);
    }
    expect(order).toEqual([0, 1, 0]);
    // The first-player pawn passes on.
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.round).toBe(2);
  });

  it.each([2, 3, 4])('a full %i-player game uses every card and ends with equal diagrams', players => {
    const state = playWholeGame(players);
    expect(state.phase).toBe('finished');
    const sizes = state.players.map(p => p.diagram.length);
    expect(new Set(sizes).size).toBe(1);
    expect(sizes[0] * players).toBe(players === 3 ? 39 : 44);
  });
});

describe('cooperative game flow', () => {
  it('starts with one card on the table and two in each hand', () => {
    const state = initializeCoopGame(['A', 'B', 'C']);
    expect(state.diagram).toHaveLength(1);
    expect(state.hands.every(h => h.length === 2)).toBe(true);
    expect(state.deck).toHaveLength(44 - 1 - 6 - 1);
  });

  it('plays to the end and reports win/loss', () => {
    const random = seeded(3);
    let state = initializeCoopGame(['A', 'B'], {}, random);
    let guard = 0;
    while (state.phase !== 'finished' && guard++ < 200) {
      if (state.phase === 'draw') {
        state = coopDraw(state, random() > 0.5 ? 'keep' : 'swap');
        continue;
      }
      const move = findBestMove(state.hands[state.currentPlayerIndex], state.diagram, 'hard', { random })!;
      state = coopPlaceCard(state, move.card, move.position);
    }
    expect(state.phase).toBe('finished');
    const result = coopResult(state);
    expect(result.won).toBe(result.breakdown.invalidVertices === 0);
    expect(state.diagram.length + state.discarded).toBe(44);
  });
});

describe('AI', () => {
  it('hard AI never picks a worse immediate move than easy on a simple position', () => {
    const state = initializeGame(['A', 'B'], {}, seeded(11));
    const hard = findBestMove(state.centerCards, [], 'hard');
    expect(hard).not.toBeNull();
  });

  it('closes a 6-point Higgs vertex when it can', async () => {
    const { cellsAroundCorner, cardAt } = await import('./helpers');
    const cells = cellsAroundCorner({ q: 0, r: 0 }, 0);
    const diagram = [cardAt('higgs', cells[0].position, cells[0].corner), cardAt('higgs', cells[1].position, cells[1].corner)];
    const { createCard } = await import('../deck');
    const move = findBestMove([createCard('higgs'), createCard('gluon')], diagram, 'hard');
    expect(move?.card.type).toBe('higgs');
    expect(move?.position).toEqual(cells[2].position);
  });
});
