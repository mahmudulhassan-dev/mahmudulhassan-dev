import { EcosystemConfig } from '../config/ecosystem.js';
import { ThemePalette } from '../config/theme.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml, truncateText } from '../utils/colors.js';

function wrapTwoLines(text: string, lineMax = 35): [string, string] {
  if (text.length <= lineMax) return [text, ''];
  const cut = text.lastIndexOf(' ', lineMax);
  const splitAt = cut > 12 ? cut : lineMax;
  const line1 = text.slice(0, splitAt).trim();
  const line2 = truncateText(text.slice(splitAt).trim(), lineMax);
  return [line1, line2];
}

export function generateEcosystemSvg(
  theme: ThemePalette,
  ecosystem: EcosystemConfig,
): string {
  const width = 880;
  const height = 356;
  const cardWidth = 266;
  const cardHeight = 124;
  const gapX = 17;
  const gapY = 16;
  const startX = 24;
  const startY = 74;

  const accents = [
    theme.accentCyan,
    theme.accentBlue,
    theme.accentGreen,
    theme.accentViolet,
    theme.accentCyan,
    theme.accentGreen,
  ];

  const cards = ecosystem.entities
    .map((entity, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = startX + col * (cardWidth + gapX);
      const y = startY + row * (cardHeight + gapY);
      const accent = accents[idx % accents.length];
      const delay = (idx * 0.14).toFixed(2);
      const domainLabel = entity.url ? entity.url.replace(/^https?:\/\//, '') : 'Ecosystem Venture';
      const [desc1, desc2] = wrapTwoLines(entity.description, 35);

      return `
      <g transform="translate(${x}, ${y})">
        <g class="anim-reveal" style="animation-delay: ${delay}s">
          <rect width="${cardWidth}" height="${cardHeight}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
          <rect width="${cardWidth}" height="3" rx="1.5" fill="${accent}"/>
          <rect x="14" y="16" width="8" height="8" rx="1.5" fill="${accent}"/>
          <text x="28" y="24" class="mono" font-size="13" font-weight="700" fill="${theme.textPrimary}">${escapeXml(entity.name)}</text>
          <text x="14" y="42" class="mono" font-size="10.5" fill="${accent}">${escapeXml(entity.role)}</text>
          <text x="14" y="64" class="sans" font-size="11.5" fill="${theme.textSecondary}">${escapeXml(desc1)}</text>
          ${desc2 ? `<text x="14" y="80" class="sans" font-size="11.5" fill="${theme.textSecondary}">${escapeXml(desc2)}</text>` : ''}
          <text x="14" y="108" class="mono" font-size="9.5" fill="${theme.textMuted}">${escapeXml(entity.tag)}</text>
          <text x="${cardWidth - 14}" y="108" text-anchor="end" class="mono" font-size="9.5" fill="${entity.url ? accent : theme.textMuted}">${escapeXml(domainLabel)}</text>
        </g>
      </g>`;
    })
    .join('\n');

  const styles = `
    @keyframes revealCard {
      0% { opacity: 0.55; }
      15%, 100% { opacity: 1; }
    }
    .anim-reveal { animation: revealCard 6s ease-out infinite; }
  `;

  const body = `
    <rect x="24" y="18" width="12" height="12" rx="2" fill="${theme.accentGreen}"/>
    <text x="44" y="29" class="mono" font-size="14" font-weight="700" fill="${theme.textPrimary}">${escapeXml(ecosystem.parentName)}</text>
    <text x="44" y="49" class="sans" font-size="12" fill="${theme.textMuted}">${escapeXml(ecosystem.positioning)}</text>
    <rect x="706" y="18" width="150" height="22" rx="11" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="781" y="32.5" text-anchor="middle" class="mono" font-size="10" fill="${theme.accentGreen}">6 CORE INITIATIVES</text>
    ${cards}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: `${ecosystem.parentName} — ${ecosystem.positioning}`,
    desc: ecosystem.entities.map((e) => `${e.name}: ${e.description}`).join(' | '),
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
