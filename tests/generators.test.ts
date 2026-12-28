import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { getTheme } from '../src/config/theme.js';
import { profileConfig } from '../src/config/profile.js';
import { technologyCategories } from '../src/config/technologies.js';
import { barakahEcosystem } from '../src/config/ecosystem.js';
import { featuredProjects } from '../src/config/projects.js';
import { avatarToPixelGrid } from '../src/services/image-processing.js';
import { GitHubSnapshot } from '../src/engine/cache.js';
import { assertValidSvg } from '../src/utils/validation.js';
import { generateHeaderSvg } from '../src/generators/header.js';
import { generateAboutSvg } from '../src/generators/about.js';
import { generateStackPanels } from '../src/generators/stack.js';
import { generateEcosystemSvg } from '../src/generators/ecosystem.js';
import { generateStatisticsSvg } from '../src/generators/statistics.js';
import { generateLanguagesSvg } from '../src/generators/languages.js';
import { generateContributionsSvg } from '../src/generators/contributions.js';
import { generateProjectsSvg } from '../src/generators/projects.js';
import { generateFooterSvg } from '../src/generators/footer.js';

const mockSnapshot: GitHubSnapshot = {
  fetchedAt: '2026-12-28T10:00:00.000Z',
  username: 'mahmudulhassan-dev',
  source: 'graphql',
  avatarUrl: 'https://avatars.githubusercontent.com/u/131234728?v=4',
  followers: 18,
  following: 133,
  publicRepos: 66,
  originalRepos: 14,
  forkRepos: 52,
  totalStars: 5,
  totalForks: 0,
  totalContributions: 155,
  totalCommits: 94,
  totalPullRequests: 0,
  totalIssues: 1,
  restrictedContributions: 0,
  longestStreak: 3,
  currentStreak: 0,
  calendarStart: '2025-12-28',
  calendarEnd: '2026-12-28',
  weeks: Array.from({ length: 52 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => ({
      date: `2026-01-${String(((w * 7 + d) % 28) + 1).padStart(2, '0')}`,
      count: (w + d) % 3 === 0 ? 2 : 0,
      level: ((w + d) % 3 === 0 ? 2 : 0) as 0 | 2,
    })),
  ),
  languages: [
    { name: 'JavaScript', color: '#f1e05a', bytes: 1903721, percentage: 32.8, squares: 33 },
    { name: 'TypeScript', color: '#3178c6', bytes: 1605622, percentage: 27.6, squares: 28 },
    { name: 'HTML', color: '#e34c26', bytes: 1550843, percentage: 26.7, squares: 27 },
    { name: 'MDX', color: '#fcb32c', bytes: 588240, percentage: 10.1, squares: 10 },
    { name: 'Other', color: '#8B949E', bytes: 163000, percentage: 2.8, squares: 2 },
  ],
  repositories: [
    {
      name: 'myprofile',
      isFork: false,
      stargazerCount: 1,
      forkCount: 0,
      primaryLanguage: 'JavaScript',
      description: 'Portfolio & automation',
      url: 'https://github.com/mahmudulhassan-dev/myprofile',
    },
  ],
};

describe('section SVG generators', () => {
  it('generates valid dark and light SVGs for every section without scripts', async () => {
    const avatarGrid = await avatarToPixelGrid(
      path.resolve(process.cwd(), 'assets/avatar-cache.png'),
      40,
    );

    for (const mode of ['dark', 'light'] as const) {
      const theme = getTheme(mode);

      const svgs: string[] = [
        generateHeaderSvg(theme, profileConfig, avatarGrid),
        generateAboutSvg(theme, profileConfig),
        ...generateStackPanels(theme, technologyCategories).map((p) => p.svg),
        generateEcosystemSvg(theme, barakahEcosystem),
        generateStatisticsSvg(theme, mockSnapshot),
        generateLanguagesSvg(theme, mockSnapshot),
        generateContributionsSvg(theme, mockSnapshot),
        generateProjectsSvg(theme, featuredProjects, mockSnapshot),
        generateFooterSvg(theme, profileConfig),
      ];

      expect(svgs.length).toBe(13);
      for (const svg of svgs) {
        assertValidSvg(svg);
        expect(svg).toContain('prefers-reduced-motion');
        expect(svg).not.toMatch(/transform:\s*none/i);
      }

      const langSvg = generateLanguagesSvg(theme, mockSnapshot);
      expect(langSvg).toContain('#1');
      expect(langSvg).toContain('#2');
    }
  });
});
