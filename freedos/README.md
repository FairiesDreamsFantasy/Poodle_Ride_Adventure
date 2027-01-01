# Official FreeDOS Native Engine & Packaging (`freedos/`) — Poodle Ride Adventure

This directory contains the native **C11 FreeDOS engine, payload verifier, startup scripts, and FDNPKG metadata** built by `.github/workflows/distro-freedos-iso.yml` (and shared with `.github/workflows/distro-everdrive.yml`).

## Canonical Executables & LFN Driver Strategy

- **`Poodle_Ride_Adventure.exe`**: Canonical Long File Name (LFN) 32-bit DPMI executable for FreeDOS systems with **`DOSLFN.COM`** loaded.
- **`PRA.EXE`**: Guaranteed 8.3 short-name fallback executable when an LFN driver is not present.
- **`PRA16.EXE`**: Optional 16-bit Real Mode target (`ia16-elf-gcc`) for vintage PCs and 1.44 MB floppies.

`FDAUTO.BAT` (and `PLAY.BAT`) automatically load `C:\FDOS\BIN\DOSLFN.COM`, `C:\FDOS\BIN\SBEMU.EXE /OPL3`, and `C:\FDOS\BIN\CWSDPMI.EXE -p` when installed, switch to `\POODLE`, and launch `Poodle_Ride_Adventure.exe` first with automatic fallback to `PRA.EXE`.

## Build & Verification Targets (`Makefile`)

```bash
# Host POSIX CI self-test -> freedos/build/pra-dos-host --self-test
make -C freedos host-test

# Verify offline web bundle payload integrity
./freedos/build/pra-dos-host --verify --payload-dir ./dist-offline

# Cross-compile 32-bit DPMI DOS executables (PRA.EXE + Poodle_Ride_Adventure.exe)
make -C freedos djgpp CC_DJGPP=i586-pc-msdosdjgpp-gcc

# Optional 16-bit Real Mode target (PRA16.EXE)
make -C freedos ia16
```

## Deliverables Built by `distro-freedos-iso.yml`

1. **`Poodle_Ride_Adventure_FreeDOS.iso`**: Bootable FreeDOS Live CD/DVD/BD ISO-9660 image (El Torito floppy emulation via `BOOT/PRA1440.IMG` + Joliet/Rock Ridge LFN + 8.3 fallback) playable directly on boot or mounted inside FreeDOS.
2. **`Poodle_Ride_Adventure_FreeDOS_1440K.img`**: 1.44 MB FAT12 3.5" floppy disk image containing `\POODLE\PRA.EXE`, `FDAUTO.BAT`, and `LICENSE.TXT`.
3. **`Poodle_Ride_Adventure_FreeDOS.zip`**: FDNPKG-compatible archive (`POODLE/`, `APPINFO/POODLE.LSM`, `DOC/POODLE/`, `FDAUTO.BAT`).
4. **`SHA256SUMS_FREEDOS.txt`**: Verified SHA-256 checksums for all FreeDOS deliverables.
