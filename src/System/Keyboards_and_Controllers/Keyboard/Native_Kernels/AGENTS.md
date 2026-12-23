# Protected Native Kernels — System/Keyboards_and_Controllers/Keyboard/Native_Kernels

## 2000% Ultra-Broad Protection Notice
All files inside `src/System/Keyboards_and_Controllers/Keyboard/Native_Kernels/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
This directory implements the native polyglot kernels for Poodle Ride Adventure's keyboard layouts:
- **Cedella Emulated Joystick**: Numeric keypad `1, 2, 3, 4, 6, 7, 8, 9` non-snapping continuous directional travel, smooth continuous rotation at `180 deg/s` on Numpad `4`/`6`, and `45 deg` compass sector announcements (`N, NE, E, SE, S, SW, W, NW`) with hysteresis.
- **Arrow Key Independence**: Standard Arrow Left/Right preserve discrete `45 deg` snap turns with immediate announcements; Arrow Up/Down preserve discrete movement.
- **UI Mode Lock**: When Storybook or Inventory screens are active, Arrow keys emit UI navigation intents and never displace the poodle.
- **Arden Denis WASD / Gait Normalizer**: 6-tier procedural gait selector and diagonal unit-circle normalization.

### Rules
- Preserve `SPDX-License-Identifier: GPL-3.0-or-later` headers on every source file.
- Do NOT stub, simplify, delete, or arbitrarily modify these kernels.
