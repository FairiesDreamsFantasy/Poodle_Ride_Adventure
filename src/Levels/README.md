# Root Levels Subsystem (`src/Levels/`)

Modular level architecture bridging root `src/World/` and `src/Main_Game/` while strictly preventing mono-file / spaghetti code.

## Subsystem Layout

- **`Index/`** — `LevelsIndex` cataloging registered sub-worlds (World 0, World 1 [20 levels], World N, and AI-Generated sanctuaries).
- **`General/`** — Shared level configurations (`Config.ts`, `Types.ts`, `LEVELS_CONFIG`).
- **`Logic/`** — State management (`Types.ts`, `Store.ts`, `General/`, `useLevelLogic`, and backward-compatible `LevelLogic.ts`).
- **`Resolver/`** — World-to-level dispatchers (`resolveLevelForWorld`, `resolveLevelName`).
- **`AI-Generated/` & `AI-Generated_Levels/`** — Bridges to `src/World/AI-Generated/` for `drawAIGeneratedLevel`.
- **`index.tsx`** — Master entry point cleanly re-exporting all modular level subsystems under 20000% Ultra-Broad Protections.
