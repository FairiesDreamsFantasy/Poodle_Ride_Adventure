# FXPak Pro / SD2SNES — SNES (Ricoh 5A22 65C816 + Sony SPC700) Port Guidelines

- Target Hardware: Super Nintendo / Super Famicom via FXPak Pro and SD2SNES.
- Format: 128 KiB LoROM (`.sfc`), verified `$7FDC..$7FDF` complement + 16-bit checksum.
- Toolchain: `ca65 --cpu 65816` / `ld65` (`cc65`) + `snes_tiles.py` 4bpp S-PPU graphics generator + `pra-everdrive-tool --patch-snes`.
- Audio Accessibility: Native Sony SPC700 IPL handshake + S-DSP BRR synthesizer playing 400ms/300ms 1-2-3 gallop cadences, pitch-scaled BOW barks with acoustic echo, petting shimmer, and room navigation earcons.
- Protected Craftsmanship: Mode 1 visual HUD strictly ABOVE playfield canvas (`v0.9.9.7`), Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug), 19.5 ft Sky Ramp, Dishwasher Room hot water valve, and all 4 crafted poodles with head stability.
