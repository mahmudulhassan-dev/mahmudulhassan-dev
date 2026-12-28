import { describe, expect, it } from 'vitest';
import { createSvgDocument } from '../src/engine/svg-builder.js';
import { getTheme } from '../src/config/theme.js';
import { assertValidSvg } from '../src/utils/validation.js';
import { optimizeSvg } from '../src/services/svg-optimizer.js';
import { resolveTechIcon } from '../src/services/icon-resolver.js';

describe('svg-builder and validation', () => {
  it('builds a valid GitHub-compatible SVG with reduced-motion fallback', () => {
    const raw = createSvgDocument({
      width: 400,
      height: 120,
      title: 'Test & Card',
      desc: 'Accessible SVG description',
      theme: getTheme('dark'),
      styles: '.px { animation: fadeIn 1s ease forwards; }',
      body: '<rect x="10" y="10" width="20" height="20" class="px" fill="#38BDF8" />',
    });

    const optimized = optimizeSvg(raw);
    expect(() => assertValidSvg(optimized)).not.toThrow();
    expect(optimized).toContain('prefers-reduced-motion');
    expect(optimized).not.toMatch(/transform:\s*none/i);
    expect(optimized).toContain('Test &amp; Card');
    expect(optimized).not.toMatch(/<script/i);
  });

  it('rejects unsafe SVGs containing scripts or inline event handlers', () => {
    expect(() =>
      assertValidSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
    ).toThrow();
    expect(() =>
      assertValidSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect onload="alert(1)"/></svg>'),
    ).toThrow();
  });
});

describe('icon-resolver', () => {
  it('resolves official simple-icons slugs and uses geometric fallback for missing icons', () => {
    const ts = resolveTechIcon('typescript');
    expect(ts.isFallback).toBe(false);
    expect(ts.path.length).toBeGreaterThan(10);

    const custom = resolveTechIcon('nonexistent-tool-xyz');
    expect(custom.isFallback).toBe(true);
    expect(custom.path.length).toBeGreaterThan(10);
  });
});
