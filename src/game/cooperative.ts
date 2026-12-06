import { createDeck, type Random } from './deck';
import { placeCard } from './placement';
import { calculateScore, cooperativeRating } from './scoring';
import type { GameOptions, GridPosition, ParticleCard, PlacedCard, ScoreBreakdown } from './types';
import { DEFAULT_OPTIONS } from './competitive';

/**
 * Cooperative mode (rulebook "Cooperative mode"): all players build one shared
 * diagram. Each player holds 2 cards. After placing a card the player either
 *  - 'keep':  draws 1 card (hand back to 2) and discards the top card of the pile, or
 *  - 'swap':  discards the card left in hand and draws 2 new cards.
 * When the pile is empty this choice is skipped. The game ends when every hand
 * is empty; any invalid vertex means the team loses.
 */
export interface CoopState {
  mode: 'cooperative';
  playerNames: string[];
  hands: ParticleCard[][];
  deck: ParticleCard[];
  diagram: PlacedCard[];
  discarded: number;
  currentPlayerIndex: number;
  phase: 'place' | 'draw' | 'finished';
  options: GameOptions;
}

export type CoopDrawChoice = 'keep' | 'swap';

export function initializeCoopGame(
  playerNames: string[],
  options: Partial<GameOptions> = {},
  random: Random = Math.random,
): CoopState {
  const deck = createDeck(random);
  const first = deck.pop()!;
  const diagram: PlacedCard[] = [{ ...first, position: { q: 0, r: 0 } }];
  const hands = playerNames.map(() => deck.splice(-2));
  deck.pop(); // discard the next card without revealing it
  return {
    mode: 'cooperative',
    playerNames,
    hands,
    deck,
    diagram,
    discarded: 1,
    currentPlayerIndex: 0,
    phase: 'place',
    options: { ...DEFAULT_OPTIONS, ...options },
  };
}

function nextPlayer(state: CoopState): CoopState {
  const n = state.playerNames.length;
  for (let i = 1; i <= n; i++) {
    const idx = (state.currentPlayerIndex + i) % n;
    if (state.hands[idx].length > 0) return { ...state, currentPlayerIndex: idx, phase: 'place' };
  }
  return { ...state, phase: 'finished' };
}

export function coopPlaceCard(state: CoopState, card: ParticleCard, position: GridPosition): CoopState {
  if (state.phase !== 'place') return state;
  const hands = state.hands.map((h, i) => (i === state.currentPlayerIndex ? h.filter(c => c.id !== card.id) : h));
  const placed = { ...state, hands, diagram: placeCard(card, position, state.diagram) };
  return state.deck.length > 0 ? { ...placed, phase: 'draw' } : nextPlayer(placed);
}

export function coopDraw(state: CoopState, choice: CoopDrawChoice): CoopState {
  if (state.phase !== 'draw') return state;
  const deck = [...state.deck];
  let hand = [...state.hands[state.currentPlayerIndex]];
  let discarded = state.discarded;

  if (choice === 'keep') {
    hand = [...hand, ...deck.splice(-1)];
    if (deck.length > 0) {
      deck.pop();
      discarded += 1;
    }
  } else {
    discarded += hand.length;
    hand = deck.splice(-2);
  }

  const hands = state.hands.map((h, i) => (i === state.currentPlayerIndex ? hand : h));
  return nextPlayer({ ...state, deck, hands, discarded });
}

export interface CoopResult {
  breakdown: ScoreBreakdown;
  won: boolean;
  rating: ReturnType<typeof cooperativeRating>;
}

export function coopResult(state: CoopState): CoopResult {
  const breakdown = calculateScore(state.diagram, { ...state.options, final: true });
  return { breakdown, won: breakdown.invalidVertices === 0, rating: cooperativeRating(breakdown.score) };
}
