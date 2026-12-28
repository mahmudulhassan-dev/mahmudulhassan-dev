# Architecture Overview

## Design Principles

1. **GitHub README Compatibility**: GitHub strips `<script>`, inline event handlers, and external stylesheets via `camo`. Every asset is compiled ahead of time into self-contained SVGs using inline `<style>` `@keyframes` + `@media (prefers-reduced-motion: reduce)`.
2. **Dual-Theme First**: Every section generates paired `*-dark.svg` and `*-light.svg` files embedded with HTML `<picture>` `<source media="(prefers-color-scheme: ...)">`.
3. **Authentic Telemetry**: Language percentages are byte-weighted across **original source repositories only** (excluding upstream forks), allocated to a 100-square grid via the largest-remainder method.

## Directory Layout

- `src/config/` — Zod-validated profile, theme, technology, ecosystem, and project definitions.
- `src/engine/` — 5×7 bitmap pixel font (`pixel-font.ts`), deterministic grid noise (`grid.ts`), safe SVG wrapper (`svg-builder.ts`), and JSON snapshot cache (`cache.ts`).
- `src/services/` — GitHub GraphQL/REST client (`github.ts`), Sharp 40×40 avatar pixelizer (`image-processing.ts`), `simple-icons` lookup (`icon-resolver.ts`), and SVGO optimizer (`svg-optimizer.ts`).
- `src/generators/` — 9 modular generators (`header`, `about`, `stack`, `ecosystem`, `statistics`, `languages`, `contributions`, `projects`, `footer`).
- `output/` — Committed SVGs and `github-snapshot.json`.
- `scripts/` — `generate.ts` CLI and `validate-readme.ts` integrity checker.
