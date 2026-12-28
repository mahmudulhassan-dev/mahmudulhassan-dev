import fs from 'node:fs/promises';
import path from 'node:path';
import { validateReadmeContent } from '../src/readme.js';
import { assertValidSvg } from '../src/utils/validation.js';

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const outputDir = path.join(rootDir, 'output');
  const readmePath = path.join(rootDir, 'README.md');

  const entries = await fs.readdir(outputDir);
  const svgFiles = entries.filter((name) => name.endsWith('.svg'));
  if (svgFiles.length === 0) {
    throw new Error('No generated SVG files found in ./output/. Run "npm run generate" first.');
  }

  for (const file of svgFiles) {
    const content = await fs.readFile(path.join(outputDir, file), 'utf8');
    assertValidSvg(content);
  }

  const readme = await fs.readFile(readmePath, 'utf8');
  validateReadmeContent(readme, new Set(svgFiles));

  // Ensure every <picture> block pairs dark and light assets
  const pictures = [...readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)];
  if (pictures.length < 8) {
    throw new Error(`Expected at least 8 <picture> blocks, found ${pictures.length}.`);
  }
  for (const pic of pictures) {
    const block = pic[1];
    if (!block.includes('prefers-color-scheme: dark') || !block.includes('prefers-color-scheme: light')) {
      throw new Error('Every <picture> block must specify both dark and light sources.');
    }
  }

  console.log(`Validation passed: ${svgFiles.length} SVGs and ${pictures.length} theme-aware sections in README.md.`);
}

main().catch((err) => {
  console.error('Validation failed:', err);
  process.exit(1);
});
