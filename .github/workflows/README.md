# GitHub Actions Workflows Reference — Poodle Ride Adventure

This directory contains all **9 GitHub Actions YAML workflows** and the immutable dependency lockfile (`actions.lock`) for **Poodle Ride Adventure**. The offline distribution architecture mirrors the standardized catalog pattern established in *Opossum Ride Adventure* while preserving all Poodle Ride Adventure craftsmanship invariants.

---

## 1. Core CI & Web Deployment Workflows (Locked by `scripts/verify_build_config.mjs`)

| Workflow File | Triggers | Purpose & Output |
|---|---|---|
| `ci.yml` | `push` / `pull_request` on `main`, `workflow_dispatch` | Read-only quality gate (`Verify Build & Config Lock`): runs `npm run verify:config`, `npm run lint`, installs polyglot compilers, builds `Poodle_Ride_Adventure/`, and runs `compile_polyglot_assets.mjs --strict`. |
| `deploy.yml` | `push` on `Stable`, `workflow_dispatch` | Builds and commits the verified web bundle (`Poodle_Ride_Adventure/`, `.htaccess`, `sw.js`, `.cpanel.yml`, `scripts/`) linearly to `Stable` for cPanel deployment. Never pushes to `main`. |

> **Do not modify `ci.yml`, `deploy.yml`, or their pinned `actions.lock` entries** without updating `scripts/verify_build_config.mjs` intentionally—they are anti-drift locked.

---

## 2. Offline Distribution Workflows (7 Standardized Distros)

All seven `distro-*.yml` workflows trigger on **`push` to `Stable`**, **`pull_request` to `Stable`** (verifying `main` → `Stable` PRs), and **`workflow_dispatch`** (manual runs on any branch). Every workflow runs `npx tsc --noEmit`, builds via `vite.offline.config.ts`, and passes the **8-Point Scientific Offline Verification Suite** (`npm run test:offline`).

| Workflow File | `VITE_DISTRO_TARGET` | Canonical Artifacts & Checksums | Interstitial Ads | Landing Nav & Footer Links |
|---|---|---|---|---|
| `distro-offline-web.yml` | `offline-html` | `Poodle_Ride_Adventure.zip` (`Poodle_Ride_Adventure/` with `bin/poodle-ride-adventure`, `PLAY_LINUX.sh`, `README_OFFLINE.txt`), `SHA256SUMS.txt` | **Excluded** (Ad-Free) | **Removed** |
| `distro-linux-appimage-deb.yml` | `linux-appimage` | `Poodle_Ride_Adventure_amd64.deb`, `Poodle_Ride_Adventure_arm64.deb`, `Poodle_Ride_Adventure_x86_64.AppImage`, `Poodle_Ride_Adventure_arm64.AppImage`, `SHA256SUMS_<arch>.txt` (Linux Mint MATE, LMDE, Debian, Raspberry Pi, Crostini; **Zero Snap**) | **Excluded** (Ad-Free) | **Removed** |
| `distro-debian-and-mint-iso.yml` | `linux-debian-iso`, `linux-mint-mate-iso`, `linux-mint-lmde-iso` | `Poodle_Ride_Adventure_Debian_Live.iso`, `Poodle_Ride_Adventure_Linux_Mint_MATE.iso`, `Poodle_Ride_Adventure_Linux_Mint_LMDE.iso`, `SHA256SUMS_<edition>.txt` | **Excluded** (Ad-Free) | **Removed** |
| `distro-ubuntu.yml` (`.deb` job) | `linux-ubuntu-deb` | `Poodle_Ride_Adventure_Ubuntu_amd64.deb`, `Poodle_Ride_Adventure_Ubuntu_arm64.deb`, `SHA256SUMS_ubuntu_<arch>.txt` (**Zero Snap**) | **Retained** (Ubuntu `.deb` exclusive) | **Removed** |
| `distro-ubuntu.yml` (Live ISO job) | `linux-ubuntu-iso` | `Poodle_Ride_Adventure_Ubuntu_Live.iso`, `SHA256SUMS_ubuntu_live.txt` | **Excluded** (Ad-Free) | **Removed** |
| `distro-freedos-iso.yml` | `freedos` | `Poodle_Ride_Adventure_FreeDOS.iso` (bootable El Torito + Joliet/Rock Ridge LFN + 8.3), `Poodle_Ride_Adventure_FreeDOS_1440K.img` (1.44 MB FAT12 floppy), `Poodle_Ride_Adventure_FreeDOS.zip` (FDNPKG), `SHA256SUMS_FREEDOS.txt` (`Poodle_Ride_Adventure.exe` LFN + `PRA.EXE` 8.3) | **Excluded** (Ad-Free) | **Removed** |
| `distro-chromeos.yml` | `chromeos` | `Poodle_Ride_Adventure_ChromeOS.zip` (offline HTML + `manifest.webmanifest` + `sw.js` + 192/512/maskable Shelf PNG icons + `README_CHROMEOS.txt`), `SHA256SUMS_CHROMEOS.txt` | **Excluded** (Ad-Free) | **Removed** |
| `distro-everdrive.yml` | `everdrive` | `Poodle_Ride_Adventure_EverDrive.zip` (`PRA_CART.BIN` verified binary cartridge, `bin/poodle-ride-adventure`, `bin/pra-everdrive-tool`, `PLAY_EVERDRIVE_LINUX.sh`, `c_core/`, `web_offline/`, `EVERDRIVE_MANIFEST.json`, `LICENSE`, `LICENSE-CC-BY-SA-4.0`), `SHA256SUMS_EVERDRIVE.txt` | **Excluded** (Ad-Free) | **Removed** |

*(For reference: the online web edition built by `deploy.yml` with `vite.config.ts` keeps both interstitial ads and Landing Page navigation/footer links completely unchanged.)*

---

## 3. Shared Offline Craftsmanship & Accessibility Invariants

- **Standardized Native C11/C++17 Linux & ISO Execution (Opossum Ride Adventure Format)**: All Linux `.deb`, `.AppImage`, Debian/Mint/LMDE Live ISOs, Ubuntu `.deb` & Live ISO, Offline HTML Linux bundles, and EverDrive Linux bundles execute a real compiled C11/C++17 host (`linux/src/pra_compute_core.c` + `pra_hardware_guard.h` + `pra_speech_bridge.h` + `pra_linux_launcher.cpp`, verified by `--verify --selftest` in CI) opening a clean non-kiosk Chromium `--app` (`--start-maximized`, `--window-size=1920,1080`, `--force-renderer-accessibility`) or Firefox window — strictly without `--kiosk`, WebKitGTK default locks, or deprecated `--enable-speech-dispatcher` flags — so **`Ctrl+W`** cleanly exits back to the desktop (`Ctrl+W` always preferred over `Ctrl+Q`), Orca Arrow-key Browse Mode works immediately without needing `Tab`, and **`Shift-Z-Z`** English RP `Female 1` TTS operates reliably.
- **HUD Placement (v0.9.9.7)**: Visual HUD is always rendered strictly **above** the canvas element, expanded to full viewport with zero visual noise.
- **Play Area Menu Ergonomics**: Header and below-canvas footer are omitted in offline distros; the menu bar starts hidden and toggles via **`Alt+Shift+F`**, places **Return to Landing Page** on the far left, and omits expand/collapse buttons on desktop/cartridge offline distros.
- **Screenshots**: Default screenshot captures the pure scene without HUD overlay; a dedicated **Take Screenshot With HUD Info** button captures the scene with HUD context.
- **Centralized TTS & Screen Readers**: **`Shift-Z-Z`** toggles internal TTS ON/OFF (default **English RP `Female 1`**; zero pitch shift & anti-overlap on Chrome OS) while preserving OS screen readers (`Orca`, `ChromeVox`, `PROVOX`, `ASAP`, `BRLTTY`) without intercepting `Insert+S` or `Ctrl+Alt+Z`.
- **Zero-Snap Enforcement**: Linux `.deb`/`.AppImage` and Ubuntu `.deb` workflows fail immediately if `snapcraft.yaml` or `snap/` exists.
- **POSIX Safety**: Debian `.deb` content previews use `dpkg-deb --contents "${DEB_OUT}" | awk 'NR<=30'` instead of `| head -n 30` to avoid `SIGPIPE` failures under `set -euo pipefail`.

---

## 4. Actions Dependency Lockfile (`actions.lock`)

`actions.lock` (schema `v0.0.3`) tracks all **9 workflows** (`ci.yml`, `deploy.yml`, and all 7 `distro-*.yml` files) and pins every action to its verified immutable SHA:

- `actions/checkout@v4` → `sha1-11d5960a326750d5838078e36cf38b85af677262`
- `actions/setup-node@v4` → `sha1-49933ea5288caeca8642d1e84afbd3f7d6820020`
- `actions/upload-artifact@v4` → `sha1-ea165f8d65b6e75b540449e92b4886f43607fa02`
