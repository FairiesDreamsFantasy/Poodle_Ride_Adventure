# EverDrive N8 / Pro — NES (Ricoh 2A03 6502) Port Guidelines

- Target Hardware: Nintendo Entertainment System / Famicom via EverDrive N8 and EverDrive N8 Pro.
- Format: iNES v1.0 NROM-256 (`32 KiB` PRG-ROM + `8 KiB` CHR-ROM = `40,976` bytes exact).
- Toolchain: `ca65` / `ld65` (`cc65`) + deterministic `chr_tiles.py` 2bpp CHR-ROM generator.
- Audio Accessibility: Native Ricoh 2A03 APU Pulse/Triangle/Noise synthesis for 400ms (24-frame) and 300ms (18-frame) 1-2-3 gallop cadences, pitch-scaled BOW barks with acoustic echo, petting shimmer, and distinct room/poodle navigation earcons.
- Protected Craftsmanship: HUD strictly above playfield canvas (`v0.9.9.7`), Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles, 19.5 ft Sky Ramp, Dishwasher Room hot water valve, and all 4 crafted poodles.
