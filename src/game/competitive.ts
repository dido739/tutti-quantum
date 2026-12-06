import { createDeck, generateId, type Random } from './deck';
import { ROUND_TABLE } from './particles';
import { placeCard } from './placement';
import { calculateScore } from './scoring';
import type { GameOptions, GameState, GridPosition, ParticleCard, PlayerState } from './types';

export const DEFAULT_OPTIONS: GameOptions = { advanced: false, expert: false };

export interface PlayerSetup {
  name: string;
  isAI?: boolean;
}

/**
 * Competitive mode setup (rulebook "Setup"):
 * shuffle, remove cards for 3/4 players, deal one secret card each and reveal
 * the first set of cards in the centre.
 */
export function initializeGame(
  players: (string | PlayerSetup)[],
  options: Partial<GameOptions> = {},
  random: Random = Math.random,
): GameState {
  const setups = players.map(p => (typeof p === 'string' ? { name: p } : p));
  const table = ROUND_TABLE[setups.length] ?? ROUND_TABLE[2];
  const deck = createDeck(random).slice(table.discard);

  const playerStates: PlayerState[] = setups.map(setup => ({
    id: generateId(),
    name: setup.name,
    isAI: setup.isAI,
    diagram: [],
    secretCard: deck.pop() ?? null,
    score: 0,
    invalidVertices: 0,
  }));

  const centerCards = deck.splice(-table.cards).reverse();

  return {
    deck,
    centerCards,
    players: playerStates,
    currentPlayerIndex: 0,
    firstPlayerIndex: 0,
    turnInRound: 0,
    round: 1,
    maxRounds: table.rounds,
    phase: 'playing',
    mode: 'competitive',
    options: { ...DEFAULT_OPTIONS, ...options },
  };
}

function withScores(state: GameState, final = false): GameState {
  return {
    ...state,
    players: state.players.map(p => {
      const { score, invalidVertices } = calculateScore(p.diagram, { ...state.options, final });
      return { ...p, score, invalidVertices };
    }),
  };
}

/** Moves the turn on after a card was taken; opens new rounds and ends the game. */
export function advanceGame(state: GameState): GameState {
  const n = state.players.length;
  const turnInRound = state.turnInRound + 1;

  if (state.centerCards.length > 0) {
    return { ...state, turnInRound, currentPlayerIndex: (state.firstPlayerIndex + turnInRound) % n };
  }

  if (state.round >= state.maxRounds || state.deck.length === 0) {
    // All rounds played: everybody adds their secret card, starting with the first player.
    return { ...state, phase: 'secret', turnInRound: 0, currentPlayerIndex: firstWithSecret(state) };
  }

  const cardsPerRound = (ROUND_TABLE[n] ?? ROUND_TABLE[2]).cards;
  const deck = [...state.deck];
  const centerCards = deck.splice(-cardsPerRound).reverse();
  const firstPlayerIndex = (state.firstPlayerIndex + 1) % n;

  return {
    ...state,
    deck,
    centerCards,
    round: state.round + 1,
    firstPlayerIndex,
    currentPlayerIndex: firstPlayerIndex,
    turnInRound: 0,
  };
}

function firstWithSecret(state: GameState): number {
  const n = state.players.length;
  for (let i = 0; i < n; i++) {
    const idx = (state.firstPlayerIndex + i) % n;
    if (state.players[idx].secretCard) return idx;
  }
  return state.firstPlayerIndex;
}

/** Current player takes `card` (already oriented) from the centre and places it. */
export function takeCenterCard(state: GameState, card: ParticleCard, position: GridPosition): GameState {
  if (state.phase !== 'playing') return state;
  const players = state.players.map((p, i) =>
    i === state.currentPlayerIndex ? { ...p, diagram: placeCard(card, position, p.diagram) } : p,
  );
  const centerCards = state.centerCards.filter(c => c.id !== card.id);
  return withScores(advanceGame({ ...state, players, centerCards }));
}

/** Current player places their secret card; the game ends once all are placed. */
export function placeSecretCard(state: GameState, card: ParticleCard, position: GridPosition): GameState {
  if (state.phase !== 'secret') return state;
  const players = state.players.map((p, i) =>
    i === state.currentPlayerIndex ? { ...p, secretCard: null, diagram: placeCard(card, position, p.diagram) } : p,
  );
  const next = players.findIndex(p => p.secretCard);
  if (next === -1) {
    return withScores({ ...state, players, phase: 'finished' }, true);
  }
  return withScores({ ...state, players, currentPlayerIndex: next });
}

/** Rotate a card that is still in the centre (keeps UI state in one place). */
export function replaceCenterCard(state: GameState, card: ParticleCard): GameState {
  return { ...state, centerCards: state.centerCards.map(c => (c.id === card.id ? card : c)) };
}

export function currentPlayer(state: GameState): PlayerState {
  return state.players[state.currentPlayerIndex];
}
