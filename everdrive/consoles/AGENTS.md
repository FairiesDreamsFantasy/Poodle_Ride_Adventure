# EverDrive Native Console Ports — Agent Guidelines (27000% Ultra-Broad Protection)

All subdirectories under `everdrive/consoles/` contain **pure native console machine-code source** (6502 assembly, 65C816 assembly, Motorola 68000 C/ASM, MIPS R4300i C via libdragon) with **ZERO HTML and ZERO JavaScript**.

## Protected Invariants Across All Consoles
- HUD MUST always render strictly **ABOVE** the playfield canvas (Version 0.9.9.7 specification).
- Level 0 (Rasta-Manor) is the official starting point: Floor Foyer pink-and-white ceramic tiles (no rug), 19.5 ft Sky Ramp, Garden (North Wind Chimes / South Subway), and Dishwasher Room (insulated pipes + `"Hot water supply: ON"` red valve).
- Zero-Fallback explicit character entries for all four crafted poodles: Abigay Rose Kone, Anninne-Amelia Rose Julisus, Dymond Daisy Qin-Reynolds, and Abigail Marigold Kenyatta.
- Standardized 1-2-3 gallop cadences (`400ms` Standard "A" and `300ms` Standard "AA"), pitch-scaled BOW barks with acoustic echo, and audio-first accessibility cues.
- Do NOT stub, delete, or inject HTML/JS web wrappers into any console ROM directory.
