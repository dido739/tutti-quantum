import { describe, expect, it } from 'vitest';
import { cornerKey, getNeighbors, hexDistance, hexToPixel } from '../hex';
import { cellsAroundCorner } from './helpers';

describe('hex geometry', () => {
  it('every corner is shared by exactly three cells', () => {
    for (let corner = 0; corner < 6; corner++) {
      expect(cellsAroundCorner({ q: 2, r: -1 }, corner)).toHaveLength(3);
    }
  });

  it('neighbours are at distance 1 and their centres are √3 apart', () => {
    const origin = { q: 0, r: 0 };
    getNeighbors(origin).forEach(n => {
      expect(hexDistance(origin, n)).toBe(1);
      const a = hexToPixel(origin);
      const b = hexToPixel(n);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(Math.sqrt(3));
    });
  });

  it('corner keys are stable regardless of the cell used to reach them', () => {
    const [a, b, c] = cellsAroundCorner({ q: 0, r: 0 }, 1);
    expect(cornerKey(a.position, a.corner)).toBe(cornerKey(b.position, b.corner));
    expect(cornerKey(b.position, b.corner)).toBe(cornerKey(c.position, c.corner));
  });
});
