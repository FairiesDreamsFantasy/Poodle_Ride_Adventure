# System / AI / In-Game / Category / Animal / Poodle

In-Game AI dispatcher for poodle-specific bios and behaviors across `Crafted/`, `Classic/`, and `Uncategorized/` poodles with strict Zero-Fallback isolation.

## Code Inventory
- **`General/index.tsx`**:
  - Re-exports `./Crafted/index.tsx` and `./Classic/index.tsx`.
  - Exports **`handlePoodleAboutAI(id, speak)`**: Explicit `switch` router called when selecting **About** inside the in-game Poodle Selection Screen:
    - Crafted poodles (`abigay_rose_kone`, `anninne_amelia_rose_julisus`, `dymond_daisy_qin_reynolds`, `abigail_marigold_kenyatta`) → `CraftedAI` dedicated handlers.
    - Classic poodle (`white_poodle`) → `compileClassicWhitePoodleNarration()`.
    - Uncategorized Babylonian poodle (`olga_olivia`) → `compileOlgaOliviaNarration()`.
- **`Crafted/`**: Dedicated in-game AI handlers for the four crafted poodles.
- **`Classic/`**: Dedicated in-game AI handlers for classic poodles.
- **`Crafted_and_Classic/`**: Scientific movement, gait kinematics, Tomb Raider 2–style gallop run-up running jump & calibrated forward standard jump AI, Cedella adjustable gait cycling, Arden Denis Smart Gait cruise control, and declarative `Templates/` for future crafted poodles (strictly excludes Olga-Olivia, Chloe, and Priscilla).
- **`AGENTS.md`**: Folder protection notice.
