# System/AI

Central Artificial Intelligence subsystem for **Poodle Ride Adventure**, separating deterministic in-game simulation/accessibility AI from UI selection helpers and optional external Gemini integration.

## Contents
- **`AGENTS.md`**: Directory protection notice enforcing 2000% ultra-broad protections.
- **`Category/`**: Domain-level AI category controllers (`Building_Blocks/`, `UI/`) supporting structural world interactions and pre-game selection screens.
- **`External/`**: Server-proxied Gemini integration, model configuration (`Models.ts`), safety filters, and Smart Arena generation (`Smart_Arenas/`, `Arena/`, `Components/`, `Defaults/`, `General/`).
- **`In-Game/`**: Real-time gameplay AI engines, drift guard, accessibility narration/radar, physics simulation, audio/TTS coordination, visuals/canvas routing, and arena logic.
