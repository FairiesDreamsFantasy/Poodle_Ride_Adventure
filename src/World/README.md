# Root World Directory (`src/World/`)

The root `src/World/` hierarchy sorts and organizes all world blocks outside of `src/Main_Game/` (which handles the Main Game entered through the North end of Selector House / Warp Houses).

## Directory Lineup

- **`0/` (`Level_0/`)** — Official game start at Rasta-Manor (Level 0, `exploratory`), preserving Level 0 as the intentional beginning of Poodle Ride Adventure.
- **`1/` (`Level_1/` .. `Level_20/`)** — First Arena-Based World containing 20 block-sorted level folders (`Level_1` through `Level_20`), alternating deliberately between `path-based` and `exploratory` arena modes.
  - Entering the **East** centered doors of Selector House starts **World 1, Level 1** (`Do_You_Remember_This`) of the arena-based game.
  - Going **North** out of Selector House enters `PortalTunnel` toward the **Main Game** (`src/Main_Game/`).
- **`N/`** — World delimiter and expandable multi-world range utilities.
- **`AI-Generated/`** — Authoritative home for the AI-Generated World & Level renderer (`drawAIGeneratedLevel`), bridged cleanly to root `src/Levels/AI-Generated/` and sorted by `System/AI/External/Gemini/World/Smart_Levels/`.
- **`General/` & `Index/`** — Shared world sorting types, exploratory/path-based filtering, Selector House exit routing metadata, and unified world registry index.
