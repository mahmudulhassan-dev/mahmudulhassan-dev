import { buildProfileAssets } from '../src/index.js';

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const offlineOnly = args.has('--offline');
  const refreshAvatar = args.has('--refresh-avatar');

  const result = await buildProfileAssets({
    rootDir: process.cwd(),
    offlineOnly,
    refreshAvatar,
  });

  console.log(`Source: ${result.snapshot.source} (${result.snapshot.fetchedAt})`);
  console.log(`Generated ${result.generatedFiles.length} SVG assets in ./output/:`);
  for (const file of result.generatedFiles) {
    console.log(`  - ${file.fileName} (${(file.bytes / 1024).toFixed(1)} KB)`);
  }
  console.log(`Updated ${result.readmePath}`);
}

main().catch((err) => {
  console.error('Generation failed:', err);
  process.exit(1);
});
