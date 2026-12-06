import { describe, expect, it } from 'vitest';
import { calculateScore, cooperativeRating, findLoops, rankPlayers } from '../scoring';
import { findAllVertices, matchVertexRule, groupVertexEnds } from '../vertices';
import { cardAt, cellsAroundCorner, vertexOf } from './helpers';
import { ringOf } from '../examples';
import type { PlacedCard } from '../types';

describe('the seven valid vertices', () => {
  const cases = [
    { name: 'q q̄ γ', ends: [{ type: 'quark', arrow: 'in' }, { type: 'quark', arrow: 'out' }, { type: 'photon' }], points: 2 },
    { name: 'q q̄ g', ends: [{ type: 'quark', arrow: 'in' }, { type: 'quark', arrow: 'out' }, { type: 'gluon' }], points: 2 },
    { name: 'g g g', ends: [{ type: 'gluon' }, { type: 'gluon' }, { type: 'gluon' }], points: 2 },
    { name: 'q q̄ H', ends: [{ type: 'quark', arrow: 'in' }, { type: 'quark', arrow: 'out' }, { type: 'higgs' }], points: 3 },
    { name: 'e⁻ e⁺ γ', ends: [{ type: 'electron', arrow: 'in' }, { type: 'electron', arrow: 'out' }, { type: 'photon' }], points: 3 },
    { name: 'e⁻ e⁺ H', ends: [{ type: 'electron', arrow: 'in' }, { type: 'electron', arrow: 'out' }, { type: 'higgs' }], points: 4 },
    { name: 'H H H', ends: [{ type: 'higgs' }, { type: 'higgs' }, { type: 'higgs' }], points: 6 },
  ] as const;

  cases.forEach(({ name, ends, points }) => {
    it(`${name} scores ${points}`, () => {
      const diagram = vertexOf(...ends);
      const result = calculateScore(diagram);
      expect(result.score).toBe(points);
      expect(result.validVertices).toBe(1);
      expect(result.invalidVertices).toBe(0);
    });
  });
});

describe('invalid vertices', () => {
  it('arrows that do not continue make the vertex invalid', () => {
    const diagram = vertexOf({ type: 'quark', arrow: 'in' }, { type: 'quark', arrow: 'in' }, { type: 'gluon' });
    expect(calculateScore(diagram)).toMatchObject({ score: -1, invalidVertices: 1 });
  });

  it('a combination that does not exist in nature is −1', () => {
    const diagram = vertexOf({ type: 'electron', arrow: 'in' }, { type: 'photon' }, { type: 'gluon' });
    expect(calculateScore(diagram).score).toBe(-1);
  });

  it('mixing quarks and electrons is invalid', () => {
    const ends = groupVertexEnds(vertexOf({ type: 'quark', arrow: 'in' }, { type: 'electron', arrow: 'out' }, { type: 'photon' }));
    expect(matchVertexRule([...ends.values()].find(g => g.ends.length === 3)!.ends)).toBeNull();
  });
});

describe('incomplete vertices', () => {
  it('are not scored during the game', () => {
    const diagram = vertexOf({ type: 'quark', arrow: 'in' }, { type: 'gluon' });
    expect(calculateScore(diagram).score).toBe(0);
  });

  it('two different particles cost 1 point at the end of the game', () => {
    const diagram = vertexOf({ type: 'quark', arrow: 'in' }, { type: 'gluon' });
    expect(calculateScore(diagram, { final: true })).toMatchObject({ score: -1, invalidVertices: 1 });
  });

  it('two of the same particle are valid but worth 0', () => {
    const diagram = vertexOf({ type: 'photon' }, { type: 'photon' });
    expect(calculateScore(diagram, { final: true })).toMatchObject({ score: 0, invalidVertices: 0 });
  });

  it('single line ends are ignored', () => {
    const diagram = vertexOf({ type: 'higgs' });
    expect(calculateScore(diagram, { final: true }).score).toBe(0);
    expect(findAllVertices(diagram).every(v => v.status === 'ignored')).toBe(true);
  });
});

const ring = ringOf;

describe('loops (advanced scoring)', () => {
  it('finds a closed hexagon of six cards', () => {
    expect(findLoops(ring('gluon'))).toHaveLength(1);
  });

  it('a loop of the same neutral particle is valid and worth +2', () => {
    const diagram = ring('photon');
    expect(calculateScore(diagram, { advanced: true }).loops).toBe(1);
    expect(calculateScore(diagram, { advanced: true }).score).toBe(2);
    expect(calculateScore(diagram).score).toBe(0);
  });

  it('a charged loop needs arrows that go around in one direction', () => {
    const diagram = ring('electron');
    expect(calculateScore(diagram, { advanced: true, final: true }).invalidVertices).toBe(0);
    expect(calculateScore(diagram, { advanced: true }).loops).toBe(1);
  });

  it('breaking one vertex invalidates the loop', () => {
    const diagram = ring('photon');
    diagram[0] = { ...diagram[0], type: 'gluon' };
    expect(calculateScore(diagram, { advanced: true }).loops).toBe(0);
  });
});

describe('expert missions', () => {
  it('detects "why atoms stay together": a photon between an electron and a quark', () => {
    // Photon on (0,0) from top corner (0) to bottom corner (3).
    const top = cellsAroundCorner({ q: 0, r: 0 }, 0).slice(1);
    const bottom = cellsAroundCorner({ q: 0, r: 0 }, 3).slice(1);
    const photon = cardAt('photon', { q: 0, r: 0 }, 0);
    const diagram = [
      photon,
      cardAt('electron', top[0].position, top[0].corner, 'in'),
      cardAt('electron', top[1].position, top[1].corner, 'out'),
      cardAt('quark', bottom[0].position, bottom[0].corner, 'in'),
      cardAt('quark', bottom[1].position, bottom[1].corner, 'out'),
    ];
    const result = calculateScore(diagram, { expert: true });
    expect(result.missions.map(m => m.id)).toContain('atoms');
    expect(result.score).toBe(3 + 2 + 2);
  });
});

describe('ranking and ratings', () => {
  it('breaks ties with fewer invalid vertices', () => {
    const a = { name: 'A', diagram: vertexOf({ type: 'gluon' }, { type: 'gluon' }, { type: 'gluon' }) };
    const b = { name: 'B', diagram: [] as PlacedCard[] };
    const ranked = rankPlayers([b, a]);
    expect(ranked[0].name).toBe('A');
  });

  it('maps cooperative scores to the rulebook table', () => {
    expect(cooperativeRating(40).en).toMatch(/Nobel/);
    expect(cooperativeRating(10).en).toMatch(/careful/);
  });
});
