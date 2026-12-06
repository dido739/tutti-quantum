import { describe, expect, it } from 'vitest';
import { ATOM_DIAGRAM, ringOf, vertexExample } from '../examples';
import { VERTEX_RULES } from '../particles';
import { calculateScore } from '../scoring';

describe('tutorial examples', () => {
  it.each(VERTEX_RULES.map(r => [r.label, r] as const))('%s example is valid', (_, rule) => {
    expect(calculateScore(vertexExample(rule)).score).toBe(rule.points);
  });

  it('the atom diagram is valid and completes the "atoms" mission', () => {
    const result = calculateScore(ATOM_DIAGRAM, { final: true, expert: true });
    expect(result.invalidVertices).toBe(0);
    expect(result.missions.map(m => m.id)).toEqual(['atoms']);
    expect(result.score).toBe(7);
  });

  it.each(['photon', 'gluon', 'higgs', 'electron', 'quark'] as const)('a %s ring is a valid loop', type => {
    const result = calculateScore(ringOf(type), { advanced: true, final: true });
    expect(result.loops).toBe(1);
    expect(result.invalidVertices).toBe(0);
  });
});
