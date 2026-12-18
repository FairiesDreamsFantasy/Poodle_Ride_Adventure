# System / UI / Poodle_Selection

Standalone Poodle Selection UI module hierarchy synced with the live in-game Poodle Selection Screen (`src/System/UI/Animal_Selection/Poodle/General/index.tsx`).

> **Note:** During gameplay, `Play_Area` (`src/System/UI/Play_Area/index.tsx`) imports `PoodleSelectionMenu` from `src/System/UI/Animal_Selection`. Keep both modules synchronized with `System/AI/In-Game/Category/Components/Animal_Selection/General` (`POODLE_SELECTION_TABS` and `navigatePoodleSelectionTab`) so tab order (`Classic`, `Crafted`, `Uncategorized`) and non-looping keyboard navigation stay consistent.

## Code Inventory
- **`index.tsx`**: Exports `PoodleSelectionMenu` delegating to `./General`.
- **`General/index.tsx`**: Synced menu view driven by `POODLE_SELECTION_TABS` and `navigatePoodleSelectionTab` (bounded, zero-loopback Left/Right tab navigation).
- **`Classic/`**, **`Crafted/`**, **`Uncategorized/`**: Category metadata sub-modules matching `src/System/Registry/UI/Animal_Selection/Poodle/`.
- **`Tabs/`** & **`Theme/`**: Tab and theme descriptors.
- **`AGENTS.md`**: Folder protection notice.
