# Animated GitHub Engineering Profile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and test a complete, config-driven, theme-aware animated SVG GitHub profile generator, live GitHub data pipeline, README, documentation, and GitHub Actions automation for `mahmudulhassan-dev/mahmudulhassan-dev`.

**Architecture:** Node.js 22+ TypeScript engine with Zod-validated configuration, a 2D pixel-square SVG animation engine (`sharp` avatar mosaic, 5×7 pixel bitmap text, CSS `@keyframes` + `prefers-reduced-motion`), GitHub GraphQL/REST integration with snapshot caching, `simple-icons` icon resolution, SVGO optimization, and Vitest verification.

**Tech Stack:** TypeScript 5, Node.js 24, Vitest, Zod, Sharp, SVGO, Simple Icons, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-28-animated-github-profile-design.md`

## Global Constraints
- Node.js 22+ and TypeScript ESM (`"type": "module"`).
- No JavaScript (`<script>`, `on*`) inside generated SVGs.
- Both `dark` and `light` SVG variants generated for every section.
- No fabricated metrics, unverified logos, or hardcoded secrets.
- Every task follows RED → GREEN TDD with `npx vitest run`.

## Review Focus
- Empty or missing GitHub API token / network offline fallback to cached snapshot.
- Repositories with zero bytes or null `primaryLanguage` during 100-square percentage rounding (must sum cleanly to 100 without NaN).
- Special XML characters (`&`, `<`, `>`, `"`, `'`) in repository descriptions breaking SVG XML validity.
- Avatar image buffer corruption or non-square dimensions during 40×40 pixelation.
- `prefers-reduced-motion: reduce` support and SVG file size staying compact (< 180 KB per asset).

---

### Task 1: Project Scaffolding & Config Schemas
**Files:**
- Create: `package.json`, `tsconfig.json`, `.gitignore`
- Create: `src/config/theme.ts`, `src/config/profile.ts`, `src/config/technologies.ts`, `src/config/ecosystem.ts`, `src/config/projects.ts`
- Test: `tests/config.test.ts`

- [ ] Install dependencies (`typescript`, `tsx`, `vitest`, `zod`, `sharp`, `svgo`, `simple-icons`, `@types/node`) and verify `npx vitest run` executes.
- [ ] Write failing tests in `tests/config.test.ts` validating theme palettes (`dark` & `light`), profile schema, all 14 technology categories, 6 Barakah Ecosystem entities, and 4 showcase projects.
- [ ] Implement Zod schemas and typed configs in `src/config/*`.
- [ ] Run `npx vitest run tests/config.test.ts` and verify pass.
- [ ] Commit scaffolding & configs.

### Task 2: Core Utilities, Pixel Grid & SVG Builder Engine
**Files:**
- Create: `src/utils/colors.ts`, `src/utils/animation.ts`, `src/utils/validation.ts`
- Create: `src/engine/pixel-font.ts`, `src/engine/grid.ts`, `src/engine/svg-builder.ts`
- Create: `src/services/svg-optimizer.ts`, `src/services/icon-resolver.ts`
- Test: `tests/grid.test.ts`, `tests/svg-validity.test.ts`

- [ ] Write failing tests for 5×7 pixel bitmap text conversion, deterministic grid noise, XML escaping, `prefers-reduced-motion` CSS injection, `simple-icons` resolution with fallback, and SVG well-formedness.
- [ ] Implement utilities, bitmap font, grid engine, SVG builder, icon resolver, and SVGO optimizer.
- [ ] Run `npx vitest run tests/grid.test.ts tests/svg-validity.test.ts` and verify pass.
- [ ] Commit engine core.

### Task 3: Image Processing & GitHub Data Service
**Files:**
- Create: `src/services/image-processing.ts`, `src/services/github.ts`, `src/engine/cache.ts`
- Test: `tests/stats.test.ts`, `tests/languages.test.ts`, `tests/avatar.test.ts`

- [ ] Write failing tests for 40×40 avatar pixelation from `assets/avatar-cache.png`, streak calculation (`longestStreak`, `currentStreak`), 100-square largest-remainder percentage allocation summing to `100`, original-vs-fork separation, and offline cache fallback.
- [ ] Implement `image-processing.ts`, `github.ts`, and `cache.ts`.
- [ ] Run `npx vitest run tests/stats.test.ts tests/languages.test.ts tests/avatar.test.ts` and verify pass.
- [ ] Commit data & image services.

### Task 4: Section SVG Generators (Header, About, Stack, Ecosystem, Stats, Languages, Contributions, Projects, Footer)
**Files:**
- Create: `src/generators/header.ts`, `src/generators/about.ts`, `src/generators/stack.ts`, `src/generators/ecosystem.ts`, `src/generators/statistics.ts`, `src/generators/languages.ts`, `src/generators/contributions.ts`, `src/generators/projects.ts`, `src/generators/footer.ts`
- Test: `tests/generators.test.ts`

- [ ] Write failing tests asserting every generator produces valid dark & light SVGs without `<script>`, with `prefers-reduced-motion`, accurate content/metrics, and escaped XML.
- [ ] Implement all 9 generators.
- [ ] Run `npx vitest run tests/generators.test.ts` and verify pass.
- [ ] Commit generators.

### Task 5: Build CLI, README Generator, Validation Script, Workflows & Docs
**Files:**
- Create: `src/index.ts`, `scripts/generate.ts`, `scripts/validate-readme.ts`
- Create: `.github/workflows/profile-refresh.yml`, `.github/workflows/ci.yml`
- Remove: `.github/workflows/snake.yml` (broken legacy workflow)
- Create: `docs/INSTALL.md`, `docs/CONFIGURATION.md`, `docs/ARCHITECTURE.md`, `docs/AUTOMATION.md`, `docs/TROUBLESHOOTING.md`
- Modify: `README.md`
- Generate: `output/*.svg`, `output/github-snapshot.json`
- Test: `tests/readme.test.ts`

- [ ] Write failing test for `README.md` integrity (matching `<picture>` dark/light pairs, zero missing `output/*.svg` files, valid external links, zero leaked secrets).
- [ ] Implement CLI generator, validator, README template, workflows, and documentation.
- [ ] Run generator (`npm run generate`), full test suite (`npm test`), typecheck (`npm run typecheck`), and README validator (`npm run validate`).
- [ ] Visually inspect generated dark & light SVGs via `read_file` / browser or rasterization check if needed.
- [ ] Commit final build (do NOT push to remote `main` without explicit user authorization).
