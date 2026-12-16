# Accessibility / Narration / Animal / Poodle

Poodle-specific narration dispatcher isolating Crafted poodles from Classic and Babylonian poodles without shared fallbacks.

## Code Inventory
- **`index.ts`**:
  - Re-exports `./Crafted` and `./Classic`.
  - Exports `compilePoodleMountNarration(animalName: string): string | null`: Checks `compileCraftedPoodleNarration(animalName)` first, then `compileClassicPoodleNarration(animalName)`.
- **`Crafted/`**: Masterpiece narration profiles for `Abigay Rose Kone`, `Anninne-Amelia Rose Julisus`, `Dymond Daisy Qin-Reynolds`, and `Abigail Marigold Kenyatta`.
- **`Classic/`**: Classic and Babylonian vanity narration profiles (`Classic White Poodle` and `Olga-Olivia`).
- **Polyglot Companion Suite** & **`AGENTS.md`**.
