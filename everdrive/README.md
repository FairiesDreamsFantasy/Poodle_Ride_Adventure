# Poodle Ride Adventure — EverDrive Multi-Console Native Hardware ROM Suite

**Version**: `0.9.9.9.3`  
**License**: `GPL-3.0-or-later` & `CC-BY-SA-4.0`

## Pure Hardware Machine Code (Zero HTML / Zero JavaScript)

Real EverDrive flash cartridges execute directly on console silicon without web browsers, HTML, or JavaScript. This directory compiles authentic, hardware-checksummed native CPU ROMs for **all four major EverDrive console families**, verified by our ANSI C11 multi-console hardware ROM patcher/verifier (`src/pra_everdrive_core.c`):

1. **NES (`consoles/nes/Poodle_Ride_Adventure_NES.nes`) — EverDrive N8 / Pro**
   - Pure MOS 6502 / Ricoh 2A03 assembly (`ca65` / `ld65`), exact 40,976-byte iNES v1.0 NROM-256 ROM.
   - Native 2A03 APU Pulse/Triangle/Noise synthesis for `400ms` (24-frame) Standard "A" and `300ms` (18-frame) Standard "AA" 1-2-3 gallop cadences, pitch-scaled BOW barks with acoustic echo (`150ms`/`120ms`), petting cues, and distinct room earcons.
2. **SNES (`consoles/snes/Poodle_Ride_Adventure_SNES.sfc`) — FXPak Pro / SD2SNES**
   - Pure WDC 65C816 / Ricoh 5A22 assembly (`ca65 --cpu 65816` / `ld65`), exact 131,072-byte LoROM with mathematically patched `$7FDC..$7FDF` complement + checksum.
   - Authentic Sony SPC700 IPL upload (`$2140..$2143`) driving a native S-DSP BRR synthesizer for gallop, BOW bark + echo, petting, and room earcons.
3. **Sega Mega Drive / Genesis (`consoles/megadrive/Poodle_Ride_Adventure_MegaDrive.bin`) — Mega EverDrive X3 / X5 / X7 / PRO**
   - Pure freestanding Motorola 68000 C11 + 68K boot assembly (`m68k-linux-gnu-gcc`), TMSS unlock (`$A14000`), `"SEGA MEGA DRIVE "` header, and verified 16-bit big-endian checksum at `0x018E`.
   - **Self-Voicing Accessibility on 16-bit Silicon**: Speaks poodle names, Level 0 Rasta-Manor rooms, welcome status, and petting cues aloud using 8 kHz 8-bit unsigned PCM played directly through the Yamaha YM2612 Channel 6 DAC (`$A04000/$2A`), paired with SN76489 PSG gallop/bark audio.
4. **Nintendo 64 (`consoles/n64/Poodle_Ride_Adventure_N64.z64`) — EverDrive 64 v2.5 / v3 / X7**
   - Pure MIPS R4300i C11 compiled via official open-source `libdragon` (`ghcr.io/dragonminded/libdragon:latest`), valid `.z64` Big-Endian header + open-source IPL3 + DragonFS `rom:/`.
   - **Full English RP Female 1 Self-Voicing + Stereo Audio + Rumble Pak**: Pre-rendered `.wav64` voice narration clips (`espeak-ng -v en-gb-x-rp+f1` -> `audioconv64`), 320×240 16-bit framebuffer, stereo echo, and Rumble Pak haptic gallop beats.

All four console ROMs strictly enforce the protected craftsmanship invariants: Visual HUD strictly **ABOVE** the playfield canvas (`v0.9.9.7`), Level 0 Rasta-Manor starting point (`Floor Foyer` pink-and-white ceramic tiles with no rug, `19.5 ft` Sky Ramp, `Garden` North Wind Chimes / South Subway, `Dishwasher Room` `"Hot water supply: ON"`), Zero-Fallback explicit entries for all 4 crafted poodles, warm dry noses with mirror shine, and standardized head stability.

## Local Build & Verification

```bash
make -C everdrive clean all selftest
```
