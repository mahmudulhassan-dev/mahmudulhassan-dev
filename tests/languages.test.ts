import { describe, expect, it } from 'vitest';
import { calculateLanguageBreakdown } from '../src/services/github.js';

describe('language 100-square allocation', () => {
  it('allocates exactly 100 squares weighted by byte counts across original repos only', () => {
    const stats = calculateLanguageBreakdown(
      [
        {
          name: 'app',
          isFork: false,
          stargazerCount: 0,
          forkCount: 0,
          languages: [
            { name: 'TypeScript', color: '#3178c6', size: 6000 },
            { name: 'CSS', color: '#563d7c', size: 3000 },
          ],
        },
        {
          name: 'upstream-fork',
          isFork: true,
          stargazerCount: 0,
          forkCount: 0,
          languages: [{ name: 'C++', color: '#f34b7d', size: 999999 }],
        },
        {
          name: 'script',
          isFork: false,
          stargazerCount: 0,
          forkCount: 0,
          languages: [{ name: 'Python', color: '#3572A5', size: 1000 }],
        },
      ],
      { includeForks: false, maxLanguages: 6 },
    );

    const totalSquares = stats.reduce((sum, item) => sum + item.squares, 0);
    expect(totalSquares).toBe(100);
    expect(stats.find((s) => s.name === 'C++')).toBeUndefined();
    expect(stats[0]?.name).toBe('TypeScript');
    expect(stats[0]?.squares).toBe(60);
  });

  it('handles repositories with empty or missing language bytes without NaN', () => {
    const stats = calculateLanguageBreakdown(
      [
        {
          name: 'empty-repo',
          isFork: false,
          stargazerCount: 0,
          forkCount: 0,
          languages: [],
        },
      ],
      { includeForks: false, maxLanguages: 6 },
    );
    expect(stats).toEqual([]);
  });
});
