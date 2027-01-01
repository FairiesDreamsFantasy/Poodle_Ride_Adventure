# Poodle Ride Adventure — EverDrive Native C11 Cartridge & Linux Fullscreen Package

**Version**: `0.9.9.9.2`  
**License**: `GPL-3.0-or-later`

## Real Compiled Computer Science Architecture

This directory compiles a standalone ANSI C11 binary tool (`pra-everdrive-tool`) linked directly against the shared scientific compute core (`../linux/src/pra_compute_core.c`).

1. **Binary Cartridge Image (`PRA_CART.BIN`)**:
   - **64-byte Dual-Endian Header**: Magic `PRA!CART`, dual big-endian + little-endian format version, ASCII release version `0.9.9.9.2`, Q16.16 fixed-point Sky Ramp width (`19.5 ft`), 400ms/300ms gallop cadence constants, v0.9.9.7 HUD-above-canvas bitflag, 64 KiB bank count, FNV-1a-64 digest, payload IEEE 802.3 CRC-32, and header IEEE 802.3 CRC-32.
   - **64-byte Directory Records**: Exact offsets, byte lengths, IEEE 802.3 CRC-32, and FNV-1a-64 digests for `index.html`, `Assets/JS/index.js`, `Assets/CSS/Game_Style.css`, and `LICENSE`.
   - **16-byte Integrity Footer**: Magic `PRA!END!`, total image byte length, and whole-image IEEE 802.3 CRC-32.
2. **Native Full-Screen Linux Runtime Included**:
   - The EverDrive release archive (`Poodle_Ride_Adventure_EverDrive.zip`) also ships the compiled `poodle-ride-adventure` C11/C++17 full-screen GTK3/WebKitGTK Linux binary (`bin/poodle-ride-adventure`) and `PLAY_EVERDRIVE_LINUX.sh`, so inserting the SD card into any Linux desktop launches Poodle Ride Adventure purely as a full-screen native Linux game.

## Local Build & Verification

```bash
make -C everdrive all
./everdrive/build/pra-everdrive-tool --selftest --build ./dist-offline ./everdrive/build/PRA_CART.BIN
./everdrive/build/pra-everdrive-tool --verify ./everdrive/build/PRA_CART.BIN
```
