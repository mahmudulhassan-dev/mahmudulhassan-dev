import { describe, expect, it } from 'vitest';
import { themes, getTheme, ThemeModeSchema } from '../src/config/theme.js';
import { profileConfig, ProfileSchema } from '../src/config/profile.js';
import { technologyCategories, TechnologyCategorySchema } from '../src/config/technologies.js';
import { barakahEcosystem, EcosystemEntitySchema } from '../src/config/ecosystem.js';
import { featuredProjects, FeaturedProjectSchema } from '../src/config/projects.js';

describe('theme config', () => {
  it('provides complete dark and light palettes', () => {
    expect(ThemeModeSchema.parse('dark')).toBe('dark');
    expect(ThemeModeSchema.parse('light')).toBe('light');

    for (const mode of ['dark', 'light'] as const) {
      const t = getTheme(mode);
      expect(t.mode).toBe(mode);
      expect(t.canvas).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.surface).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.border).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.gridEmpty).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.textPrimary).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.textMuted).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.accentCyan).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.accentBlue).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.accentViolet).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(t.contribLevels).toHaveLength(5);
      expect(themes[mode]).toEqual(t);
    }
  });
});

describe('profile config', () => {
  it('validates Mahmudul Hassan profile metadata without exaggerated claims', () => {
    const parsed = ProfileSchema.parse(profileConfig);
    expect(parsed.username).toBe('mahmudulhassan-dev');
    expect(parsed.displayName).toBe('Mahmudul Hassan');
    expect(parsed.aboutCommits.length).toBeGreaterThanOrEqual(5);
    const combinedText = [parsed.subtitle, parsed.intro, ...parsed.roles, ...parsed.aboutCommits].join(' ');
    expect(combinedText).not.toMatch(/world-class|leading ai architect|expert in every/i);
  });
});

describe('technologies config', () => {
  it('contains all 14 categorized technology collections', () => {
    expect(technologyCategories).toHaveLength(14);
    for (const category of technologyCategories) {
      const parsed = TechnologyCategorySchema.parse(category);
      expect(parsed.groups.length).toBeGreaterThan(0);
      for (const g of parsed.groups) {
        expect(g.items.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('barakah ecosystem config', () => {
  it('contains 6 ecosystem organizations with verified domains only', () => {
    expect(barakahEcosystem.entities).toHaveLength(6);
    for (const entity of barakahEcosystem.entities) {
      EcosystemEntitySchema.parse(entity);
    }
    const deen = barakahEcosystem.entities.find((e) => e.name === 'DeenUnity');
    expect(deen?.url).toBe('https://deenunity.org');
    const amanaflow = barakahEcosystem.entities.find((e) => e.name === 'AmanaFlow Cloud');
    expect(amanaflow?.url).toBe('https://amanaflow.cloud');
  });
});

describe('featured projects config', () => {
  it('defines 4 curated projects with explicit origin labels', () => {
    expect(featuredProjects).toHaveLength(4);
    for (const project of featuredProjects) {
      const parsed = FeaturedProjectSchema.parse(project);
      expect(['original', 'fork', 'contribution', 'business', 'experiment']).toContain(parsed.originType);
    }
  });
});
