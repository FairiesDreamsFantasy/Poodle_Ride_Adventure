# System / AI / In-Game / Category / Components / Animal_Selection

Dedicated In-Game AI controller for the live **Poodle / Animal Selection Screen** (`src/System/UI/Animal_Selection/Poodle/General/index.tsx` and synced `src/System/UI/Poodle_Selection/General/index.tsx`).

## Code Inventory (`General/index.tsx`)
- **`PoodleSelectionTabType`**: `'Classic' | 'Crafted' | 'Uncategorized'`.
- **`POODLE_SELECTION_TABS`**: Alphabetical readonly tab sequence `['Classic', 'Crafted', 'Uncategorized']`.
- **`navigatePoodleSelectionTab(currentTab, direction)`**: Bounded, **non-looping** horizontal tab controller (`LEFT` / `RIGHT`). Stops cleanly at `'Classic'` (left edge) and `'Uncategorized'` (right edge) returning `{ nextTab, changed, atBoundary }` so blind and keyboard-driven players never experience confusing wrap-around loopbacks.
- **`evaluateAnimalSelectionTransition(options)`**: Enforces already-riding checks and Storybook persistence / auto-switch invariants (preserving Dymond Daisy Qin-Reynolds in Storybook Course).
- **`handleAnimalSelectionAnnouncement(titleOrName, speak, prefix?)`**: Context-aware TTS announcements decoupled from gameplay rhythms.
- **`handleAnimalSelectionAbout(poodleId, speak)`**: Delegates to `handlePoodleAboutAI` for zero-fallback character bios.
- **`executeAnimalSelectionRideTransition(options)`**: Executes validated companion transitions with acoustic cue and state updates.
- **Polyglot Companion Suite** & **`AGENTS.md`**.
