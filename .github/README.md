# `.github/` Configuration & Release Governance — Poodle Ride Adventure

This directory contains the GitHub Actions workflows, dependency lockfile, ownership rules, and protection notices governing **Poodle Ride Adventure** (`GPL-3.0-or-later` code / `CC-BY-SA-4.0` artistic assets).

## Directory Contents

| Path | Purpose |
|---|---|
| `CODEOWNERS` | Protects `.github/`, workflows, `actions.lock`, lockfiles, `vite.config.ts`, `vite.offline.config.ts`, `scripts/verify_build_config.mjs`, `scripts/verify_offline_distro.mjs`, `linux/`, `freedos/`, `AGENTS.md`, and `PROTECTIONS_NOTICES.md` from unreviewed drift. |
| `AGENTS.md` | 20000% Ultra-Broad Protection notice governing `.github/`. |
| `workflows/` | All CI, Stable cPanel deployment, and offline distribution YAML workflows plus `actions.lock` (see [`workflows/README.md`](./workflows/README.md)). |

## Official Branching & Release Pipeline

Poodle Ride Adventure follows a deterministic three-stage branch flow to prevent premature or duplicate release builds:

1. **`Work-In-Progress` → `main`**: Active development is merged into `main`. Pushing or opening a PR on `main` runs `ci.yml` (`Verify Build & Config Lock`), validating `npm run verify:config`, TypeScript (`npm run lint`), the production bundle (`npm run build`), and strict polyglot asset compilation.
2. **Pull Request (`main` → `Stable`)**: Opening a PR from `main` to `Stable` automatically triggers all seven `distro-*.yml` workflows as pre-merge verification checks (including the 8-Test Scientific Offline Verification Suite and native C/C++17/DJGPP compilation).
3. **Merge into `Stable`**: Merging the PR into `Stable` triggers `deploy.yml` (publishing the compiled web bundle to `Poodle_Ride_Adventure/` for cPanel deployment) and all seven `distro-*.yml` workflows to produce verified, checksummed offline distribution artifacts.

## Anti-Drift & Lockfile Rules

- Run `npm run verify:config` locally before pushing any change to verify zero drift across `ci.yml`, `deploy.yml`, `actions.lock`, `CODEOWNERS`, `vite.config.ts`, `package.json`, and license headers.
- Every `uses:` GitHub Action reference across all workflows must be registered and pinned to its verified commit SHA in `workflows/actions.lock` (schema `v0.0.3`).
