import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { avatarToPixelGrid } from '../src/services/image-processing.js';

describe('image-processing avatarToPixelGrid', () => {
  it('converts avatar-cache.png into a 40x40 pixel matrix preserving foreground silhouette', async () => {
    const avatarPath = path.resolve(process.cwd(), 'assets/avatar-cache.png');
    const grid = await avatarToPixelGrid(avatarPath, 40);

    expect(grid).toHaveLength(40);
    expect(grid[0]).toHaveLength(40);

    const flat = grid.flat();
    const bgCount = flat.filter((p) => p.isBackground).length;
    const fgCount = flat.filter((p) => !p.isBackground).length;

    expect(bgCount).toBeGreaterThan(200);
    expect(fgCount).toBeGreaterThan(400);
    expect(flat.every((p) => /^#[0-9A-Fa-f]{6}$/.test(p.hex))).toBe(true);
  });
});
