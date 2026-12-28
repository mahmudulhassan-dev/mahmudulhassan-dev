# Installation Guide

## Prerequisites

- **Node.js**: `>= 22.0.0` (tested on `v24.15.0`)
- **npm**: bundled with Node.js
- Optional: **GitHub CLI (`gh`)** or a GitHub Personal Access Token (`GITHUB_TOKEN`) for live GraphQL contribution & language byte queries.

## Local Setup

```bash
git clone https://github.com/mahmudulhassan-dev/mahmudulhassan-dev.git
cd mahmudulhassan-dev
npm install
```

## Running the Generator Locally

### 1. Live GitHub API Mode (recommended)

Set `GITHUB_TOKEN` (or `GH_PROFILE_TOKEN`) in your shell, or pipe `gh auth token`:

```powershell
$env:GITHUB_TOKEN = gh auth token
npm run generate
```

```bash
export GITHUB_TOKEN="$(gh auth token)"
npm run generate
```

### 2. Offline / Cached Snapshot Mode

If you want deterministic local regeneration from `output/github-snapshot.json` without network calls:

```bash
npm run generate -- --offline
```

### 3. Validation & Tests

```bash
npm run typecheck
npm test
npm run validate
```
