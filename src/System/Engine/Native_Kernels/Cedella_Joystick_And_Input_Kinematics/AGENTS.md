# Cedella_Joystick_And_Input_Kinematics Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Cedella Keyboard Layout (Emulated Joystick)**: Numeric keypad (`1, 2, 3, 4, 6, 7, 8, 9`) acts as a smooth non-snapping emulated joystick. Numpad `4` and `6` drive continuous rotation at **180 deg/sec** with deterministic directional announcements every **45 degrees**.
- **Arrow Keys Independence**: Standard arrow keys retain their independent discrete movement and **45-degree discrete snap** rotation logic with directional announcements.
- **UI-Mode Input Gate**: When on Storybook or Inventory screens, arrow keys route strictly to UI navigation and MUST NOT move or turn the poodle character.
- **Controller `"A"` Dual Action & Touch Deck Auto-Hide**: Disambiguates the `"A"` button on XBOX/Nintendo/standard controllers between **Interact** (when near an interactable target) and **Jump**, and automatically hides touch controls whenever a hardware keyboard or gamepad is active.

### Protection Rules
- Do NOT alter Cedella 180 deg/sec continuous rotation, 45-degree announcement intervals, arrow-key UI-mode blocking, or `"A"` jump/interact semantics.
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
