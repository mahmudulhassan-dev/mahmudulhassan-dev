import { TechnologyCategory } from '../config/technologies.js';
import { ThemePalette } from '../config/theme.js';
import { createSvgDocument } from '../engine/svg-builder.js';
import { resolveTechIcon } from '../services/icon-resolver.js';
import { optimizeSvg } from '../services/svg-optimizer.js';
import { escapeXml } from '../utils/colors.js';

export interface StackPanelOutput {
  panelId: 'web' | 'data' | 'cloud' | 'ai' | 'domains';
  title: string;
  svg: string;
}

const PANEL_META: Record<
  StackPanelOutput['panelId'],
  { heading: string; subtitle: string }
> = {
  web: {
    heading: 'FULL-STACK & WEB ENGINEERING',
    subtitle: 'Frontend interfaces, backend runtimes, APIs, and ORMs',
  },
  data: {
    heading: 'DATABASES, SEARCH, STORAGE & BI',
    subtitle: 'Relational stores, search engines, vector DBs, object storage, and analytics',
  },
  cloud: {
    heading: 'CLOUD, INFRASTRUCTURE & DISTRIBUTED SYSTEMS',
    subtitle: 'Operating systems, virtualization, containers, gateways, and observability',
  },
  ai: {
    heading: 'AI, CODING AGENTS & AUTOMATION ECOSYSTEM',
    subtitle: 'Agent harnesses, models, frameworks, local inference, and workflow orchestration',
  },
  domains: {
    heading: 'MOBILE, COMMERCE, CREATIVE, SECURITY & GROWTH',
    subtitle: 'Cross-platform apps, CMS/commerce, motion engineering, security, and SEO',
  },
};

function resolveAccent(theme: ThemePalette, accent: TechnologyCategory['accent']): string {
  switch (accent) {
    case 'cyan':
      return theme.accentCyan;
    case 'blue':
      return theme.accentBlue;
    case 'green':
      return theme.accentGreen;
    case 'violet':
      return theme.accentViolet;
  }
}

export function generateStackPanels(
  theme: ThemePalette,
  categories: TechnologyCategory[],
): StackPanelOutput[] {
  const panelIds: StackPanelOutput['panelId'][] = ['web', 'data', 'cloud', 'ai', 'domains'];

  return panelIds.map((panelId) => {
    const panelCategories = categories.filter((c) => c.panel === panelId);
    const meta = PANEL_META[panelId];
    const width = 880;
    const contentWidth = width - 48;

    let cursorY = 66;
    const categoryBlocks: string[] = [];

    for (const cat of panelCategories) {
      const accent = resolveAccent(theme, cat.accent);
      const blockStartY = cursorY;
      let innerY = blockStartY + 34;
      const groupFragments: string[] = [];

      for (const group of cat.groups) {
        groupFragments.push(
          `<text x="38" y="${innerY}" class="mono" font-size="10.5" font-weight="600" fill="${theme.textMuted}">${escapeXml(group.label.toUpperCase())}</text>`,
        );
        innerY += 10;

        let chipX = 38;
        let rowY = innerY;
        const chipHeight = 24;
        const rowStep = 30;

        for (const item of group.items) {
          const chipWidth = Math.max(72, Math.round(item.name.length * 6.8 + 34));
          if (chipX + chipWidth > width - 36) {
            chipX = 38;
            rowY += rowStep;
          }

          const icon = resolveTechIcon(item.iconSlug, item.name);
          const iconColor = icon.isFallback ? theme.textMuted : accent;

          groupFragments.push(
            `<g transform="translate(${chipX}, ${rowY})">
              <rect width="${chipWidth}" height="${chipHeight}" rx="5" fill="${theme.surfaceElevated}" stroke="${theme.border}" stroke-width="0.9"/>
              <g transform="translate(8, 5) scale(0.58)" fill="${iconColor}">
                <path d="${icon.path}"/>
              </g>
              <text x="27" y="15.5" class="mono" font-size="10.5" fill="${theme.textPrimary}">${escapeXml(item.name)}</text>
            </g>`,
          );

          chipX += chipWidth + 7;
        }
        innerY = rowY + chipHeight + 18;
      }

      const blockHeight = innerY - blockStartY + 2;
      categoryBlocks.push(`
        <g>
          <rect x="24" y="${blockStartY}" width="${contentWidth}" height="${blockHeight}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
          <rect x="24" y="${blockStartY}" width="4" height="${blockHeight}" rx="2" fill="${accent}"/>
          <text x="38" y="${blockStartY + 20}" class="mono" font-size="12" font-weight="700" fill="${accent}">${escapeXml(cat.title.toUpperCase())}</text>
          ${groupFragments.join('')}
        </g>
      `);

      cursorY = blockStartY + blockHeight + 12;
    }

    const height = cursorY + 8;
    const body = `
      <rect x="24" y="16" width="10" height="10" rx="2" fill="${theme.accentCyan}"/>
      <text x="42" y="25" class="mono" font-size="13" font-weight="700" fill="${theme.textPrimary}">${escapeXml(meta.heading)}</text>
      <text x="42" y="44" class="sans" font-size="11.5" fill="${theme.textMuted}">${escapeXml(meta.subtitle)}</text>
      ${categoryBlocks.join('')}
    `;

    const svg = createSvgDocument({
      width,
      height,
      title: meta.heading,
      desc: meta.subtitle,
      theme,
      body,
    });

    return {
      panelId,
      title: meta.heading,
      svg: optimizeSvg(svg),
    };
  });
}
