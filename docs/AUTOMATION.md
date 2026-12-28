# Automation & GitHub Actions

## Workflows

### 1. Daily Profile Refresh (`.github/workflows/profile-refresh.yml`)

- **Schedule**: Runs daily at `00:00 UTC` (`cron: '0 0 * * *'`) and supports manual `workflow_dispatch`.
- **Permissions**: Least-privilege `contents: write` only.
- **Conditional Commits**: Stages `output/`, `README.md`, and `assets/avatar-cache.png`, and commits only when `git diff --staged --quiet` detects actual changes.

### 2. CI Validation (`.github/workflows/ci.yml`)

- **Triggers**: Pushes to `main` or `feat/**` and pull requests targeting `main`.
- **Permissions**: Read-only (`contents: read`).
- **Checks**: Runs `npm run typecheck`, `npm test`, `npm run generate -- --offline`, and `npm run validate`.

## Required & Optional Secrets

- **Default (`GITHUB_TOKEN`)**: Provided automatically by GitHub Actions. Sufficient for all public repository stats, byte-weighted language metrics, and public contribution calendars.
- **Optional (`GH_PROFILE_TOKEN`)**: Add a fine-grained PAT (read-only user/profile scope) under **Repository Settings → Secrets and variables → Actions** only if you want `restrictedContributionsCount` included when private contribution counts are enabled on your GitHub profile. Never hardcode tokens in workflow files or source code.
