import fs from 'node:fs/promises';
import path from 'node:path';
import { barakahEcosystem } from './config/ecosystem.js';
import { profileConfig } from './config/profile.js';
import { featuredProjects } from './config/projects.js';
import { technologyCategories } from './config/technologies.js';
import { getTheme, ThemeMode } from './config/theme.js';
import { GitHubSnapshot } from './engine/cache.js';
import { generateAboutSvg } from './generators/about.js';
import { generateContributionsSvg } from './generators/contributions.js';
import { generateEcosystemSvg } from './generators/ecosystem.js';
import { generateFooterSvg } from './generators/footer.js';
import { generateHeaderSvg } from './generators/header.js';
import { generateLanguagesSvg } from './generators/languages.js';
import { generateProjectsSvg } from './generators/projects.js';
import { generateStackPanels } from './generators/stack.js';
import { generateStatisticsSvg } from './generators/statistics.js';
import { renderProfileReadme, validateReadmeContent } from './readme.js';
import { fetchGitHubSnapshot } from './services/github.js';
import { avatarToPixelGrid, fetchAvatarBuffer } from './services/image-processing.js';
import { assertValidSvg } from './utils/validation.js';

export interface BuildResult {
  snapshot: GitHubSnapshot;
  generatedFiles: Array<{ fileName: string; bytes: number }>;
  readmePath: string;
}

export async function buildProfileAssets(options: {
  rootDir?: string;
  offlineOnly?: boolean;
  refreshAvatar?: boolean;
} = {}): Promise<BuildResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const outputDir = path.join(rootDir, 'output');
  const cachePath = path.join(outputDir, 'github-snapshot.json');
  const avatarCachePath = path.join(rootDir, profileConfig.avatarPath);

  await fs.mkdir(outputDir, { recursive: true });

  const snapshot = await fetchGitHubSnapshot({
    username: profileConfig.username,
    cachePath,
    offlineOnly: options.offlineOnly,
  });

  let avatarSource: string | Buffer = avatarCachePath;
  if (options.refreshAvatar && !options.offlineOnly) {
    try {
      const buf = await fetchAvatarBuffer(snapshot.avatarUrl);
      await fs.writeFile(avatarCachePath, buf);
      avatarSource = buf;
    } catch {
      avatarSource = avatarCachePath;
    }
  }

  const avatarGrid = await avatarToPixelGrid(avatarSource, 40);
  const generatedFiles: Array<{ fileName: string; bytes: number }> = [];
  const fileSet = new Set<string>();

  async function writeSvg(fileName: string, svg: string): Promise<void> {
    assertValidSvg(svg);
    const outPath = path.join(outputDir, fileName);
    await fs.writeFile(outPath, `${svg}\n`, 'utf8');
    const bytes = Buffer.byteLength(svg, 'utf8');
    generatedFiles.push({ fileName, bytes });
    fileSet.add(fileName);
  }

  const modes: ThemeMode[] = ['dark', 'light'];
  for (const mode of modes) {
    const theme = getTheme(mode);

    await writeSvg(`header-${mode}.svg`, generateHeaderSvg(theme, profileConfig, avatarGrid));
    await writeSvg(`about-${mode}.svg`, generateAboutSvg(theme, profileConfig));
    await writeSvg(`ecosystem-${mode}.svg`, generateEcosystemSvg(theme, barakahEcosystem));
    await writeSvg(`statistics-${mode}.svg`, generateStatisticsSvg(theme, snapshot));
    await writeSvg(`languages-${mode}.svg`, generateLanguagesSvg(theme, snapshot));
    await writeSvg(`contributions-${mode}.svg`, generateContributionsSvg(theme, snapshot));
    await writeSvg(
      `projects-${mode}.svg`,
      generateProjectsSvg(theme, featuredProjects, snapshot),
    );
    await writeSvg(`footer-${mode}.svg`, generateFooterSvg(theme, profileConfig));

    for (const panel of generateStackPanels(theme, technologyCategories)) {
      await writeSvg(`stack-${panel.panelId}-${mode}.svg`, panel.svg);
    }
  }

  const readmeContent = renderProfileReadme(profileConfig, barakahEcosystem, featuredProjects);
  validateReadmeContent(readmeContent, fileSet);
  const readmePath = path.join(rootDir, 'README.md');
  await fs.writeFile(readmePath, readmeContent, 'utf8');

  return {
    snapshot,
    generatedFiles,
    readmePath,
  };
}
