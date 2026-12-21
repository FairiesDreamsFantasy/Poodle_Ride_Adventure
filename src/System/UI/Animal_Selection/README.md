# System / UI / Animal_Selection

Live in-game Animal & Poodle Selection Screen rendered inside `Play_Area` (`src/System/UI/Play_Area/index.tsx`) when `state.isPoodleSelectionOpen === true`.

> **Important Distinction:** This is the **in-game Poodle Selection Screen** (opened via `/` in Cedella layout or `M` in Arden Denis layout). It is completely separate from `src/System/UI/Initial_Mount_Selection_Screen/`, which is used before entering gameplay.

## Code Inventory
- **`index.tsx`**: Exports `AnimalSelectionMenu` and re-exports `PoodleSelectionMenu` from `./Poodle`.
- **`General/index.tsx`**: Wrapper delegating `AnimalSelectionMenu` to `PoodleSelectionMenu`.
- **`Poodle/`**: Hosts the live keyboard-driven, blind-accessible `PoodleSelectionMenu` component (`Poodle/General/index.tsx`) powered by `System/AI/In-Game/Category/Components/Animal_Selection/General`.
- **`AGENTS.md`**: Folder protection notice under 10000% Universal Protection.
