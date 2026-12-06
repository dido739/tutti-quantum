import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  findBestMove,
  initializeGame,
  normalizeType,
  PARTICLE_TYPES,
  placeSecretCard,
  rankPlayers,
  takeCenterCard,
  type AIDifficulty,
  type GameOptions,
  type GameState,
  type GridPosition,
  type ParticleCard,
  type ParticleType,
  type PlayerSetup,
} from '@/game';

const AI_DELAY_MS = 900;

/** Card types the AI cannot see: the draw pile and the other players' secret cards. */
function unseenCounts(state: GameState, me: number): Record<ParticleType, number> {
  const counts = Object.fromEntries(PARTICLE_TYPES.map(t => [t, 0])) as Record<ParticleType, number>;
  state.deck.forEach(c => (counts[normalizeType(c.type)] += 1));
  state.players.forEach((p, i) => {
    if (i !== me && p.secretCard) counts[normalizeType(p.secretCard.type)] += 1;
  });
  return counts;
}

/**
 * Local competitive game (hot-seat and/or AI opponents).
 * Keeps the React side thin: all rules live in the pure `@/game` engine.
 */
export function useCompetitiveGame(aiDifficulty: AIDifficulty = 'medium') {
  const [state, setState] = useState<GameState | null>(null);

  const start = useCallback((players: PlayerSetup[], options: GameOptions) => {
    setState(initializeGame(players, options));
  }, []);

  const reset = useCallback(() => setState(null), []);

  const play = useCallback((card: ParticleCard, position: GridPosition) => {
    setState(s => {
      if (!s) return s;
      return s.phase === 'secret' ? placeSecretCard(s, card, position) : takeCenterCard(s, card, position);
    });
  }, []);

  const current = state ? state.players[state.currentPlayerIndex] : null;
  const isAITurn = !!(state && state.phase !== 'finished' && current?.isAI);

  // Let AI players move after a short pause so humans can follow.
  useEffect(() => {
    if (!state || !isAITurn || !current) return;
    const timer = window.setTimeout(() => {
      const cards = state.phase === 'secret' ? (current.secretCard ? [current.secretCard] : []) : state.centerCards;
      const move = findBestMove(cards, current.diagram, aiDifficulty, {
        options: state.options,
        unseenCounts: unseenCounts(state, state.currentPlayerIndex),
        final: state.phase === 'secret',
      });
      if (move) play(move.card, move.position);
    }, AI_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state, isAITurn, current, aiDifficulty, play]);

  const ranking = useMemo(
    () => (state?.phase === 'finished' ? rankPlayers(state.players, state.options) : []),
    [state],
  );

  /** Cards the current player may choose from in this phase. */
  const choices: ParticleCard[] = !state || !current
    ? []
    : state.phase === 'secret'
      ? current.secretCard
        ? [current.secretCard]
        : []
      : state.centerCards;

  return { state, current, choices, isAITurn, ranking, start, play, reset };
}
