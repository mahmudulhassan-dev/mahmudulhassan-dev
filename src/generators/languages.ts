import { ThemePalette } from '../config/theme.js';
import { GitHubSnapshot } from '../engine/cache.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml } from '../utils/colors.js';

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function generateLanguagesSvg(theme: ThemePalette, snapshot: GitHubSnapshot): string {
  const width = 880;
  const height = 276;

  // Build 100 squares (10x10)
  const squareColors: string[] = [];
  for (const lang of snapshot.languages) {
    for (let i = 0; i < lang.squares; i++) {
      if (squareColors.length < 100) {
        squareColors.push(lang.color);
      }
    }
  }
  while (squareColors.length < 100) {
    squareColors.push(theme.gridEmpty);
  }

  const gridX = 28;
  const gridY = 66;
  const cellStep = 19;
  const cellSize = 15;

  const squares = squareColors
    .map((color, idx) => {
      const col = idx % 10;
      const row = Math.floor(idx / 10);
      const x = gridX + col * cellStep;
      const y = gridY + row * cellStep;
      const delay = ((row * 10 + col) * 0.015).toFixed(3);
      return `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${color}" class="anim-pixel" style="animation-delay: ${delay}s"/>`;
    })
    .join('');

  const legendStartX = 256;
  const legendStartY = 74;

  const legendRows =
    snapshot.languages.length > 0
      ? snapshot.languages
          .map((lang, idx) => {
            const y = legendStartY + idx * 30;
            const barWidth = Math.max(4, Math.round((lang.percentage / 100) * 260));
            return `
            <g transform="translate(${legendStartX}, ${y})">
              <rect x="0" y="2" width="12" height="12" rx="2.5" fill="${lang.color}"/>
              <text x="20" y="12.5" class="mono" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(lang.name)}</text>
              <rect x="148" y="4" width="260" height="8" rx="4" fill="${theme.gridEmpty}"/>
              <rect x="148" y="4" width="${barWidth}" height="8" rx="4" fill="${lang.color}"/>
              <text x="424" y="12.5" class="mono" font-size="11.5" font-weight="700" fill="${theme.textPrimary}">${lang.percentage.toFixed(1)}%</text>
              <text x="486" y="12.5" class="mono" font-size="10.5" fill="${theme.textMuted}">${lang.squares} sq · ${escapeXml(formatBytes(lang.bytes))}</text>
            </g>`;
          })
          .join('\n')
      : `<text x="${legendStartX}" y="120" class="mono" font-size="12" fill="${theme.textMuted}">Language byte metrics unavailable for current snapshot.</text>`;

  const styles = `
    @keyframes waffleIn {
      0% { opacity: 0.2; }
      20%, 100% { opacity: 1; }
    }
    .anim-pixel { animation: waffleIn 6s ease-out infinite; }
  `;

  const body = `
    <rect x="24" y="18" width="12" height="12" rx="2" fill="${theme.accentBlue}"/>
    <text x="44" y="29" class="mono" font-size="14" font-weight="700" fill="${theme.textPrimary}">LANGUAGES · 100-SQUARE CODE VOLUME</text>
    <text x="44" y="48" class="mono" font-size="11" fill="${theme.textMuted}">1 square = 1% · Byte-weighted across ${snapshot.originalRepos} original source repositories (forks excluded)</text>
    <rect x="22" y="60" width="198" height="198" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    ${squares}
    <rect x="242" y="60" width="614" height="198" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    ${legendRows}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: 'Languages 100-Square Distribution',
    desc: snapshot.languages.map((l) => `${l.name} ${l.percentage}%`).join(', '),
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
