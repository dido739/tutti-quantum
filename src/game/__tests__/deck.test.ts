import { describe, expect, it } from 'vitest';
import { arrowFlow, createCard, createDeck, normalizeCard, orientations, rotateCard, shuffleDeck } from '../deck';
import { DECK_SIZE } from '../particles';

describe('deck', () => {
  it('has the 44 official cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(44);
    expect(DECK_SIZE).toBe(44);
    const count = (t: string) => deck.filter(c => c.type === t).length;
    expect(count('quark')).toBe(13);
    expect(count('electron')).toBe(8);
    expect(count('gluon')).toBe(12);
    expect(count('photon')).toBe(7);
    expect(count('higgs')).toBe(4);
  });

  it('every card is a straight line between opposite corners', () => {
    createDeck().forEach(card => {
      expect((card.lines[1] - card.lines[0] + 6) % 6).toBe(3);
    });
  });

  it('shuffle keeps all cards and is deterministic with a seeded random', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const seeded = () => 0.42;
    expect(shuffleDeck(items, seeded)).toEqual(shuffleDeck(items, seeded));
    expect([...shuffleDeck(items)].sort()).toEqual(items);
  });

  it('rotating six times by 60° returns the same card', () => {
    const card = createCard('quark');
    let rotated = card;
    for (let i = 0; i < 6; i++) rotated = rotateCard(rotated, 60);
    expect(rotated.lines).toEqual(card.lines);
    expect(rotated.rotation).toBe(0);
  });

  it('rotating a charged card by 180° reverses the arrow on the board', () => {
    const card = createCard('electron');
    const flipped = rotateCard(card, 180);
    expect(arrowFlow(flipped)).toEqual({ from: arrowFlow(card).to, to: arrowFlow(card).from });
  });

  it('has 6 orientations for charged and 3 for neutral particles', () => {
    expect(orientations(createCard('quark'))).toHaveLength(6);
    expect(orientations(createCard('gluon'))).toHaveLength(3);
  });

  it('upgrades legacy cards from older saves', () => {
    const legacy = { id: 'x', type: 'antiquark' as never, lines: [0, 2, 4], rotation: 0 };
    const card = normalizeCard(legacy);
    expect(card.type).toBe('quark');
    expect(card.lines).toEqual([0, 3]);
  });
});
