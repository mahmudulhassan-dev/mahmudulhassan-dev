import { describe, expect, it } from 'vitest';
import { calculateStreaks, aggregateRepoMetrics } from '../src/services/github.js';

describe('github statistics and streaks', () => {
  it('computes longest and current streaks accurately including today grace', () => {
    const days = [
      { date: '2026-12-20', count: 2, level: 1 as const },
      { date: '2026-12-21', count: 5, level: 2 as const },
      { date: '2026-12-22', count: 1, level: 1 as const },
      { date: '2026-12-23', count: 0, level: 0 as const },
      { date: '2026-12-24', count: 3, level: 2 as const },
      { date: '2026-12-25', count: 4, level: 2 as const },
      { date: '2026-12-26', count: 0, level: 0 as const },
    ];
    const streaks = calculateStreaks(days);
    expect(streaks.longestStreak).toBe(3);
    expect(streaks.currentStreak).toBe(2);
  });

  it('handles zero contributions across entire window', () => {
    const days = [
      { date: '2026-12-25', count: 0, level: 0 as const },
      { date: '2026-12-26', count: 0, level: 0 as const },
    ];
    expect(calculateStreaks(days)).toEqual({ longestStreak: 0, currentStreak: 0 });
  });

  it('separates original repositories from forks when summing stars and counts', () => {
    const summary = aggregateRepoMetrics([
      { name: 'a', isFork: false, stargazerCount: 3, forkCount: 1, languages: [] },
      { name: 'b', isFork: true, stargazerCount: 1, forkCount: 0, languages: [] },
      { name: 'c', isFork: false, stargazerCount: 0, forkCount: 2, languages: [] },
    ]);
    expect(summary).toEqual({
      publicRepos: 3,
      originalRepos: 2,
      forkRepos: 1,
      totalStars: 4,
      totalForks: 3,
    });
  });
});
