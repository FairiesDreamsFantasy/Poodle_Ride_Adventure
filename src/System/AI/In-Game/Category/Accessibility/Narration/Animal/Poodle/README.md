# Accessibility / Narration / Animal / Poodle

Poodle-specific narration dispatcher isolating Crafted, Classic, and Uncategorized poodles without shared fallbacks.

## Code Inventory
- **`index.ts`**:
  - Re-exports `./Crafted`, `./Classic`, and `./Uncategorized`.
  - Exports `compilePoodleMountNarration(animalName: string): string | null`: Checks `compileCraftedPoodleNarration(animalName)`, then `compileClassicPoodleNarration(animalName)`, then `compileUncategorizedPoodleNarration(animalName)`.
- **`Crafted/`**: Masterpiece narration profiles for `Abigay Rose Kone`, `Anninne-Amelia Rose Julisus`, `Dymond Daisy Qin-Reynolds`, and `Abigail Marigold Kenyatta`.
- **`Classic/`**: Classic poodle narration profiles (`Classic White Poodle`).
- **`Uncategorized/`**: Uncategorized Babylonian poodle narration profiles (`Olga-Olivia`).
- **Polyglot Companion Suite** & **`AGENTS.md`**.
