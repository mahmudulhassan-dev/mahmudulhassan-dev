import { ProfileConfig } from '../config/profile.js';
import { ThemePalette } from '../config/theme.js';
import { generateGridNoise } from '../engine/grid.js';
import { textToPixelPoints } from '../engine/pixel-font.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { AvatarPixel } from '../services/image-processing.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml, mixHex } from '../utils/colors.js';

export function generateHeaderSvg(
  theme: ThemePalette,
  profile: ProfileConfig,
  avatarGrid: AvatarPixel[][],
): string {
  const width = 880;
  const height = 264;

  // 40x40 pixel avatar (4px cell + 1px gap = 200x200)
  const avatarX = 28;
  const avatarY = 32;
  const aStep = 5;
  const aSize = 4;

  const avatarRects: string[] = [];
  for (let r = 0; r < avatarGrid.length; r++) {
    const row = avatarGrid[r];
    for (let c = 0; c < row.length; c++) {
      const px = row[c];
      const x = avatarX + c * aStep;
      const y = avatarY + r * aStep;
      if (px.isBackground) {
        avatarRects.push(
          `<rect x="${x}" y="${y}" width="${aSize}" height="${aSize}" rx="1" fill="${theme.gridEmpty}" opacity="0.55"/>`,
        );
      } else {
        const bucket = (r + c) % 10;
        const fill =
          theme.mode === 'dark'
            ? mixHex(px.hex, theme.accentCyan, 0.08)
            : mixHex(px.hex, theme.accentBlue, 0.05);
        avatarRects.push(
          `<rect x="${x}" y="${y}" width="${aSize}" height="${aSize}" rx="1" fill="${fill}" class="anim-pixel px-d${bucket}"/>`,
        );
      }
    }
  }

  // Pixel title: MAHMUDUL HASSAN (89 cols x 7 rows -> 6px step = 534px wide)
  const titleCols = 94;
  const titleRows = 11;
  const titleX = 256;
  const titleY = 64;
  const pStep = 6;
  const pSize = 5;

  const titlePoints = textToPixelPoints(profile.pixelTitle, 1, 2);
  const pointSet = new Set(titlePoints.map((p) => `${p.x}:${p.y}`));
  const noise = generateGridNoise({ cols: titleCols, rows: titleRows, density: 0.14, seed: 2026 });
  const noiseMap = new Map(noise.map((n) => [`${n.col}:${n.row}`, n.level]));

  const titleCells: string[] = [];
  for (let row = 0; row < titleRows; row++) {
    for (let col = 0; col < titleCols; col++) {
      const x = titleX + col * pStep;
      const y = titleY + row * pStep;
      const key = `${col}:${row}`;
      if (pointSet.has(key)) {
        const ratio = col / titleCols;
        const fill = mixHex(theme.accentCyan, theme.accentBlue, ratio);
        const bucket = Math.min(11, Math.floor((col / titleCols) * 12));
        titleCells.push(
          `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1" fill="${fill}" class="anim-pixel px-d${bucket}"/>`,
        );
      } else {
        const noiseLevel = noiseMap.get(key);
        if (noiseLevel) {
          titleCells.push(
            `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1" fill="${theme.contribLevels[noiseLevel]}" opacity="0.28" class="anim-noise"/>`,
          );
        } else {
          titleCells.push(
            `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1" fill="${theme.gridEmpty}" opacity="0.45"/>`,
          );
        }
      }
    }
  }

  // Role chips
  const chips: string[] = [];
  let chipX = titleX;
  const chipY = 204;
  for (const role of profile.roles) {
    const labelWidth = role.length * 6.4 + 18;
    if (chipX + labelWidth > 855) break;
    chips.push(
      `<g transform="translate(${chipX}, ${chipY})">
        <rect width="${Math.round(labelWidth)}" height="24" rx="5" fill="${theme.surfaceElevated}" stroke="${theme.border}" stroke-width="1"/>
        <text x="9" y="15.5" class="mono" font-size="10.5" fill="${theme.accentCyan}">${escapeXml(role)}</text>
      </g>`,
    );
    chipX += Math.round(labelWidth) + 8;
  }

  const bucketRules = Array.from({ length: 12 }, (_, i) => {
    const delay = (i * 0.08).toFixed(2);
    return `.px-d${i} { opacity: 0; animation: pixelIlluminate 6s ease-out ${delay}s infinite; }`;
  }).join('\n');

  const styles = `
    @keyframes pixelIlluminate {
      0% { opacity: 0.12; }
      15% { opacity: 1; }
      85% { opacity: 1; }
      95% { opacity: 0.25; }
      100% { opacity: 0.12; }
    }
    @keyframes pulseNoise {
      0%, 100% { opacity: 0.15; }
      50% { opacity: 0.42; }
    }
    .anim-noise { animation: pulseNoise 4s ease-in-out infinite; }
    ${bucketRules}
  `;

  const body = `
    <rect x="24" y="28" width="208" height="208" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    ${avatarRects.join('')}
    <g transform="translate(${titleX}, 30)">
      <rect width="318" height="24" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <circle cx="14" cy="12" r="4" fill="${theme.accentGreen}"/>
      <text x="26" y="15.5" class="mono" font-size="11" font-weight="600" fill="${theme.textSecondary}">${escapeXml(profile.username)} · ENGINEERING IDENTITY</text>
    </g>
    ${titleCells.join('')}
    <text x="${titleX}" y="154" class="mono" font-size="12.5" font-weight="600" fill="${theme.textPrimary}">${escapeXml(profile.subtitle)}</text>
    <text x="${titleX}" y="179" class="sans" font-size="12.5" fill="${theme.textMuted}">${escapeXml(profile.intro)}</text>
    ${chips.join('')}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: `${profile.displayName} — Animated Pixel Engineering Identity`,
    desc: `${profile.subtitle}. ${profile.intro}`,
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
