# Accessibility / Narration

Root container and barrel for all TTS-ready descriptive narration subsystems covering arenas, coordinates/lanes, mounts, riders, and game welcome announcements.

## Directory Structure
- **`index.ts`**: Barrel re-exporting `./Arena`, `./Position`, `./Rider`, `./Animal`, and `./Welcome_Message`.
- **`Arena/`**: Area/level double-tap spatial descriptions (`a-a` / `u-u`).
- **`Position/`**: Calibrated position, compass degree bearing, metric/imperial distance, and 3-lane telemetry formatting (`a-a-a` / `u-u-u`).
- **`Animal/`**: Mount narration engine (`MountNarrationEngine`) separating Crafted and Classic/Babylonian poodles (`R` key & mount selection UI).
- **`Rider/`**: Rider character profile narration engine (`RiderNarrationEngine`) for all 10 riders (`Shift-R` & rider selection UI).
- **`Welcome_Message/`**: Startup/reset welcome TTS compiler (`WelcomeMessageEngine`).
- **Polyglot Companion Suite** & **`AGENTS.md`**.
