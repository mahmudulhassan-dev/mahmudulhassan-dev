import { ProfileConfig } from '../config/profile.js';
import { ThemePalette } from '../config/theme.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml } from '../utils/colors.js';

export function generateFooterSvg(theme: ThemePalette, profile: ProfileConfig): string {
  const width = 880;
  const height = 148;
  const blocks = 20;
  const startX = 28;
  const barY = 58;
  const step = 18;
  const size = 13;

  const progressBlocks = Array.from({ length: blocks }, (_, idx) => {
    const x = startX + idx * step;
    const delay = (idx * 0.1).toFixed(2);
    const fill = idx < 10 ? theme.accentCyan : idx < 16 ? theme.accentBlue : theme.accentGreen;
    return `<rect x="${x}" y="${barY}" width="${size}" height="${size}" rx="2" fill="${fill}" class="anim-bar bar-${idx}" style="animation-delay: ${delay}s"/>`;
  }).join('');

  const styles = `
    @keyframes fillBar {
      0%, 8% { opacity: 0.15; }
      20%, 85% { opacity: 1; }
      100% { opacity: 0.25; }
    }
    .anim-bar { opacity: 0.15; animation: fillBar 6s ease-in-out infinite; }
  `;

  const body = `
    <rect x="20" y="16" width="${width - 40}" height="${height - 32}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="28" y="42" class="mono" font-size="12.5" font-weight="700" fill="${theme.accentCyan}">${escapeXml(profile.footerCommand)}</text>
    ${progressBlocks}
    <text x="${startX + blocks * step + 10}" y="${barY + 11}" class="mono" font-size="12" font-weight="700" fill="${theme.accentGreen}">100%</text>
    <text x="480" y="${barY + 11}" class="mono" font-size="12" fill="${theme.textPrimary}">${escapeXml(profile.footerStatus)}</text>
    <line x1="28" y1="90" x2="${width - 28}" y2="90" stroke="${theme.border}" stroke-width="1"/>
    <text x="28" y="114" class="sans" font-size="12" fill="${theme.textMuted}">${escapeXml(profile.footerStatement)}</text>
    <text x="${width - 28}" y="114" text-anchor="end" class="mono" font-size="11" fill="${theme.textMuted}">@${escapeXml(profile.username)}</text>
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: `${profile.displayName} — Terminal Footer`,
    desc: `${profile.footerCommand} ${profile.footerStatus} ${profile.footerStatement}`,
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
