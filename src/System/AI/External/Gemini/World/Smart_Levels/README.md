# Gemini Smart_Levels (`src/System/AI/External/Gemini/World/Smart_Levels/`)

In charge of sorting arenas that are generated (`SmartArenaConfig` & `StoredArenaSummary`):
- Classifies generated arenas into `exploratory` or `path-based` modes based on sector `movementMode`.
- Sorts generated arenas deterministically by ID, name, style, or newest timestamp.
- Assigns ordered level slots across `World 1` (`Level_1`..`Level_20`) and `World N` overflow blocks.
