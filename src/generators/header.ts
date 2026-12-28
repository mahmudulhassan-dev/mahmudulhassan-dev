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
  const height = 274;

  // 40x40 pixel avatar (4px cell + 1px gap = 200x200)
  const avatarX = 28;
  const avatarY = 36;
  const aStep = 5;
  const aSize = 4;

  const avatarRects: string[] = [];
  for (let r = 0; r < avatarGrid.length; r++) {
    const row = avatarGrid[r];
    for (let c = 0; c < row.length; c++) {
      const px = row[c];
      if (px.isBackground) continue;
      const x = avatarX + c * aStep;
      const y = avatarY + r * aStep;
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

  // Pixel title: MAHMUDUL HASSAN (94 cols x 11 rows -> 6px step = 564px wide)
  const titleCols = 94;
  const titleRows = 11;
  const titleX = 256;
  const titleY = 62;
  const pStep = 6;
  const pSize = 5;

  const titlePoints = textToPixelPoints(profile.pixelTitle, 1, 2);
  const pointSet = new Set(titlePoints.map((p) => `${p.x}:${p.y}`));
  const noise = generateGridNoise({ cols: titleCols, rows: titleRows, density: 0.14, seed: 2026 });

  const titleCells: string[] = [];
  for (const n of noise) {
    const key = `${n.col}:${n.row}`;
    if (pointSet.has(key)) continue;
    const x = titleX + n.col * pStep;
    const y = titleY + n.row * pStep;
    titleCells.push(
      `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1" fill="${theme.contribLevels[n.level]}" opacity="0.28" class="anim-noise"/>`,
    );
  }

  for (const pt of titlePoints) {
    if (pt.x < 0 || pt.x >= titleCols || pt.y < 0 || pt.y >= titleRows) continue;
    const x = titleX + pt.x * pStep;
    const y = titleY + pt.y * pStep;
    const ratio = pt.x / titleCols;
    const fill = mixHex(theme.accentCyan, theme.accentBlue, ratio);
    const bucket = Math.min(11, Math.floor((pt.x / titleCols) * 12));
    titleCells.push(
      `<rect x="${x}" y="${y}" width="${pSize}" height="${pSize}" rx="1" fill="${fill}" class="anim-pixel px-d${bucket}"/>`,
    );
  }

  // Role chips wrapped cleanly across up to 2 rows
  const chips: string[] = [];
  let chipX = titleX;
  let chipY = 192;
  for (const role of profile.roles) {
    const labelWidth = Math.round(role.length * 6.2 + 16);
    if (chipX + labelWidth > 856) {
      chipX = titleX;
      chipY += 28;
    }
    chips.push(
      `<g transform="translate(${chipX}, ${chipY})">
        <rect width="${labelWidth}" height="22" rx="5" fill="${theme.surfaceElevated}" stroke="${theme.border}" stroke-width="1"/>
        <text x="8" y="14.5" class="mono" font-size="10" fill="${theme.accentCyan}">${escapeXml(role)}</text>
      </g>`,
    );
    chipX += labelWidth + 7;
  }

  const bucketRules = Array.from({ length: 12 }, (_, i) => {
    const delay = (i * 0.08).toFixed(2);
    return `.px-d${i} { opacity: 0.78; animation: pixelIlluminate 6s ease-out ${delay}s infinite; }`;
  }).join('\n');

  const styles = `
    @keyframes pixelIlluminate {
      0% { opacity: 0.45; }
      14% { opacity: 1; }
      86% { opacity: 1; }
      95% { opacity: 0.55; }
      100% { opacity: 0.45; }
    }
    @keyframes pulseNoise {
      0%, 100% { opacity: 0.18; }
      50% { opacity: 0.45; }
    }
    .anim-noise { animation: pulseNoise 4s ease-in-out infinite; }
    ${bucketRules}
  `;

  const defs = `
    <pattern id="avatar-bg-cells" x="${avatarX}" y="${avatarY}" width="${aStep}" height="${aStep}" patternUnits="userSpaceOnUse">
      <rect width="${aSize}" height="${aSize}" rx="1" fill="${theme.gridEmpty}" opacity="0.55"/>
    </pattern>
    <pattern id="title-bg-cells" x="${titleX}" y="${titleY}" width="${pStep}" height="${pStep}" patternUnits="userSpaceOnUse">
      <rect width="${pSize}" height="${pSize}" rx="1" fill="${theme.gridEmpty}" opacity="0.45"/>
    </pattern>
  `;

  const body = `
    <rect x="24" y="32" width="208" height="208" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <rect x="${avatarX}" y="${avatarY}" width="${40 * aStep - 1}" height="${40 * aStep - 1}" fill="url(#avatar-bg-cells)"/>
    ${avatarRects.join('')}
    <g transform="translate(${titleX}, 28)">
      <rect width="318" height="24" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <circle cx="14" cy="12" r="4" fill="${theme.accentGreen}"/>
      <text x="26" y="15.5" class="mono" font-size="11" font-weight="600" fill="${theme.textSecondary}">${escapeXml(profile.username)} · ENGINEERING IDENTITY</text>
    </g>
    <rect x="${titleX}" y="${titleY}" width="${titleCols * pStep - 1}" height="${titleRows * pStep - 1}" fill="url(#title-bg-cells)"/>
    ${titleCells.join('')}
    <text x="${titleX}" y="150" class="mono" font-size="12.5" font-weight="600" fill="${theme.textPrimary}">${escapeXml(profile.subtitle)}</text>
    <text x="${titleX}" y="174" class="sans" font-size="12.5" fill="${theme.textMuted}">${escapeXml(profile.intro)}</text>
    ${chips.join('')}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: `${profile.displayName} — Animated Pixel Engineering Identity`,
    desc: `${profile.subtitle}. ${profile.intro}`,
    theme,
    defs,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
