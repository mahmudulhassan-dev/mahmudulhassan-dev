# Configuration Reference

All profile copy, themes, technologies, ecosystem entities, and featured repositories live in `src/config/` and are validated at runtime with Zod.

## 1. Personal Info, About Commits & Social Links (`src/config/profile.ts`)

- `displayName`, `pixelTitle`, `subtitle`, `intro`, `roles`: controls the header pixel mosaic and intro text.
- `aboutCommits`: lines rendered in the `$ git log --oneline` terminal SVG.
- `socialLinks`: verified links rendered under **Connect** in `README.md`.
- `footerCommand`, `footerStatus`, `footerStatement`: terminal footer text.

## 2. Changing the Avatar (`assets/avatar-cache.png`)

- Replace `assets/avatar-cache.png` with any square portrait (PNG or JPEG).
- Or run `npm run generate -- --refresh-avatar` to download the current GitHub profile avatar and regenerate the 40×40 pixel mosaic automatically.

## 3. Adding or Reordering Technologies (`src/config/technologies.ts`)

Each entry has a `panel` (`web`, `data`, `cloud`, `ai`, `domains`), `title`, `accent`, and `groups`:

```ts
{ name: 'TypeScript', iconSlug: 'typescript' }
```

- `iconSlug` matches any slug in the `simple-icons` package.
- Omit `iconSlug` when no official icon exists—the engine renders a clean geometric fallback mark instead of fabricating a logo.

## 4. Replacing Featured Repositories (`src/config/projects.ts`)

Update the 4 items in `featuredProjects`. Always specify an accurate `originType` (`original`, `fork`, `contribution`, `business`, or `experiment`). Live star counts are merged automatically from the GitHub snapshot by matching `repo`.

## 5. Updating Themes (`src/config/theme.ts`)

Edit `themes.dark` and `themes.light` hex palettes (`canvas`, `surface`, `border`, `gridEmpty`, `textPrimary`, `accentCyan`, `accentBlue`, `accentGreen`, `accentViolet`, and `contribLevels`). Re-run `npm run generate` to update all 26 SVG files.
