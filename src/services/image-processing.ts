import sharp from 'sharp';
import { rgbToHex } from '../utils/colors.js';

export interface AvatarPixel {
  row: number;
  col: number;
  hex: string;
  luminance: number;
  isBackground: boolean;
}

export async function avatarToPixelGrid(
  input: string | Buffer,
  gridSize = 40,
): Promise<AvatarPixel[][]> {
  const { data, info } = await sharp(input)
    .resize(gridSize, gridSize, { fit: 'cover', position: 'centre' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const matrix: AvatarPixel[][] = [];
  for (let row = 0; row < info.height; row++) {
    const line: AvatarPixel[] = [];
    for (let col = 0; col < info.width; col++) {
      const idx = (row * info.width + col) * info.channels;
      const r = data[idx] ?? 0;
      const g = data[idx + 1] ?? 0;
      const b = data[idx + 2] ?? 0;
      const a = data[idx + 3] ?? 255;

      const luminance = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      const isBackground = a < 128 || (r > 234 && g > 234 && b > 234 && spread < 20);

      line.push({
        row,
        col,
        hex: rgbToHex(r, g, b),
        luminance,
        isBackground,
      });
    }
    matrix.push(line);
  }
  return matrix;
}

export async function fetchAvatarBuffer(url: string): Promise<Buffer> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'mahmudulhassan-dev-profile-engine' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch avatar (${response.status})`);
  }
  const arrayBuf = await response.arrayBuffer();
  return Buffer.from(arrayBuf);
}
