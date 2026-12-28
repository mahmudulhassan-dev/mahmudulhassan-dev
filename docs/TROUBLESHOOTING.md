# Troubleshooting

## 1. SVG Not Updating on GitHub Profile
- GitHub proxies images through `camo.githubusercontent.com` and caches them briefly. Wait a few minutes and hard-refresh, or confirm the workflow committed updated `output/*.svg` files on `main`.

## 2. Animation Not Moving
- Check whether your OS or browser has **Reduced Motion** enabled (`prefers-reduced-motion: reduce`). By design, all SVGs pause animations and display the full illuminated frame when reduced motion is active.

## 3. GraphQL Fallback / Missing Contribution Calendar
- Unauthenticated runs fall back to the public REST API merged with `output/github-snapshot.json`.
- To fetch a fresh contribution calendar locally, export `GITHUB_TOKEN` (e.g., `gh auth token`) before running `npm run generate`.

## 4. Validation Errors (`npm run validate`)
- `SVG exceeds byte budget`: Simplify dense elements or verify SVGO ran inside the generator.
- `README.md references missing SVG asset`: Run `npm run generate` so all `output/*.svg` files match `README.md`.

## 5. `sharp` Prebuilt Binary Issues
- Ensure Node.js `>= 22.0.0` is active (`node -v`). Re-run `npm install` on the target OS/architecture so the matching `@img/sharp-*` optional binary is installed.
