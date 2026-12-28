import { ProfileConfig } from '../config/profile.js';
import { ThemePalette } from '../config/theme.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml } from '../utils/colors.js';

const COMMIT_HASHES = ['a9f3c1e', 'd42b80f', 'e71a09c', 'f04d55b', 'c19e72a', 'b68a31d'];

export function generateAboutSvg(theme: ThemePalette, profile: ProfileConfig): string {
  const width = 880;
  const lineHeight = 28;
  const startY = 82;
  const height = startY + profile.aboutCommits.length * lineHeight + 28;
  const branchX = 46;
  const lastNodeY = startY + (profile.aboutCommits.length - 1) * lineHeight;

  const commitRows = profile.aboutCommits
    .map((line, index) => {
      const y = startY + index * lineHeight;
      const hash = COMMIT_HASHES[index % COMMIT_HASHES.length];
      const delay = (index * 0.32).toFixed(2);
      const isHead = index === 0;
      const markerColor = isHead ? theme.accentCyan : theme.accentGreen;

      return `
      <g class="anim-commit" style="animation-delay: ${delay}s">
        <rect x="${branchX - 5}" y="${y - 9}" width="10" height="10" rx="2" fill="${markerColor}" stroke="${theme.canvas}" stroke-width="1.5"/>
        <text x="70" y="${y}" class="mono" font-size="12" fill="${theme.accentViolet}">${hash}</text>
        ${
          isHead
            ? `<rect x="132" y="${y - 11}" width="84" height="16" rx="4" fill="${theme.surfaceElevated}" stroke="${theme.accentCyan}" stroke-width="0.8"/>
               <text x="140" y="${y}" class="mono" font-size="10" fill="${theme.accentCyan}">HEAD -> main</text>
               <text x="228" y="${y}" class="mono" font-size="12.5" fill="${theme.textPrimary}">${escapeXml(line)}</text>`
            : `<text x="132" y="${y}" class="mono" font-size="12.5" fill="${theme.textSecondary}">${escapeXml(line)}</text>`
        }
      </g>`;
    })
    .join('\n');

  const styles = `
    @keyframes commitReveal {
      0% { opacity: 0; transform: translateX(-8px); }
      15% { opacity: 1; transform: translateX(0); }
      88% { opacity: 1; transform: translateX(0); }
      100% { opacity: 0.35; transform: translateX(0); }
    }
    @keyframes blinkCursor {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .anim-commit { opacity: 0; animation: commitReveal 8s ease-out infinite; }
    .cursor { animation: blinkCursor 1.1s steps(1) infinite; }
  `;

  const body = `
    <rect x="20" y="16" width="${width - 40}" height="32" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <circle cx="38" cy="32" r="5" fill="#EF4444"/>
    <circle cx="54" cy="32" r="5" fill="#F59E0B"/>
    <circle cx="70" cy="32" r="5" fill="#10B981"/>
    <text x="92" y="36" class="mono" font-size="12" fill="${theme.textMuted}">~/mahmudulhassan-dev — </text>
    <text x="256" y="36" class="mono" font-size="12" font-weight="700" fill="${theme.accentCyan}">$ git log --oneline</text>
    <rect x="404" y="25" width="7" height="13" fill="${theme.accentCyan}" class="cursor"/>
    <line x1="${branchX}" y1="${startY - 4}" x2="${branchX}" y2="${lastNodeY - 4}" stroke="${theme.border}" stroke-width="2"/>
    ${commitRows}
  `;

  const svg = createSvgDocument({
    width,
    height,
    title: 'About Mahmudul Hassan — Git Log Timeline',
    desc: profile.aboutCommits.join('; '),
    theme,
    styles,
    body,
  });

  return optimizeSvg(svg);
}
