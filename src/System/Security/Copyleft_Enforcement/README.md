# System / Security / Copyleft_Enforcement

GNU GPL v3 Section 6 Anti-Tivoization & Unauthorized DRM Prevention System for **Poodle Ride Adventure**, ported with full precision from *Opossum Ride Adventure*.

## Code Inventory
- **`Environment/`**: Zero-fingerprinting `RuntimeSnapshot.ts` (`captureRuntimeSnapshot`) safe for Tor, LibreWolf, screen readers, and offline environments.
- **`Browsers_And_OS/`**: Houses relocated & fortified **`Supported_Browsers/`**, **`Supported_OSs/`** (`FreeDOS/`, `Linux/` incl. Linux Mint/Pop!_OS/TUXEDO/Trisquel, `Android/`, `iOS/`, plus BSD/Haiku/ReactOS), **`OEM_Open_Systems/`** (FreeDOS OEM, Linux Mint OEM, System76, TUXEDO, Ubuntu/Debian/Fedora/Trisquel/ReactOS OEM pre-installs), and `OpenBrowserAndOSRegistry.ts`.
- **`Firmware_And_BIOS/`**: `FirmwareBiosRegistry.ts` guaranteeing universal fail-open support across **Legacy BIOS**, **Open-Source BIOS/Firmware** (Coreboot, Libreboot, Canoeboot, SeaBIOS, Dasharo, Heads, LinuxBoot, U-Boot, TianoCore EDK II/OVMF, OpenBIOS, OpenFirmware, Petitboot, Tow-Boot, oreboot), **Modern UEFI**, **Custom BIOS**, and **Other/Unreported BIOS types**.
- **`Homebrew_And_Modded_Consoles/`**: `HomebrewRegistry.ts` permitting open Linux handhelds (Steam Deck, Miyoo/OnionOS, Anbernic/ArkOS/MuOS/ROCKNIX, RetroArch, Batocera, PortMaster) and user-modified gaming consoles (Atmosphère/Hekate/Switchroot Switch, Homebrew Channel Wii, Aroma/Tiramisu Wii U, Luma3DS, HENkaku/VitaShell PS Vita, GoldHEN/PS4-Linux PlayStation, Xbox Dev Mode Homebrew) **prior** to closed-wrapper checks.
- **`Open_Forks/`**: `ForkCompatibilityAI.ts` guaranteeing full GPL v3 freedom for community web forks (any domain, localhost, offline `file://`) and DRM-free desktop/mobile wrappers (Electron, Tauri, Capacitor, Cordova, NW.js).
- **`DRM_Detectors/`**: Modular two-factor `MediaAndPlatformDetectors.ts` isolating Physical Optical Disc DRM, DRM-locked Digital Wrappers, Server-Side Cloud License Walls, Analog VHS/Cassette DRM, Nintendo Switch Commercial DRM Cartridges, and Closed Proprietary Console SDK Wrappers.
- **`General/index.tsx`**: Clean orchestrator `evaluateCopyleftCompliance()`, `COPYLEFT_MESSAGES`, `PIRATED_SWITCH_CARTRIDGE_CONFIG`, and `LEVEL_1_FAIRY_SIGN_CONTENT`.
- **`General/LicenseSpdxVerify.rs`**: Rust SPDX license header verification reference.
- **`Switch_Degradation/`**: Fully isolated Controlled Degradation runtime for unauthorized Nintendo Switch DRM cartridges.
- **`index.tsx`**: Accessible `CopyleftEnforcementNotice` React component (`role="alert"`, `aria-live="assertive"`) and `CopyleftEnforcement` coordinator.
- **`ultra_scientific_test.ts`**: Automated verification suite covering every DRM detector, Switch degradation invariant, privacy browser, open OS, legitimate GPL v3 fork, and modified gaming console.
- **`AGENTS.md`**: Folder protection notice (included in every specialized subdirectory).
