# Gemini Root World Module (`src/System/AI/External/Gemini/World/`)

Root World architecture for Gemini Smart Arena orchestration:
- **`Smart_World/`** — World-level organization mapping generated arenas onto `World 0`, `World 1`, `World N`, and `AI-Generated` world blocks.
- **`Smart_Levels/`** — Sorts all generated arenas (`SmartArenaRamDisk` and `GeminiLocalArenaStore`), classifies them as `exploratory` or `path-based`, and assigns deterministic world/level slots.
- **`General/`** — Shared Gemini World coordinator tying `Smart_World` and `Smart_Levels` together with root `src/World/`.
