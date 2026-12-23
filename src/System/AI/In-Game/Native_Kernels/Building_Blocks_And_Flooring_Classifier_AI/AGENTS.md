# Building Blocks & Flooring Classifier AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Building_Blocks_And_Flooring_Classifier_AI/`) implements architectural structure auditing and spatial flooring classification (`pra_ai_floor_*`):
1. **Priority-Layered Spatial Flooring Classifier**: Resolves `(x, y)` coordinates across registered building-block rectangles with explicit z-priority (rugs over hardwood, bridges over gravel, porch decks over lawn) without assumptions.
2. **Tea Room Accessibility & Doorway Auditor**: Validates East and South doorway thresholds (`30–40 ft`) and enforces table clearance away from the `Y = 200` central travel corridor.
3. **Dishwasher Room Insulated Pipe & Valve Monitor**: Verifies North-wall insulated pipes and the red `"Hot water supply On/Off"` valve (`"ON"` active state).
4. **Rasta-Manor Lobby Northeast Elevator Detector**: Confirms steel elevator deck proximity and floor-beep/hum readiness.
5. **Dynamic Arena Biome Flooring Inferrer**: Maps dynamic arena biome + elevation + moisture parameters to calibrated indoor/outdoor surface material IDs.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_floor_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
