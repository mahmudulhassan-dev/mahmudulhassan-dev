import { ThemePalette } from '../config/theme.js';
import { escapeXml } from '../utils/colors.js';
import { REDUCED_MOTION_CSS } from '../utils/animation.js';

export interface SvgDocumentOptions {
  width: number;
  height: number;
  title: string;
  desc: string;
  theme: ThemePalette;
  styles?: string;
  defs?: string;
  body: string;
}

export function createSvgDocument(options: SvgDocumentOptions): string {
  const { width, height, title, desc, theme, styles = '', defs = '', body } = options;
  const fontMono = "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

  const baseCss = `
    .mono { font-family: ${fontMono}; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
    ${styles}
    ${REDUCED_MOTION_CSS}
  `.trim();

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">`,
    `  <title>${escapeXml(title)}</title>`,
    `  <desc>${escapeXml(desc)}</desc>`,
    `  <defs>`,
    `    <pattern id="bg-grid" width="20" height="20" patternUnits="userSpaceOnUse">`,
    `      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${theme.border}" stroke-width="0.6" opacity="0.45"/>`,
    `    </pattern>`,
    defs ? `    ${defs}` : '',
    `  </defs>`,
    `  <style><![CDATA[\n${baseCss}\n  ]]></style>`,
    `  <rect width="${width}" height="${height}" rx="12" fill="${theme.canvas}" stroke="${theme.border}" stroke-width="1"/>`,
    `  <rect width="${width}" height="${height}" rx="12" fill="url(#bg-grid)" opacity="0.5"/>`,
    body,
    `</svg>`,
  ]
    .filter(Boolean)
    .join('\n');
}
