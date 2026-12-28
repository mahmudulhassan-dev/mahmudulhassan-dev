import { describe, expect, it } from 'vitest';
import { textToPixelPoints, measurePixelText } from '../src/engine/pixel-font.js';
import { createDeterministicRng, generateGridNoise } from '../src/engine/grid.js';
import { escapeXml, mixHex } from '../src/utils/colors.js';

describe('pixel-font', () => {
  it('renders uppercase letters into deterministic 5x7 coordinates', () => {
    const points = textToPixelPoints('MH', 2, 3);
    expect(points.length).toBeGreaterThan(10);
    expect(points.every((p) => p.x >= 2 && p.y >= 3 && p.y < 10)).toBe(true);

    const width = measurePixelText('MAHMUDUL HASSAN');
    expect(width).toBe(15 * 6 - 1);
  });

  it('handles unknown characters gracefully without throwing', () => {
    const points = textToPixelPoints('A?B', 0, 0);
    expect(points.length).toBeGreaterThan(5);
  });
});

describe('grid and colors', () => {
  it('generates deterministic noise cells for a given seed', () => {
    const a = generateGridNoise({ cols: 10, rows: 5, density: 0.4, seed: 42 });
    const b = generateGridNoise({ cols: 10, rows: 5, density: 0.4, seed: 42 });
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(0);
    expect(a.length).toBeLessThanOrEqual(50);
  });

  it('creates reproducible PRNG sequences', () => {
    const r1 = createDeterministicRng(1337);
    const r2 = createDeterministicRng(1337);
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it('escapes XML special characters and mixes hex colors safely', () => {
    expect(escapeXml('<AI & "Cloud"> \'Dev\'')).toBe('&lt;AI &amp; &quot;Cloud&quot;&gt; &apos;Dev&apos;');
    expect(mixHex('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });
});
