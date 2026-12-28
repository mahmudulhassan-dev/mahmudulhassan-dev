import { ThemePalette } from '../config/theme.js';
import { GitHubSnapshot } from '../engine/cache.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml, formatNumber } from '../utils/colors.js';

export function generateContributionsSvg(
  theme: ThemePalette,
  snapshot: GitHubSnapshot,
): string {
  const width = 880;
  const height = 248;

  const weeks = snapshot.weeks.slice(-53);
  const cellStep = 14.8;
  const cellSize = 11.5;
  const gridWidth = weeks.length * cellStep;
  const gridX = Math.max(32, Math.round((width - gridWidth) / 2));
  const gridY = 86;

  const cells: string[] = [];
  for (let w = 0; w < weeks.length; w++) {
    const week = weeks[w];
    for (let d = 0; d < week.length; d++) {
      const day = week[d];
      const x = (gridX + w * cellStep).toFixed(1);
      const y = (gridY + d * cellStep).toFixed(1);
      const fill = theme.contribLevels[day.level];
      const delay = ((w / Math.max(1, weeks.length)) * 1.4).toFixed(2);
      cells.push(
        `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2" fill="${fill}" class="anim-pixel" style="animation-delay: ${delay}s"/>`,
      );
    }
  }

  const totalText =
    snapshot.totalContributions !== null
      ? `${formatNumber(snapshot.totalContributions)} contributions`
      : 'Unavailable';
  const longestText =
    snapshot.longestStreak !== null ? `${snapshot.longestStreak} days` : 'Unavailable';
  const currentText =
    snapshot.currentStreak !== null ? `${snapshot.currentStreak} days` : 'Unavailable';
  const rangeText =
    snapshot.calendarStart && snapshot.calendarEnd
      ? `${snapshot.calendarStart} → ${snapshot.calendarEnd}`
      : 'Rolling 1-Year Window';

  const legend = theme.contribLevels
    .map((lvl, idx) => {
      const lx = 736 + idx * 15;
      return `<rect x="${lx}" y="210" width="11" height="11" rx="2" fill="${lvl}"/>`;
    })
    .join('');

  const styles = `
    @keyframes contribFade {
      0% { opacity: 0.25; }
      18%, 100% { opacity: 1; }
    }
    .anim-pixel { animation: contribFade 6s ease-out infinite; }
  `;

  const body = `
    <rect x="24" y="18" width="12" height="12" rx="2" fill="${theme.accentGreen}"/>
    <text x="44" y="29" class="mono" font-size="14" font-weight="700" fill="${theme.textPrimary}">CONTRIBUTION CALENDAR &amp; STREAK</text>
    <text x="44" y="48" class="mono" font-size="11" fill="${theme.textMuted}">${escapeXml(rangeText)} · 1-year public activity snapshot</text>

    <g transform="translate(510, 16)">
      <rect width="112" height="42" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="10" y="16" class="mono" font-size="9" fill="${theme.textMuted}">TOTAL (1Y)</text>
      <text x="10" y="33" class="mono" font-size="12" font-weight="700" fill="${theme.accentGreen}">${escapeXml(totalText.replace(' contributions', ''))}</text>
    </g>
    <g transform="translate(630, 16)">
      <rect width="110" height="42" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="10" y="16" class="mono" font-size="9" fill="${theme.textMuted}">LONGEST</text>
      <text x="10" y="33" class="mono" font-size="12" font-weight="700" fill="${theme.accentCyan}">${escapeXml(longestText)}</text>
    </g>
    <g transform="translate(748, 16)">
      <rect width="108" height="42" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="10" y="16" class="mono" font-size="9" fill="${theme.textMuted}">CURRENT</text>
      <text x="10" y="33" class="mono" font-size="12" font-weight="700" fill="${theme.textPrimary}">${escapeXml(currentText)}</text>
    </g>

    <rect x="24" y="72" width="${width - 48}" height="128" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    ${
      cells.length > 0
        ? cells.join('')
        : `<text x="440" y="140" text-anchor="middle" class="mono" font-size="12" fill="${theme.textMuted}">Contribution calendar unavailable without GraphQL token.</text>`
    }
    <text x="28" y="220" class="mono" font-size="10" fill="${theme.textMuted}">Each square represents one calendar day of verified public GitHub contributions.</text>
    <text x="702" y="219" class="mono" font-size="10" fill="${theme.textMuted}">Less</text>
    ${legend}
    <text x="818" y="219" class="mono" font-size="10" fill="${theme.textMuted}">More</text>
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: 'Contribution Calendar and Streak',
    desc: `Total 1-year contributions: ${totalText}. Longest streak: ${longestText}. Current streak: ${currentText}.`,
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
