import { useCallback, useMemo, useState } from 'react';
import {
  autoOrientCardForPlacement,
  getLegalPositions,
  legalOrientations,
  rotateCard,
  samePos,
  type GridPosition,
  type ParticleCard,
  type PlacedCard,
} from '@/game';

/**
 * UI state for placing one card: pick a card, pick a cell (the card is
 * auto-oriented so its line meets the diagram), optionally rotate between the
 * legal orientations, then confirm.
 */
export function usePlacement(diagram: readonly PlacedCard[]) {
  const [selected, setSelected] = useState<ParticleCard | null>(null);
  const [target, setTarget] = useState<GridPosition | null>(null);

  const legalCells = useMemo(() => (selected ? getLegalPositions(selected, diagram) : []), [selected, diagram]);

  const select = useCallback((card: ParticleCard | null) => {
    setSelected(prev => (prev && card && prev.id === card.id ? null : card));
    setTarget(null);
  }, []);

  const chooseCell = useCallback(
    (position: GridPosition) => {
      if (!selected) return;
      const oriented = autoOrientCardForPlacement(selected, position, diagram);
      if (!oriented) return;
      setSelected(oriented);
      setTarget(position);
    },
    [selected, diagram],
  );

  /** Rotate: on the board cycle through legal orientations, in hand rotate freely. */
  const rotate = useCallback(() => {
    if (!selected) return;
    if (!target) {
      setSelected(rotateCard(selected, 60));
      return;
    }
    const options = legalOrientations(selected, target, diagram);
    if (options.length <= 1) return;
    const idx = options.findIndex(o => o.lines[0] === selected.lines[0] && o.lines[1] === selected.lines[1]);
    setSelected(options[(idx + 1) % options.length]);
  }, [selected, target, diagram]);

  const reset = useCallback(() => {
    setSelected(null);
    setTarget(null);
  }, []);

  const confirm = useCallback((): { card: ParticleCard; position: GridPosition } | null => {
    if (!selected || !target) return null;
    const move = { card: selected, position: target };
    reset();
    return move;
  }, [selected, target, reset]);

  const canRotateOnBoard = !!(selected && target && legalOrientations(selected, target, diagram).length > 1);

  return {
    selected,
    target,
    legalCells,
    ghost: selected && target ? { card: selected, position: target } : null,
    isTarget: (p: GridPosition) => !!target && samePos(target, p),
    canRotateOnBoard,
    select,
    chooseCell,
    rotate,
    confirm,
    reset,
  };
}

export type PlacementState = ReturnType<typeof usePlacement>;
