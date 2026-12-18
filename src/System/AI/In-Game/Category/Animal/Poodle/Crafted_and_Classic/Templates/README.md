# Crafted_and_Classic / Templates

Zero-hardcode declarative templates for registering established and **future Crafted & Classic poodles** into the scientific gallop, Smart Gait, and running-jump kinematics engine.

## Code Inventory
- **`CraftedPoodleKinematicsTemplate.ts`**:
  - `CraftedPoodleKinematicsProfile` & `FutureCraftedPoodleKinematicsConfig`: Declarative schema specifying `gallopIntervalMs` (400ms, 300ms, or any future cadence), `baseGallopStrideFeet`, `runUpWindowMs`, `runningJumpBaseDistanceFeet`, `allowsAdjustableGait`, `allowsSmartGait`, and optional `lockedGait`.
  - `createFutureCraftedPoodleProfile(config)`: Template factory producing validated profiles for any future crafted poodle with zero hardcoded `if/else` branching.
  - `CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY`: Explicit registry for Abigay Rose Kone (400ms), Anninne-Amelia Rose Julisus (400ms), Dymond Daisy Qin-Reynolds (400ms), Abigail Marigold Kenyatta (300ms), and Classic White Poodle (400ms, Gallop-locked).
  - `registerCraftedPoodleKinematicsProfile(profile)`: Runtime registration hook for future crafted poodles.
  - `resolveCraftedClassicKinematics(animalName)` & `isCraftedOrClassicPoodle(animalName)`: Zero-Fallback lookup explicitly returning `null` for Babylonian characters (`Olga-Olivia`, `Chloe Joseph Gray-Michaels`, `Priscilla`).
- **`AGENTS.md`**: Folder protection notice.
