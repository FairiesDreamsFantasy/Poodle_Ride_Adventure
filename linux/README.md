# Native Linux Host (`linux/`) — Poodle Ride Adventure (v0.9.9.9.2)

This directory contains the native **C11/C++17 Fullscreen Linux Game Host, Physics/Geometry Compute Core, and Payload Integrity Verifier** shared by:

- `.github/workflows/distro-offline-web.yml` (`Poodle_Ride_Adventure.zip` via `PLAY_LINUX.sh`)
- `.github/workflows/distro-linux-appimage-deb.yml` (`.deb` and `.AppImage` for `amd64`/`x86_64` and `arm64`)
- `.github/workflows/distro-debian-and-mint-iso.yml` (Debian Live, Linux Mint MATE, and LMDE Live ISOs)
- `.github/workflows/distro-ubuntu.yml` (Ubuntu `.deb` for `amd64`/`arm64` and Ad-Free Ubuntu Live ISO)
- `.github/workflows/distro-everdrive.yml` (`Poodle_Ride_Adventure_EverDrive.zip` via `PLAY_EVERDRIVE_LINUX.sh` + `PRA_CART.BIN`)

## Build & Self-Test Targets (`Makefile`)

```bash
# Default host build -> linux/build/poodle-ride-adventure
make -C linux all

# Canonical x86_64 build -> linux/build/poodle-ride-adventure-x86_64
make -C linux ARCH=x86_64 all

# Cross-compiled ARM64 build -> linux/build/poodle-ride-adventure-arm64
# (requires gcc-aarch64-linux-gnu and g++-aarch64-linux-gnu)
make -C linux ARCH=arm64 all

# Run C11 scientific compute selftest + payload FNV-1a-64 & IEEE 802.3 CRC-32 verification
./linux/build/poodle-ride-adventure-x86_64 --verify --selftest --payload-dir ./dist-offline
```

## Computer Science Architecture Guarantees

- **True Native Full-Screen Linux Game Window**: Dynamically loads `libgtk-3.so.0` + `libwebkit2gtk-4.1.so.0` (with `libwebkit2gtk-4.0.so.37` fallback for Debian 12/Mint 21/LMDE 6) via POSIX `dlopen()` (`-ldl`) — zero browser tabs/URL bars/chrome, zero compile-time header lock-in for `x86_64` and `arm64` cross-compilation, and automatic `--kiosk --start-fullscreen` fallback if WebKitGTK is not installed.
- **Native Hotkeys**: `F11` toggles fullscreen/windowed mode directly via `gdk_event_get_keyval` (plus `--fullscreen` / `--windowed` CLI flags), while `Alt+Shift+F` (Menu) and `Shift-Z-Z` (TTS / Orca) remain preserved.
- **Real C11 Compute & Simulation Core (`src/pra_compute_core.c`)**:
  - IEEE 802.3 CRC-32 (`0xCBF43926` verified) + 64-bit FNV-1a (`0x85944171f73967e8` verified)
  - Q16.16 fixed-point precision constants (Sky Ramp `19.5 ft`, 60 FPS pacer `16667 us`, 400ms/300ms gallop cadence)
  - 2D Kinematics integrator (`pra_step_kinematics_2d`), Kay-Kajiya 2D Ray-AABB intersection solver (`pra_raycast_aabb_2d`), 8-cardinal spatial bearing solver, and 64-sample circular ring-buffer frame profiler.
- **Live Loopback Native Bridge (`/api/native/*`)**: Ephemeral `127.0.0.1` HTTP/1.1 host with strict `realpath()` traversal protection serving `/api/native/health`, `/api/native/telemetry` (real `/proc/cpuinfo` & `/proc/meminfo`), `/api/native/kinematics`, `/api/native/raycast`, `/api/native/fullscreen`, and `/api/native/shutdown`.
- **Accessibility Parity**: Exports `ACCESSIBILITY_ENABLED=1`, `GTK_MODULES=gail:atk-bridge`, and `QT_ACCESSIBILITY=1` for Orca / AT-SPI2 / PipeWire / Speech-Dispatcher (`en-gb-x-rp`, `FEMALE1`).
