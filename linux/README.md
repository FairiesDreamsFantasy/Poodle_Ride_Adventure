# Native Linux Host (`linux/`) — Poodle Ride Adventure

This directory contains the native **C11/C++17 Linux host launcher and payload integrity verifier** shared by:

- `.github/workflows/distro-offline-web.yml` (`Poodle_Ride_Adventure.zip` via `PLAY_LINUX.sh`)
- `.github/workflows/distro-linux-appimage-deb.yml` (`.deb` and `.AppImage` for `amd64`/`x86_64` and `arm64`)
- `.github/workflows/distro-debian-and-mint-iso.yml` (Debian Live, Linux Mint MATE, and LMDE Live ISOs)
- `.github/workflows/distro-ubuntu.yml` (Ubuntu `.deb` for `amd64`/`arm64` and Ubuntu Live ISO)

## Build Targets (`Makefile`)

```bash
# Default host build -> linux/build/poodle-ride-adventure
make -C linux all

# Canonical x86_64 build -> linux/build/poodle-ride-adventure-x86_64
make -C linux ARCH=x86_64 all

# Cross-compiled ARM64 build -> linux/build/poodle-ride-adventure-arm64
# (requires gcc-aarch64-linux-gnu and g++-aarch64-linux-gnu)
make -C linux ARCH=arm64 all

# Verify offline payload integrity (64-bit FNV-1a checksum + 60fps Q16 pacer)
./linux/build/poodle-ride-adventure-x86_64 --verify --payload-dir ./dist-offline
```

## Architecture Guarantees

- **Zero external runtime dependencies** beyond POSIX, `libc`, and `pthread` (`-static-libstdc++ -static-libgcc`).
- **Canonical payload auto-discovery**: Resolves `--payload-dir`, AppImage `$APPDIR/usr/share/poodle-ride-adventure`, Offline HTML `bin/..`, `/opt/poodle-ride-adventure`, and `/usr/share/poodle-ride-adventure`.
- **Sandboxed local loopback server**: Serves the offline bundle over an ephemeral `127.0.0.1` port with strict `realpath()` traversal protection.
- **Accessibility parity**: Exports `ACCESSIBILITY_ENABLED=1`, `GTK_MODULES=gail:atk-bridge`, and `QT_ACCESSIBILITY=1` for Orca / AT-SPI2 / PipeWire / Speech-Dispatcher (`en-gb-x-rp`, `FEMALE1`).
