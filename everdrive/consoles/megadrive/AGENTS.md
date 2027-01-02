# Mega EverDrive (X3/X5/X7/PRO) — Sega Mega Drive / Genesis (Motorola 68000) Port Guidelines

- Target Hardware: Sega Mega Drive / Genesis via Mega EverDrive X3, X5, X7, and PRO.
- Format: Flat Motorola 68000 ROM (`.bin`), TMSS-unlocked (`$A14000`), `"SEGA MEGA DRIVE "` header at `0x0100`, verified 16-bit big-endian checksum at `0x018E`.
- Toolchain: `m68k-linux-gnu-gcc -m68000 -ffreestanding -nostdlib`, `gen_pcm_voice.sh` (`espeak-ng -v en-gb-x-rp+f1` -> 8 kHz 8-bit unsigned PCM), and `pra-everdrive-tool --patch-md`.
- Audio Accessibility: Real spoken English self-voicing directly through Yamaha YM2612 Channel 6 DAC (`$A04000/$2A`), paired with SN76489 PSG (`$C00011`) 400ms/300ms 1-2-3 gallop rhythms and pitch-scaled BOW barks with acoustic echo.
- Protected Craftsmanship: VDP 320x224 visual HUD strictly ABOVE playfield canvas (`v0.9.9.7`), Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug), 19.5 ft Sky Ramp, Dishwasher Room `"Hot water supply: ON"`, and all 4 crafted poodles with head stability.
