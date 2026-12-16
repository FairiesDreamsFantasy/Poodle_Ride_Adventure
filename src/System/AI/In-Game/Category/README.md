# System/AI/In-Game/Category

Domain-organized In-Game AI modules keeping gameplay narration, acoustics, world mechanics, rendering, and UI orchestration strictly separated by concern.

## Contents
- **`AGENTS.md`**: Directory protection notice enforcing 2000% ultra-broad protections.
- **`index.tsx`**: Category barrel re-exporting `./General` and `./Accessibility`.
- **`Accessibility/`**: Accessible screen-reader narration (`Narration/Rider/`, `Narration/Animal/`, `Narration/Arena/`, `Narration/Position/`, `Narration/Welcome_Message/`), spatial radar (`Radar/`), and multi-tap key inspection (`Key_Taps/`).
- **`Animal/`**: In-game companion AI (`Poodle/` crafted/classic profiles and `Selection_Screen/` handlers).
- **`Arena/`**: Spatial metrics (`formulateAreaMetrics`), arena configurations, and Rasta-Manor transition orchestration (`Manorsville/Rasta-Manor/Transitions/`).
- **`Audio/`**: Unified in-game audio dispatch helpers.
- **`Building_Blocks/`**: World structure AI for `Door/` (`Crafted/`), `Obstacles/`, `Ramps/`, and `World/` bounds.
- **`Components/`**: Shared in-game component AI (`Menu_Bars/`, `General/`).
- **`DOM/`**: Focus and canvas accessibility DOM coordination.
- **`General/`**: Core In-Game Category helper exports.
- **`Sound/`**: Surface profile resolution (`SurfaceProfilesAI`), layered carpet/tile acoustics (`LayeredSurfaceAI`), movement acoustics (`MovementAcousticsAI`), and Eyring-Norris reverb (`ReverbProfileAI`).
- **`System_Defaults/`**: Standardized default runtime policies for In-Game AI.
- **`TTS/`**: Speech queue, locale cadence, and announcement prioritization.
- **`UI/`**: Play Area lifecycle (`Lifecycle/SessionEffects.ts`), movement tick loop (`Movement/`), keyboard dispatch (`Input/`), actions (`Actions/`), and Storybook toy handling (`Toys/`).
- **`Visuals/`**: Frame orchestration (`Canvas/CanvasRenderer.ts` supporting Rider View 2-D/3-D/Active3D and calibrated Rider POV) and animation pipelines.
- **`World/`**: World-level state and environmental AI helpers.
