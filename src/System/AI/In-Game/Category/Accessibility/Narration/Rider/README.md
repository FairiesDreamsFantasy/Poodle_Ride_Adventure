# Accessibility / Narration / Rider

Rider character narration engine and profile catalog covering all 10 playable/selectable riders, preserving identity, heritage, attire, POV sleeve traits, and height data.

## Code Inventory
- **`index.ts`**: Exports `RiderNarrationEngine.resolveRiderProfile(...)`, `RiderNarrationEngine.compileRiderPersonProfile(...)`, and re-exports all 10 rider profile constants & compilers (defaulting unknown string lookups to `Fairy-Rider` while supporting dynamic custom `RiderCharacter` overrides).
- **Rider Profiles & Compilers**:
  - `Fairy_Rider.ts` (`FAIRY_RIDER_NARRATION_PROFILE`, `compileFairyRiderNarration`)
  - `Mary.ts` (`MARY_NARRATION_PROFILE`, `compileMaryNarration`)
  - `Edward.ts` (`EDWARD_NARRATION_PROFILE`, `compileEdwardNarration`)
  - `George_Blake.ts` (`GEORGE_BLAKE_NARRATION_PROFILE`, `compileGeorgeBlakeNarration`)
  - `Angela_Blake.ts` (`ANGELA_BLAKE_NARRATION_PROFILE`, `compileAngelaBlakeNarration`)
  - `Sean_White.ts` (`SEAN_WHITE_NARRATION_PROFILE`, `compileSeanWhiteNarration`)
  - `Shannon_White.ts` (`SHANNON_WHITE_NARRATION_PROFILE`, `compileShannonWhiteNarration`)
  - `Femmy.ts` (`FEMMY_NARRATION_PROFILE`, `compileFemmyNarration`)
  - `Philip.ts` (`PHILIP_NARRATION_PROFILE`, `compilePhilipNarration`)
  - `Priscilla.ts` (`PRISCILLA_NARRATION_PROFILE`, `compilePriscillaNarration`)
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Primary Consumers
- `src/System/Keyboards_and_Controllers/Keyboard/Global/index.tsx` (`Shift-R` rider description).
- `src/System/UI/Rider_Selection_Screen/Description/index.tsx`.
- `src/System/AI/In-Game/Category/Accessibility/Narration/Welcome_Message/index.ts`.
