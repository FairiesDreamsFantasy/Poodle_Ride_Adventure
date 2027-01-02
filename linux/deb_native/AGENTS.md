# Poodle Ride Adventure — Pure C11/C++17 Native Linux Mint / LMDE / Debian (.deb) Engine

## 28000% Ultra-Broad Protection Guidelines
- **Zero HTML / Zero JavaScript / Zero CSS**: This native desktop engine compiles strictly from ANSI C11 and C++17 using dynamic runtime bindings to native Linux desktop libraries (`libgtk-3.so.0`, `libgdk-3.so.0`, `libgobject-2.0.so.0`, `libatk-1.0.so.0`, `libcairo.so.2`, `libasound.so.2`, `libspeechd.so.2`).
- **Full Orca / AT-SPI2 Parity with AppImage**: All pre-gameplay screens (Landing Page, Rider Selection, Initial Mount Selection, Modals, and `Alt+Shift+F` Menu Bar) MUST use real native GTK3 widgets with explicit `AtkObject` roles (`ATK_ROLE_HEADING`, `ATK_ROLE_PAGE_TAB`, `ATK_ROLE_PUSH_BUTTON`, `ATK_ROLE_DIALOG`) so Orca works identically to the AppImage.
- **Protected Craftsmanship**:
  - Visual HUD strictly ABOVE the `GtkDrawingArea` Play Canvas (`v0.9.9.7`).
  - `Insert+S` is NEVER intercepted (always propagates directly to Orca).
  - `Ctrl+W` cleanly exits back to the Linux Mint desktop.
  - `Shift-Z-Z` toggles built-in English RP Female 1 Speech-Dispatcher TTS.
  - `Alt+Shift+F` toggles the hidden-by-default native `GtkMenuBar` (far-left `Return to Landing Page`).
  - All 4 crafted poodles preserve explicit Zero-Fallback entries, 400ms/300ms 1-2-3 gallop cadences, pitch-scaled BOW barks + room echo, amplified petting, warm dry noses, and head stability; Olga-Olivia stays strictly isolated with ordinary bark synthesis.
- **Strict Scope Boundary**: Do NOT alter `.AppImage` (`linux/src/pra_linux_launcher.cpp`, `linux/Makefile`) or the ad-supported Ubuntu `.deb` (`distro-ubuntu.yml`).
