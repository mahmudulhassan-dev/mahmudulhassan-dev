import { z } from 'zod';

export const ThemeModeSchema = z.enum(['dark', 'light']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

const HexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const ThemePaletteSchema = z.object({
  mode: ThemeModeSchema,
  canvas: HexColor,
  surface: HexColor,
  surfaceElevated: HexColor,
  border: HexColor,
  gridEmpty: HexColor,
  textPrimary: HexColor,
  textSecondary: HexColor,
  textMuted: HexColor,
  accentCyan: HexColor,
  accentBlue: HexColor,
  accentGreen: HexColor,
  accentViolet: HexColor,
  contribLevels: z.tuple([HexColor, HexColor, HexColor, HexColor, HexColor]),
});

export type ThemePalette = z.infer<typeof ThemePaletteSchema>;

export const themes: Record<ThemeMode, ThemePalette> = {
  dark: ThemePaletteSchema.parse({
    mode: 'dark',
    canvas: '#0D1117',
    surface: '#0B0F19',
    surfaceElevated: '#131A29',
    border: '#21262D',
    gridEmpty: '#161B22',
    textPrimary: '#E6EDF3',
    textSecondary: '#C9D1D9',
    textMuted: '#8B949E',
    accentCyan: '#38BDF8',
    accentBlue: '#3B82F6',
    accentGreen: '#39D353',
    accentViolet: '#A78BFA',
    contribLevels: ['#161B22', '#0E4429', '#006D32', '#26A641', '#39D353'],
  }),
  light: ThemePaletteSchema.parse({
    mode: 'light',
    canvas: '#FFFFFF',
    surface: '#F6F8FA',
    surfaceElevated: '#FFFFFF',
    border: '#D0D7DE',
    gridEmpty: '#EBEDF0',
    textPrimary: '#1F2328',
    textSecondary: '#32383F',
    textMuted: '#656D76',
    accentCyan: '#0284C7',
    accentBlue: '#2563EB',
    accentGreen: '#216E39',
    accentViolet: '#7C3AED',
    contribLevels: ['#EBEDF0', '#9BE9A8', '#40C463', '#30A14E', '#216E39'],
  }),
};

export function getTheme(mode: ThemeMode): ThemePalette {
  return themes[mode];
}
