# Native Linux Host (`linux/`) — Poodle Ride Adventure (v0.9.9.9.2)

This directory contains the native **C11/C++17 Linux Game Host, Physics/Geometry Compute Core, Hardware RAM Guard, Speech-Dispatcher Bridge, and Payload Integrity Verifier** shared across ALL Linux offline distributions:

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

# Run C11 scientific compute selftest + payload FNV-1a-64 & IEEE 802.3 CRC-32 + hardware & speech verification
./linux/build/poodle-ride-adventure-x86_64 --verify --selftest --payload-dir ./dist-offline
```

## Computer Science Architecture Guarantees (Opossum Ride Adventure Standard)

- **Non-Kiosk Standardized Window Format (Linux Mint MATE / LMDE / Debian / Ubuntu)**:
  - Launches Chromium/Chrome with `--app=file://<payload>/index.html --force-renderer-accessibility --autoplay-policy=no-user-gesture-required --lang=en-GB --js-flags=--max-old-space-size=<cap> --window-size=1920,1080 --start-maximized` or Firefox/Firefox ESR cleanly — **strictly WITHOUT `--kiosk`, WebKitGTK default locks, or deprecated `--enable-speech-dispatcher` flags**.
  - **`Ctrl+W`** immediately closes the game window and returns cleanly to the desktop (`Ctrl+W` is always preferred over `Ctrl+Q`).
  - **Orca Screen Reader & Arrow-Key Browse Mode** work immediately on launch without needing `Tab`, and **`Insert+S`** is never intercepted.
  - **`Shift-Z-Z`** toggles built-in English RP `Female 1` TTS ON/OFF, and **`Alt+Shift+F`** toggles the Play Area Menu Bar (HUD strictly above canvas per v0.9.9.7).
- **Native Speech-Dispatcher C ABI Bridge (`src/pra_speech_bridge.h`)**: Dynamically opens `libspeechd.so.2` via POSIX `dlopen()` to prime `espeak-ng` + English RP `Female 1` (`en-gb-x-rp` / `FEMALE1`), then cleanly closes its probe handle before supervising the game window so Orca never contends.
- **Native Hardware Anti-Spike RAM Guard (`src/pra_hardware_guard.h`)**: Reads `/proc/cpuinfo`, `/proc/meminfo`, and `sysconf(_SC_NPROCESSORS_ONLN)` to calculate a dynamic `256..512 MB` V8 heap ceiling.
- **Real C11 Compute & Simulation Core (`src/pra_compute_core.c`)**:
  - IEEE 802.3 CRC-32 (`0xCBF43926` verified) + 64-bit FNV-1a (`0x85944171f73967e8` verified)
  - Q16.16 fixed-point precision constants (Sky Ramp `19.5 ft`, 60 FPS pacer `16667 us`, 400ms/300ms gallop cadence)
  - 2D Kinematics integrator (`pra_step_kinematics_2d`), Kay-Kajiya 2D Ray-AABB intersection solver (`pra_raycast_aabb_2d`), 8-cardinal spatial bearing solver, and 64-sample circular ring-buffer frame profiler.
- **Optional Loopback C11 Compute API (`--serve-http` / `--no-browser`)**: Ephemeral `127.0.0.1` HTTP/1.1 host with strict `realpath()` traversal protection exposing `/api/native/{health,telemetry,kinematics,raycast,shutdown}`.
