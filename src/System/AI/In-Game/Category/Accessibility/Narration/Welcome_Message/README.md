# Accessibility / Narration / Welcome_Message

Startup and keyboard-layout-aware welcome announcement compiler combining live rider profiles, mount narration, and dynamic arena dimensions.

## Code Inventory
- **`index.ts`**:
  - Exports `DynamicWelcomeOptions` (`characterName`, `ridingAnimal`, `riderProfile`, `area`, `keyboardLayout`) and `WelcomeMessageEngine` (default + named export).
  - `WelcomeMessageEngine.compileWelcomeMessage(options)`:
    - Resolves rider via `RiderNarrationEngine.resolveRiderProfile(...)` (defaults to `'Fairy-Rider'`).
    - Resolves mount via `MountNarrationEngine.compileMountProfile(...)` (defaults to `'Abigay Rose Kone'`).
    - Resolves live room dimensions via `formulateAreaMetrics(area)`.
    - Adapts control instructions specifically for `'Arden Denis'` (`W/A/S/D` + `O` bark) vs `'Cedella'` / `'Standard'` (`Arrow` keys + `S` bark), plus shared interaction keys (`Space` jump, `H` love, `P` pet, `L` lean, `C` collar grasp, `T` camera toggle, `R` mount info, `Shift-R` rider info).
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Primary Consumers
- `src/System/AI/In-Game/Category/UI/Play_Area/Lifecycle/SessionEffects.ts` (`getDynamicWelcomeMessage`).
- `src/System/Engine/index.tsx` (`WELCOME_MESSAGE`, `getDynamicWelcomeMessage`).
