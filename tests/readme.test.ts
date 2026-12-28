import { describe, expect, it } from 'vitest';
import { renderProfileReadme, validateReadmeContent } from '../src/readme.js';
import { profileConfig } from '../src/config/profile.js';
import { barakahEcosystem } from '../src/config/ecosystem.js';
import { featuredProjects } from '../src/config/projects.js';

describe('README renderer and integrity validator', () => {
  it('renders theme-aware picture tags for every SVG section with verified links', () => {
    const md = renderProfileReadme(profileConfig, barakahEcosystem, featuredProjects);

    expect(md).toContain('./output/header-dark.svg');
    expect(md).toContain('./output/header-light.svg');
    expect(md).toContain('./output/footer-dark.svg');
    expect(md).toContain('prefers-color-scheme: dark');
    expect(md).toContain('prefers-color-scheme: light');
    expect(md).toContain('https://deenunity.org');
    expect(md).toContain('https://amanaflow.cloud');
    expect(md).toContain('https://mahmudulhassan.dev');
    expect(md).not.toMatch(/herokuapp\.com|vercel\.app\/api|skillicons\.dev|komarev\.com/);
  });

  it('rejects READMEs referencing missing assets or leaking token prefixes', () => {
    expect(() =>
      validateReadmeContent(
        '<img src="./output/missing-asset.svg" />',
        new Set(['header-dark.svg']),
      ),
    ).toThrow(/missing-asset\.svg/);

    expect(() =>
      validateReadmeContent('token ghp_1234567890abcdef', new Set()),
    ).toThrow(/secret/i);
  });
});
