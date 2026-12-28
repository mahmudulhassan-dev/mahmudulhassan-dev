import { FeaturedProject } from '../config/projects.js';
import { ThemePalette } from '../config/theme.js';
import { GitHubSnapshot } from '../engine/cache.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml, truncateText } from '../utils/colors.js';

function wrapTwoLines(text: string, lineMax = 52): [string, string] {
  if (text.length <= lineMax) return [text, ''];
  const cut = text.lastIndexOf(' ', lineMax);
  const splitAt = cut > 15 ? cut : lineMax;
  const line1 = text.slice(0, splitAt).trim();
  const line2 = truncateText(text.slice(splitAt).trim(), lineMax);
  return [line1, line2];
}

export function generateProjectsSvg(
  theme: ThemePalette,
  projects: FeaturedProject[],
  snapshot: GitHubSnapshot,
): string {
  const width = 880;
  const height = 316;
  const cardW = 408;
  const cardH = 112;
  const gapX = 16;
  const gapY = 14;
  const startX = 24;
  const startY = 70;

  const repoMap = new Map(snapshot.repositories.map((r) => [r.name.toLowerCase(), r]));

  const cards = projects
    .slice(0, 4)
    .map((proj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const live = repoMap.get(proj.repo.toLowerCase());
      const stars = live ? live.stargazerCount : null;
      const badgeLabel = proj.badgeLabel;
      const badgeWidth = Math.max(88, Math.round(badgeLabel.length * 6.2 + 16));
      const [line1, line2] = wrapTwoLines(proj.description, 52);
      const accent = idx % 2 === 0 ? theme.accentCyan : theme.accentViolet;
      const delay = (idx * 0.14).toFixed(2);

      return `
      <g transform="translate(${x}, ${y})">
        <g class="anim-reveal" style="animation-delay: ${delay}s">
          <rect width="${cardW}" height="${cardH}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
          <rect x="0" y="0" width="${cardW}" height="3" rx="1.5" fill="${accent}"/>
          <text x="16" y="25" class="mono" font-size="13.5" font-weight="700" fill="${accent}">${escapeXml(proj.title)}</text>
          <rect x="${cardW - badgeWidth - 14}" y="11" width="${badgeWidth}" height="18" rx="4" fill="${theme.surfaceElevated}" stroke="${theme.border}" stroke-width="0.9"/>
          <text x="${cardW - badgeWidth / 2 - 14}" y="23.5" text-anchor="middle" class="mono" font-size="9" font-weight="600" fill="${theme.accentGreen}">${escapeXml(badgeLabel)}</text>
          <text x="16" y="48" class="sans" font-size="11.5" fill="${theme.textSecondary}">${escapeXml(line1)}</text>
          ${line2 ? `<text x="16" y="65" class="sans" font-size="11.5" fill="${theme.textSecondary}">${escapeXml(line2)}</text>` : ''}
          <text x="16" y="95" class="mono" font-size="10.5" fill="${theme.textMuted}">${escapeXml(proj.tech)}</text>
          <text x="${cardW - 16}" y="95" text-anchor="end" class="mono" font-size="10.5" fill="${theme.textPrimary}">${stars !== null ? `★ ${stars}` : 'Public Repo'}</text>
        </g>
      </g>`;
    })
    .join('\n');

  const styles = `
    @keyframes projectReveal {
      0% { opacity: 0.5; }
      18%, 100% { opacity: 1; }
    }
    .anim-reveal { animation: projectReveal 6s ease-out infinite; }
  `;

  const body = `
    <rect x="24" y="18" width="12" height="12" rx="2" fill="${theme.accentCyan}"/>
    <text x="44" y="29" class="mono" font-size="14" font-weight="700" fill="${theme.textPrimary}">CURATED AI &amp; INFRASTRUCTURE ECOSYSTEM</text>
    <text x="44" y="48" class="mono" font-size="11" fill="${theme.textMuted}">Selected agentic harnesses, toolkits, and rendering engines in my GitHub ecosystem</text>
    ${cards}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: 'Curated AI & Infrastructure Ecosystem',
    desc: projects.map((p) => `${p.title} (${p.originType}): ${p.description}`).join(' | '),
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
