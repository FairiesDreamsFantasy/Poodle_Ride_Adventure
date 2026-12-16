# System/AI/In-Game

Real-time deterministic in-game AI runtime for **Poodle Ride Adventure**, governing movement stabilization, spatial orientation, accessibility narration, audio/reverb coordination, and gameplay UI lifecycle.

## Contents
- **`AGENTS.md`**: Directory protection notice enforcing 2000% ultra-broad protections.
- **`index.tsx`**: Main re-export entry point exposing `./General`.
- **`Algorithms/`**: Core in-game AI algorithmic utilities and shared computation helpers.
- **`Category/`**: Modular in-game AI domains (`Accessibility/`, `Animal/`, `Arena/`, `Audio/`, `Building_Blocks/`, `Components/`, `DOM/`, `General/`, `Sound/`, `System_Defaults/`, `TTS/`, `UI/`, `Visuals/`, `World/`).
- **`Drift_Guard/`**: Floating-point and coordinate stabilization subsystem (Kahan/Neumaier/Klein summation and head-stability invariance).
- **`Engine/`**: Multi-language simulation & physics kernels (`C`, `Python`, `CPP`, `CSharp`, `Rust`, `Assembly`, `Java`, `Swift`, `SQL`, `BASIC`) and `General/` fixed-step integrators.
- **`General/`**: Top-level In-Game AI helper entry point re-exported by `index.tsx`.
- **`Index/`**: Unified In-Game AI operational hub linking sub-engines and registries.
- **`Logic/`**: Canonical game state (`GameLogic`, `INITIAL_STATE`, `DIRECTIONS`, `GAME_WIDTH`, `GAME_HEIGHT`, `MOVE_COOLDOWN`) and wall/course helpers.
- **`Puzzle_Recognition/`**: In-game puzzle state evaluation and spatial trigger detection.
- **`Reverb_Control/`**: Acoustic room reverberation and echo routing controls.
