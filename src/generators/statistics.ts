import { ThemePalette } from '../config/theme.js';
import { GitHubSnapshot } from '../engine/cache.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml, formatNumber } from '../utils/colors.js';

export function generateStatisticsSvg(theme: ThemePalette, snapshot: GitHubSnapshot): string {
  const width = 880;
  const height = 248;
  const tileW = 266;
  const tileH = 68;
  const gapX = 17;
  const gapY = 14;
  const startX = 24;
  const startY = 66;

  const tiles = [
    {
      label: 'PUBLIC REPOSITORIES',
      value: formatNumber(snapshot.publicRepos),
      sub: `${snapshot.originalRepos} Original · ${snapshot.forkRepos} Forked`,
      accent: theme.accentCyan,
    },
    {
      label: 'PUBLIC REPO STARS',
      value: formatNumber(snapshot.totalStars),
      sub: `${formatNumber(snapshot.totalForks)} Forks across owned repos`,
      accent: theme.accentBlue,
    },
    {
      label: 'NETWORK',
      value: snapshot.followers !== null ? formatNumber(snapshot.followers) : 'Unavailable',
      sub:
        snapshot.following !== null
          ? `Followers · ${formatNumber(snapshot.following)} Following`
          : 'Followers count',
      accent: theme.accentGreen,
    },
    {
      label: '1-YEAR CONTRIBUTIONS',
      value:
        snapshot.totalContributions !== null
          ? formatNumber(snapshot.totalContributions)
          : 'Unavailable',
      sub:
        snapshot.calendarStart && snapshot.calendarEnd
          ? `${snapshot.calendarStart} → ${snapshot.calendarEnd}`
          : 'Public calendar window',
      accent: theme.accentGreen,
    },
    {
      label: '1-YEAR COMMITS & PRs',
      value: snapshot.totalCommits !== null ? formatNumber(snapshot.totalCommits) : 'Unavailable',
      sub:
        snapshot.totalPullRequests !== null && snapshot.totalIssues !== null
          ? `${snapshot.totalPullRequests} PRs · ${snapshot.totalIssues} Issues`
          : 'Public commit contributions',
      accent: theme.accentCyan,
    },
    {
      label: 'PRIVATE CONTRIBUTIONS',
      value:
        snapshot.restrictedContributions && snapshot.restrictedContributions > 0
          ? formatNumber(snapshot.restrictedContributions)
          : 'Private Scope',
      sub:
        snapshot.restrictedContributions && snapshot.restrictedContributions > 0
          ? 'Included via profile telemetry'
          : 'Opt-in via GH_PROFILE_TOKEN',
      accent: theme.accentViolet,
    },
  ];

  const tileSvg = tiles
    .map((tile, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = startX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const delay = (idx * 0.1).toFixed(2);
      return `
      <g transform="translate(${x}, ${y})">
        <g class="anim-reveal" style="animation-delay: ${delay}s">
          <rect width="${tileW}" height="${tileH}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
          <rect x="0" y="10" width="3" height="${tileH - 20}" rx="1.5" fill="${tile.accent}"/>
          <text x="14" y="21" class="mono" font-size="10" font-weight="600" fill="${theme.textMuted}">${escapeXml(tile.label)}</text>
          <text x="14" y="44" class="mono" font-size="19" font-weight="700" fill="${theme.textPrimary}">${escapeXml(tile.value)}</text>
          <text x="14" y="59" class="mono" font-size="9.5" fill="${theme.textMuted}">${escapeXml(tile.sub)}</text>
        </g>
      </g>`;
    })
    .join('\n');

  const styles = `
    @keyframes statIn {
      0% { opacity: 0.55; }
      20%, 100% { opacity: 1; }
    }
    .anim-reveal { animation: statIn 5s ease-out infinite; }
  `;

  const snapshotDate = snapshot.fetchedAt.slice(0, 10);
  const body = `
    <rect x="24" y="18" width="12" height="12" rx="2" fill="${theme.accentCyan}"/>
    <text x="44" y="29" class="mono" font-size="14" font-weight="700" fill="${theme.textPrimary}">GITHUB LIVE STATISTICS</text>
    <text x="44" y="48" class="mono" font-size="11" fill="${theme.textMuted}">@${escapeXml(snapshot.username)} · Scope: Public GitHub API (${escapeXml(snapshot.source)})</text>
    <rect x="698" y="18" width="158" height="22" rx="11" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="777" y="32.5" text-anchor="middle" class="mono" font-size="10" fill="${theme.accentCyan}">SYNCED ${escapeXml(snapshotDate)}</text>
    ${tileSvg}
    <text x="24" y="232" class="mono" font-size="10" fill="${theme.textMuted}">Note: Public statistics are separated from private repositories; unavailable metrics remain unpopulated.</text>
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: `GitHub Statistics — ${snapshot.username}`,
    desc: `${snapshot.publicRepos} public repositories, ${snapshot.totalStars} stars, ${snapshot.followers ?? 'N/A'} followers.`,
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
