# Accessibility / Narration / Animal

Top-level mount narration router compiling descriptive TTS profiles for the currently ridden mount.

## Code Inventory
- **`index.ts`**:
  - Re-exports `./Poodle`.
  - Exports `MountNarrationEngine.compileMountProfile(animalName: string)`: Resolves poodle mount narration via `compilePoodleMountNarration(animalName)` prefixed with `"Mount: ..."`, or returns `"You are currently riding <animalName>."` for non-poodle mounts.
- **`Poodle/`**: Subdirectory housing `Crafted/` and `Classic/` poodle narration compilers under strict Zero-Fallback isolation.
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Primary Consumers
- `src/System/AI/In-Game/Category/Accessibility/Narration/Welcome_Message/index.ts`.
- `src/System/Keyboards_and_Controllers/Keyboard/Cedella/index.tsx` (`R` key).
- `src/System/UI/Initial_Mount_Selection_Screen/Description/index.tsx`.
