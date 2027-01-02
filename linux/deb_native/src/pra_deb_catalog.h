/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native Linux Mint .deb Character, Mount & UI Catalog
 * Version 0.9.9.9.3
 *
 * Exact AppImage-parity text, headings, Rider Selection roster (Babylon-Free &
 * Uncategorized), Initial Mount Selection roster (Crafted, Classic, Uncategorized,
 * Custom) with Zero-Fallback explicit character entries and strict Babylonian isolation.
 */
#ifndef PRA_DEB_CATALOG_H
#define PRA_DEB_CATALOG_H

#include <cstddef>

namespace pra_deb {

struct RiderEntry {
  const char *id;
  const char *name;
  bool is_babylon_free;
  const char *profile;
};

struct MountEntry {
  const char *id;
  const char *name;
  const char *category; /* "Crafted", "Classic", "Uncategorized", "Custom" */
  int engine_poodle_idx; /* 0..3 for crafted poodles, 0 for classic white, -1 for non-crafted */
  bool is_olga_isolated;
  bool is_classic_white;
  const char *description;
};

static const RiderEntry kRiders[] = {
  {
    "fairy_rider", "Fairy-Rider", true,
    "Fairy-Rider (Babylon-Free Core Rider & Developer). Calibrated sleeves and hands in 1st-person POV and 2-D/3-D Rider Views."
  },
  {
    "mary", "Mary", true,
    "Mary (Babylon-Free Rider). Adopted from Opossum Ride Adventure with calibrated riding posture and POV hands."
  },
  {
    "edward", "Edward", true,
    "Edward (Babylon-Free Rider). Adopted from Opossum Ride Adventure with calibrated 2-D/3-D and POV views."
  },
  {
    "george_blake", "George Blake", true,
    "George Blake (Babylon-Free Rider). Steady riding posture across Level 0 Rasta-Manor and all worlds."
  },
  {
    "angela_blake", "Angela Blake", true,
    "Angela Blake (Babylon-Free Rider). Calibrated Rider View and 1st-person POV."
  },
  {
    "sean_white", "Sean White", true,
    "Sean White (Babylon-Free Rider). Balanced gait riding across Rasta-Manor."
  },
  {
    "shannon_white", "Shannon White", true,
    "Shannon White (Babylon-Free Rider). Expressive riding stance across all visual modes."
  },
  {
    "femmy", "Femmy", true,
    "Femmy (Babylon-Free Rider). Full Rider View and calibrated 1st-person POV."
  },
  {
    "priscilla", "Priscilla", false,
    "Priscilla (Uncategorized / Babylonian Rider). Kept strictly isolated from Babylon-Free rider profiles."
  },
  {
    "philip", "Philip", false,
    "Philip (Uncategorized Rider). Separate from the Babylon-Free core roster."
  },
};

static constexpr size_t kRiderCount = sizeof(kRiders) / sizeof(kRiders[0]);

static const MountEntry kMounts[] = {
  /* Crafted Tab (Zero-Fallback Explicit 4 Crafted Poodles) */
  {
    "abigay", "Abigay Rose Kone", "Crafted", 0, false, false,
    "Abigay Rose Kone (Crafted). Warm dry nose with meaningful mirror shine, head stability locked to poodle rhythm, Standardization A 400ms 1-2-3 gallop, pitch-scaled BOW elegant bark (+2.5% above baseline, 150ms/300ms echo), and +4% petting sound."
  },
  {
    "anninne_amelia", "Anninne-Amelia Rose Julisus", "Crafted", 1, false, false,
    "Anninne-Amelia Rose Julisus (Crafted). Shiny tan skin tone, horizontal diamond charm, 45-degree tail stance, warm dry nose with mirror shine, Standardization A 400ms 1-2-3 gallop, BOW bark with 120ms/250ms echo, and +4% petting sound."
  },
  {
    "dymond", "Dymond Daisy Qin-Reynolds", "Crafted", 2, false, false,
    "Dymond Daisy Qin-Reynolds (Crafted). Peach skin with 10% slight yellowish undertone, warm dry nose with mirror shine, head stability locked to poodle rhythm, Standardization A 400ms 1-2-3 gallop, Standardization AA warm-tone BOW bark (150ms/300ms echo), and +4% petting sound."
  },
  {
    "abigail", "Abigail Marigold Kenyatta", "Crafted", 3, false, false,
    "Abigail Marigold Kenyatta (Crafted). Shaded cream/marigold coat, slender head form, peach skin, warm dry nose with mirror shine, Standardization AA 300ms 1-2-3 gallop, BOW elegant bark (150ms/300ms echo), and +5% petting sound."
  },
  /* Classic Tab */
  {
    "classic_white", "Classic White Poodle", "Classic", 0, false, true,
    "Classic Female White Poodle (Classic). Authentic Classic_A / Classic_AA elegant bark synthesis and 400ms Gallop-locked gait."
  },
  /* Uncategorized Tab (Strictly Isolated Babylonian Character) */
  {
    "olga_olivia", "Olga-Olivia Jospehs", "Uncategorized", -1, true, false,
    "Olga-Olivia Jospehs (Uncategorized). Cold and wet nose (Standardization C), strictly isolated ordinary real-world bark and fixed set gait — shares zero audio or movement architecture with crafted or classic poodles."
  },
  /* Custom Tab */
  {
    "custom_preview", "Custom Poodle Slot (Future Ready)", "Custom", 0, false, false,
    "Expandable custom mount slot preserving full Zero-Fallback crafted kinematics and accessibility."
  },
};

static constexpr size_t kMountCount = sizeof(kMounts) / sizeof(kMounts[0]);

static const char *const kLandingHighlightsText =
  "EVOLVED ADVENTURE HIGHLIGHTS\n"
  "• Diverse Rider Selection: Choose Fairy-Rider or any of the 7 Babylon-Free riders adopted from "
  "Opossum Ride Adventure (Mary, Edward, George Blake, Angela Blake, Sean White, Shannon White, and Femmy), "
  "plus Uncategorized options.\n"
  "• Expandable Crafted & Classic Poodles: Ride Abigay Rose Kone, Anninne-Amelia Rose Julisus, "
  "Dymond Daisy Qin-Reynolds, Abigail Marigold Kenyatta, or the Classic White Poodle.\n"
  "• Calibrated Rider POV & 3-D Views: Press T anytime to toggle between Rider View and 1st-person POV.\n"
  "• Screen-Reader First & Keyboard Accessibility: Full AT-SPI2 / Orca parity, press r during gameplay "
  "for mount profile, Shift+R for rider profile, a-a / u-u for area description, a-a-a / u-u-u for position, "
  "i for interactive objects ahead, Alt+Shift+F for Menu Bar, Shift-Z-Z for English RP Female 1 TTS, "
  "and Insert+S reserved 100% untouched for Orca.\n"
  "• Level 0 Rasta-Manor Starting Point: Pink-and-white ceramic Floor Foyer (no rug), 19.5 ft Sky Ramp, "
  "Sky Foyer, Garden (North Wind Chimes & South Subterranean Subway), and Dishwasher Room (insulated pipes "
  "& red valve reading Hot water supply: ON).\n\n"
  "BLACK-DEVELOPED GAME\n"
  "This game is officially Rastafarian by design as a work of art.\n\n"
  "DEVELOPER'S NOTE\n"
  "\"Poodle Ride Adventure continues to evolve as a Babylon-Free, scientifically crafted riding experience "
  "welcoming a diverse cast of riders and poodles.\"\n"
  "— Fairy-Rider (Core Developer & Artist)\n\n"
  "LICENSING\n"
  "Artwork & Story: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)\n"
  "Source Code: GNU General Public License v3.0 or later (GPL-3.0-or-later)\n"
  "Native Linux Mint / LMDE / Debian Pure C11/C++17 Edition — Zero HTML, Zero JavaScript, Zero CSS.";

static const char *const kKeyboardCommandsText =
  "KEYBOARD COMMANDS & SCREEN-READER ACCESSIBILITY\n\n"
  "GLOBAL & ACCESSIBILITY\n"
  "  Ctrl+W        : Cleanly exit back to the Linux Mint desktop\n"
  "  Alt+Shift+F   : Toggle Play Area Menu Bar (hidden by default; Return to Landing Page on far left)\n"
  "  Shift-Z-Z     : Toggle built-in English RP Female 1 Speech-Dispatcher TTS ON / OFF\n"
  "  Insert+S      : Reserved 100% for Orca Screen Reader (NEVER intercepted)\n"
  "  Escape        : Close open dialogs or return from Menu Bar to Play Area\n\n"
  "MOVEMENT & GAIT (CEDELLA & ARDEN DENIS)\n"
  "  Arrow Up/Down : Move forward / backward (1-2-3 gallop cadence: 400ms Std A, 300ms Std AA)\n"
  "  Arrow L / R   : Discrete 45-degree turn with spoken compass bearing\n"
  "  Numpad 1..9   : Cedella emulated joystick smooth continuous rotation & movement\n"
  "  W             : Cycle Crafted Gait (Gallop / Canter / Trot / Walk / Slow / Very Slow)\n"
  "  Space         : Calibrated Jump / Running Jump\n\n"
  "POODLE INTERACTIONS & SPATIAL NARRATION\n"
  "  S             : Pitch-scaled BOW Elegant Bark + Room Acoustic Echo\n"
  "  H             : Amplified Petting (+4% / +5%) & Rider Lean (Poodle head remains stable)\n"
  "  T             : Toggle Rider View / 1st-Person POV View\n"
  "  1, 2, 3, 4    : Switch between all 4 Crafted Poodles\n"
  "  r             : Speak active Mount profile\n"
  "  Shift+R       : Speak active Rider profile\n"
  "  a-a / u-u     : Speak current Area description (zero coordinate leak)\n"
  "  a-a-a / u-u-u : Speak current Position & Forward Obstacle telemetry\n"
  "  i             : Inspect interactive objects & walls ahead (Information Input)";

static const char *const kCreditsText =
  "POODLE RIDE ADVENTURE — CREDITS\n\n"
  "Version: 0.9.9.9.3 (Pure Native C11/C++17 Linux Mint / LMDE / Debian Edition)\n"
  "Creator, Core Developer & Artist: Fairy-Rider (Fairies Dreams & Fantasy)\n"
  "Identity: Black-developed Game — Officially Rastafarian by design as a work of art.\n\n"
  "Protected Craftsmanship:\n"
  "  • Abigay Rose Kone, Anninne-Amelia Rose Julisus, Dymond Daisy Qin-Reynolds, Abigail Marigold Kenyatta\n"
  "  • Level 0 Rasta-Manor (Floor Foyer, 19.5 ft Sky Ramp, Sky Foyer, Garden, Dishwasher Room)\n"
  "  • Visual HUD strictly ABOVE play canvas (v0.9.9.7)\n"
  "  • Zero-Fallback Character Registry & Full Orca / AT-SPI2 Native GTK3 Accessibility\n\n"
  "Source Repository: https://github.com/FairiesDreamsFantasy/Poodle_Ride_Adventure\n"
  "Licenses: GNU GPL v3.0-or-later & Creative Commons CC BY-SA 4.0";

static const char *const kInsertAiInfoText =
  "INSERT AI (OFFLINE NATIVE LINUX EDITION)\n\n"
  "This pure native C11/C++17 Linux Mint / Debian edition runs 100% offline with zero web browser,\n"
  "zero HTML, zero JavaScript, and zero external telemetry.\n\n"
  "All deterministic Level 0 Rasta-Manor physics, acoustics, collision, and accessibility narration\n"
  "run locally on your machine's native CPU.\n\n"
  "Press Escape or Close to return to the Landing Page.";

}  // namespace pra_deb

#endif /* PRA_DEB_CATALOG_H */
