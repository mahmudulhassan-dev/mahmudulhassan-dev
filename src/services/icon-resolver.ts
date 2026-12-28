import * as simpleIcons from 'simple-icons';

export interface ResolvedIcon {
  path: string;
  title: string;
  isFallback: boolean;
}

interface SimpleIconLike {
  title: string;
  slug: string;
  path: string;
}

const FALLBACK_ICON_PATH =
  'M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3a3 3 0 1 1 6 0 3 3 0 0 1-6 0z';

const slugIndex = new Map<string, SimpleIconLike>();
for (const entry of Object.values(simpleIcons)) {
  if (
    entry &&
    typeof entry === 'object' &&
    'slug' in entry &&
    'path' in entry &&
    'title' in entry
  ) {
    const icon = entry as SimpleIconLike;
    slugIndex.set(icon.slug.toLowerCase(), icon);
  }
}

export function resolveTechIcon(slug?: string, fallbackTitle = 'Technology'): ResolvedIcon {
  if (slug) {
    const found = slugIndex.get(slug.toLowerCase());
    if (found) {
      return {
        path: found.path,
        title: found.title,
        isFallback: false,
      };
    }
  }
  return {
    path: FALLBACK_ICON_PATH,
    title: fallbackTitle,
    isFallback: true,
  };
}
