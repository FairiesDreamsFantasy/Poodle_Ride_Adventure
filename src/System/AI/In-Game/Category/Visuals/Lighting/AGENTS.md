# Visuals Lighting AI Subsystem Protection Notice

This directory (`src/System/AI/In-Game/Category/Visuals/Lighting/`) is protected under **2000% Ultra-Broad Protections** and **10000% Anti-Tamper Code Preservation**.

## Purpose & Scientific Invariants
- Houses `CharacterLightingAI.ts`, which guarantees **independent, constant self-lit character brightness** (inspired by *Opossum Ride Adventure*) across all lighting conditions (`Day`, `Evening`, `Night`) and all visual modes (`2D`, `3D`, `Active3D`, `Simulated3D`, `Vintage3D`, `3DPlus`, `Super3D`, `Hybrid`, `Polygons`, `Pixelations`).
- Never dim, tint, desaturate, or apply environmental darkening passes on top of rendered characters.
- Never alter protected character renderers (`PoodleRenderer.ts`, `Poodle3DRenderer.ts`, `AnninneAmeliaRenderer.ts`, `DymondRenderer.tsx`, `AbigailRenderer.ts`, `ClassicWhitePoodle`, `Olga-Olivia`/`Priscilla`) — lighting isolation MUST remain strictly in the compositor layer.
