const DEFAULT_MAX_SVG_BYTES = 250 * 1024;

export function assertValidSvg(svg: string, maxBytes = DEFAULT_MAX_SVG_BYTES): void {
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') || !trimmed.endsWith('</svg>')) {
    throw new Error('SVG must start with <svg and end with </svg>.');
  }
  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(trimmed)) {
    throw new Error('SVG missing standard xmlns declaration.');
  }
  if (/<script\b/i.test(trimmed)) {
    throw new Error('SVG contains disallowed <script> element.');
  }
  if (/\son[a-z]+\s*=/i.test(trimmed)) {
    throw new Error('SVG contains disallowed inline event handler.');
  }
  if (/javascript:/i.test(trimmed)) {
    throw new Error('SVG contains disallowed javascript: URI.');
  }
  const bytes = Buffer.byteLength(trimmed, 'utf8');
  if (bytes > maxBytes) {
    throw new Error(`SVG exceeds byte budget (${bytes} > ${maxBytes}).`);
  }
}
