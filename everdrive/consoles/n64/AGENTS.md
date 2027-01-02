# EverDrive 64 (v2.5 / v3 / X7) — Nintendo 64 (MIPS R4300i) Port Guidelines

- Target Hardware: Nintendo 64 via EverDrive 64 v2.5, v3, and X7.
- Format: Big-Endian `.z64` ROM (`0x80371240` magic, open-source libdragon IPL3, DragonFS `/rom/`).
- Toolchain: Official `libdragon` (`ghcr.io/dragonminded/libdragon:latest`, `mips64-elf-gcc`, `audioconv64`, `mkdfs`, `n64tool`) + `gen_n64_voices.sh` (`espeak-ng -v en-gb-x-rp+f1`).
- Audio & Haptic Accessibility: Pre-rendered English RP Female 1 `.wav64` self-voicing narration for all 4 crafted poodles, all Level 0 Rasta-Manor rooms, compass headings, and controls; stereo acoustic echo (`150ms` / `120ms`); 400ms / 300ms 1-2-3 gallop cadences; and Rumble Pak haptic feedback.
- Protected Craftsmanship: 320x240 16-bit color framebuffer with HUD strictly ABOVE playfield canvas (`v0.9.9.7`), Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug), 19.5 ft Sky Ramp, Garden (North Wind Chimes / South Subway), Dishwasher Room (`Hot water supply: ON`), and all 4 crafted poodles with warm dry noses and locked head stability.
