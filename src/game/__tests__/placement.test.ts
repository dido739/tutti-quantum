import { describe, expect, it } from 'vitest';
import { createCard } from '../deck';
import {
  autoOrientCardForPlacement,
  getCandidatePositions,
  getLegalPositions,
  isLegalPlacement,
  legalOrientations,
  placeCard,
} from '../placement';
import { cardAt } from './helpers';

describe('placement rules', () => {
  it('the first card can go anywhere', () => {
    expect(isLegalPlacement(createCard('gluon'), { q: 5, r: -2 }, [])).toBe(true);
  });

  it('a card cannot go on an occupied cell', () => {
    const diagram = placeCard(createCard('gluon'), { q: 0, r: 0 }, []);
    expect(isLegalPlacement(createCard('gluon'), { q: 0, r: 0 }, diagram)).toBe(false);
  });

  it('a card must be adjacent to the diagram', () => {
    const diagram = placeCard(createCard('gluon'), { q: 0, r: 0 }, []);
    expect(isLegalPlacement(createCard('gluon'), { q: 3, r: 0 }, diagram)).toBe(false);
  });

  it('the new line must meet an existing line at a vertex', () => {
    // Vertical card on (0,0): its ends are the top and bottom corners.
    const diagram = [cardAt('gluon', { q: 0, r: 0 }, 0)];
    // The right neighbour (1,0) shares the top-right / bottom-right corners only.
    expect(getLegalPositions(createCard('gluon'), diagram)).not.toContainEqual({ q: 1, r: 0 });
    // The top-right neighbour (1,-1) touches the top corner.
    const options = legalOrientations(createCard('gluon'), { q: 1, r: -1 }, diagram);
    expect(options).toHaveLength(1);
  });

  it('four cells can extend a single straight card', () => {
    const diagram = [cardAt('photon', { q: 0, r: 0 }, 0)];
    expect(getCandidatePositions(diagram)).toHaveLength(6);
    expect(getLegalPositions(createCard('photon'), diagram)).toHaveLength(4);
  });

  it('auto-orients a card dropped on a legal cell', () => {
    const diagram = [cardAt('gluon', { q: 0, r: 0 }, 0)];
    const oriented = autoOrientCardForPlacement(createCard('gluon'), { q: 1, r: -1 }, diagram);
    expect(oriented).not.toBeNull();
    expect(isLegalPlacement(oriented!, { q: 1, r: -1 }, diagram)).toBe(true);
  });
});
