# System / UI / Animal_Selection / Poodle / General

Live in-game **Poodle Selection Screen** implementation (`General`) rendered during gameplay by `Play_Area`.

## Keyboard-Driven Accessible Architecture
- **Alphabetical Tabs (`Classic` → `Crafted` → `Uncategorized`)**:
  - Powered by `POODLE_SELECTION_TABS` and `navigatePoodleSelectionTab` from `src/System/AI/In-Game/Category/Components/Animal_Selection/General/index.tsx`.
  - **Zero Loopbacks**: Left/Right arrow keys (or `A`/`D` in Arden Denis layout) stop cleanly at the left edge (`Classic`) and right edge (`Uncategorized`) without wrapping around, preventing disorientation for blind and keyboard players.
  - Opens with `activeTab = 'Crafted'` and `activeFocus = 'Tabs'`, preserving the crafted screen's exact starting experience.
- **Grid & Action Navigation**:
  - Press **Select** (`Enter`, `Space`, `O` in Cedella, `E` in Arden Denis) on a tab to enter the poodle list (starts on `"Go Back"`).
  - **Up / Down** navigates bounded without looping through `"Go Back"` and the filtered `availablePoodles` from `POODLES` (`src/System/Registry/UI/Animal_Selection`).
  - Selecting a poodle enters **Action** mode: `Ride Now` (plays `audio.playMagicWand()`, switches mount after 2 seconds, locks `White Poodle` to `'Gallop'`), `About` (delegates to `handlePoodleAboutAI`), `Bark Type` (shown only when `supportsBarkToggle !== false`), and `Go Back`.
  - **Back** (`Escape`, `X` in Cedella, `F` in Arden Denis) steps cleanly out from Action → Selection → Tabs → Close menu.
- **`AGENTS.md`**: Folder protection notice.
