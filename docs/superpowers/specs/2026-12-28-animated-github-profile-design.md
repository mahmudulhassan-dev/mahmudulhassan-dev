# Animated GitHub Engineering Profile — Design Specification

**Target Repository:** `mahmudulhassan-dev/mahmudulhassan-dev`  
**Owner:** Mahmudul Hassan (`mahmudulhassan-dev`)  
**Runtime:** Node.js 22+ (`v24.15.0` locally), TypeScript, Vitest, Sharp, SVGO, Simple Icons, Zod  

---

## 1. Purpose & Constraints

Build an authentic, config-driven, theme-aware Animated GitHub Engineering Profile for `mahmudulhassan-dev` using standalone GitHub-compatible SVGs (CSS `@keyframes` + SMIL fallback + `@media (prefers-reduced-motion: reduce)`), real GitHub GraphQL/REST metrics, and automated daily regeneration via GitHub Actions.

### Non-Negotiable Rules
- Zero runtime JavaScript inside SVGs (GitHub `camo` strips `<script>` and `on*` handlers).
- Every visual section provides both `*-dark.svg` and `*-light.svg` embedded via `<picture>` `<source media="(prefers-color-scheme: ...)">`.
- Zero fabricated statistics: distinguish public vs. private metrics and original repos vs. forks.
- Verified brand icons via `simple-icons`; clean geometric fallback marks when an official icon is absent.
- No hardcoded secrets or tokens; automated commits run only on diff changes.

---

## 2. Visual System

| Token | Dark (`*-dark.svg`) | Light (`*-light.svg`) |
|---|---|---|
| Canvas | `#0D1117` | `#FFFFFF` |
| Surface / Card | `#0B0F19` | `#F6F8FA` |
| Border | `#21262D` | `#D0D7DE` |
| Grid Empty Pixel | `#161B22` | `#EBEDF0` |
| Text Primary | `#E6EDF3` | `#1F2328` |
| Text Muted | `#8B949E` | `#656D76` |
| Accent Cyan | `#38BDF8` | `#0284C7` |
| Accent Blue | `#3B82F6` | `#2563EB` |
| Accent Violet | `#A78BFA` | `#7C3AED` |
| Contrib Levels (0..4) | `#161B22`, `#0E4429`, `#006D32`, `#26A641`, `#39D353` | `#EBEDF0`, `#9BE9A8`, `#40C463`, `#30A14E`, `#216E39` |

Font stack: `'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`.

---

## 3. Architecture & Sections

1. **Pixel Square Engine (`src/engine/`)**:
   - Deterministic PRNG for initial contribution-square noise.
   - 5×7 bitmap pixel font renderer (`MAHMUDUL HASSAN` + ASCII symbols).
   - Avatar rasterizer (`sharp`) converting `40×40` pixels into contribution-styled squares preserving silhouette and contrast.
   - SVG builder with safe XML escaping, CSS animation keyframes, `prefers-reduced-motion: reduce` instant reveal, and SVGO optimization.
2. **GitHub Data Service (`src/services/github.ts`)**:
   - Queries GraphQL + REST endpoints via `GITHUB_TOKEN` (or unauthenticated fallback + `output/github-snapshot.json` cache).
   - Computes public repo totals (`original` vs `forks`), stars, followers, following, byte-weighted language distribution across original repos, and 1-year contribution calendar + streaks.
3. **Section Generators (`src/generators/`)**:
   - `header`: 40×40 pixel avatar + pixel font `MAHMUDUL HASSAN` + terminal subtitle.
   - `about`: `$ git log --oneline` vertical branch with sequential commit nodes.
   - `stack`: 5 modular category cards (`stack-web`, `stack-data`, `stack-cloud`, `stack-ai`, `stack-domains`) covering all 14 categories (`A`–`N`) with verified `simple-icons` paths and monochrome fallback icons.
   - `ecosystem`: **Barakah Ecosystem** 6-card grid (`Amana Mart`, `AmanaSuite`, `AmanaFlow Cloud`, `Amana Academy`, `DeenUnity`, `Amana Fashion`).
   - `statistics`: Live public GitHub stats + explicit `PUBLIC SCOPE` note.
   - `languages`: 100-square (`10×10`) waffle chart (`1 square = 1%`) from original source repo byte counts + legend.
   - `contributions`: 52-week contribution heatmap + 1-year longest/current streak.
   - `projects`: 4 curated original project cards (`amanaflowhosting`, `amana-mart-master-skill`, `postiz-web`, `myprofile`) tagged `[ORIGINAL]`.
   - `footer`: `$ git push origin main` square progress bar + engineering closing statement.
4. **Automation & QA**:
   - `.github/workflows/profile-refresh.yml` (daily cron + manual dispatch, least-privilege `contents: write`, conditional commit).
   - `.github/workflows/ci.yml` (typecheck, Vitest suite, SVG XML/size/README validation).
   - `docs/{INSTALL,CONFIGURATION,ARCHITECTURE,AUTOMATION,TROUBLESHOOTING}.md`.
