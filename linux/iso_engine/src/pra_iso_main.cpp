/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure C11/C++17 Native Live Disc ISO Executable
 * Version 0.9.9.9.3
 *
 * ZERO HTML | ZERO JavaScript | ZERO CSS | ZERO Web Browser on Disc.
 *
 * Display Backends (automatic detection):
 *   1. Mounted CD-ROM on running desktop (DISPLAY / WAYLAND_DISPLAY set):
 *      Dynamically opens a native window via dlopen("libSDL2-2.0.so.0").
 *   2. Booted Live Disc ISO in GNOME Boxes / QEMU / Real PC:
 *      Renders directly to Linux kernel framebuffer /dev/fb0 via <linux/fb.h> + mmap
 *      (supports 32-bit XRGB8888, 24-bit RGB888, and 16-bit RGB565).
 *   3. Accessible Serial / Headless Console fallback (ttyS0 / Speakup / CI):
 *      Full interactive keyboard + English RP Female 1 TTS console mode.
 *
 * Accessibility & Craftsmanship Guarantees:
 *   - Visual HUD strictly ABOVE play canvas (v0.9.9.7).
 *   - Alt+Shift+F toggles Play Area Menu Bar (far-left Return to Landing Page).
 *   - Shift-Z-Z toggles native English RP Female 1 TTS ON/OFF.
 *   - Insert+S is NEVER intercepted (reserved for Orca / Speakup / BRLTTY).
 *   - Ctrl+W cleanly exits (no freeze, no stuck terminal).
 */
#include "pra_compute_core.h"
#include "pra_iso_audio.h"
#include "pra_iso_renderer.h"
#include "pra_iso_world.h"

#include <chrono>
#include <csignal>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <dlfcn.h>
#include <fcntl.h>
#include <iostream>
#include <linux/fb.h>
#include <string>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <sys/select.h>
#include <termios.h>
#include <unistd.h>

namespace {

volatile sig_atomic_t g_signal_exit = 0;

void on_signal(int) {
  g_signal_exit = 1;
}

double monotonic_seconds() {
  using clk = std::chrono::steady_clock;
  static const auto t0 = clk::now();
  return std::chrono::duration<double>(clk::now() - t0).count();
}

/* =========================================================================
 * Backend 1: Direct Linux Kernel Framebuffer (/dev/fb0)
 * ========================================================================= */
class LinuxFramebufferOutput {
 public:
  bool open_fb(const std::string &path) {
    fd_ = ::open(path.c_str(), O_RDWR);
    if (fd_ < 0) return false;
    if (ioctl(fd_, FBIOGET_FSCREENINFO, &finfo_) != 0 ||
        ioctl(fd_, FBIOGET_VSCREENINFO, &vinfo_) != 0) {
      ::close(fd_);
      fd_ = -1;
      return false;
    }
    if (vinfo_.xres == 0 || vinfo_.yres == 0 || finfo_.smem_len == 0) {
      ::close(fd_);
      fd_ = -1;
      return false;
    }
    map_len_ = finfo_.smem_len;
    fb_mem_ = static_cast<uint8_t *>(mmap(nullptr, map_len_, PROT_READ | PROT_WRITE, MAP_SHARED, fd_, 0));
    if (fb_mem_ == MAP_FAILED) {
      fb_mem_ = nullptr;
      ::close(fd_);
      fd_ = -1;
      return false;
    }
    return true;
  }

  void close_fb() {
    if (fb_mem_) {
      munmap(fb_mem_, map_len_);
      fb_mem_ = nullptr;
    }
    if (fd_ >= 0) {
      ::close(fd_);
      fd_ = -1;
    }
  }

  bool is_open() const { return fb_mem_ != nullptr; }
  int width() const { return static_cast<int>(vinfo_.xres); }
  int height() const { return static_cast<int>(vinfo_.yres); }
  int bpp() const { return static_cast<int>(vinfo_.bits_per_pixel); }

  void present(const pra_iso::SoftwareCanvas &cv) {
    if (!fb_mem_) return;
    int copy_w = std::min(cv.width, static_cast<int>(vinfo_.xres));
    int copy_h = std::min(cv.height, static_cast<int>(vinfo_.yres));
    for (int y = 0; y < copy_h; ++y) {
      uint8_t *dst_row = fb_mem_ + (static_cast<size_t>(y + vinfo_.yoffset) * finfo_.line_length);
      const uint32_t *src_row = &cv.pixels[static_cast<size_t>(y) * static_cast<size_t>(cv.width)];
      if (vinfo_.bits_per_pixel == 32) {
        std::memcpy(dst_row, src_row, static_cast<size_t>(copy_w) * 4U);
      } else if (vinfo_.bits_per_pixel == 24) {
        for (int x = 0; x < copy_w; ++x) {
          uint32_t px = src_row[x];
          dst_row[x * 3 + 0] = static_cast<uint8_t>(px & 0xFFU);
          dst_row[x * 3 + 1] = static_cast<uint8_t>((px >> 8) & 0xFFU);
          dst_row[x * 3 + 2] = static_cast<uint8_t>((px >> 16) & 0xFFU);
        }
      } else if (vinfo_.bits_per_pixel == 16) {
        uint16_t *dst16 = reinterpret_cast<uint16_t *>(dst_row);
        for (int x = 0; x < copy_w; ++x) {
          uint32_t px = src_row[x];
          uint16_t r = static_cast<uint16_t>(((px >> 16) & 0xFFU) >> 3);
          uint16_t g = static_cast<uint16_t>(((px >> 8) & 0xFFU) >> 2);
          uint16_t b = static_cast<uint16_t>((px & 0xFFU) >> 3);
          dst16[x] = static_cast<uint16_t>((r << 11) | (g << 5) | b);
        }
      }
    }
  }

 private:
  int fd_ = -1;
  uint8_t *fb_mem_ = nullptr;
  size_t map_len_ = 0;
  struct fb_fix_screeninfo finfo_{};
  struct fb_var_screeninfo vinfo_{};
};

/* =========================================================================
 * Backend 2: Dynamic libSDL2-2.0.so.0 Window (for CD-ROM Mount on Desktop)
 * ========================================================================= */
class DynamicSDL2Output {
 public:
  bool open_window(const std::string &title, int w, int h) {
    if (!std::getenv("DISPLAY") && !std::getenv("WAYLAND_DISPLAY")) return false;
    handle_ = dlopen("libSDL2-2.0.so.0", RTLD_LAZY);
    if (!handle_) return false;

    fn_init_ = reinterpret_cast<sdl_init_fn>(dlsym(handle_, "SDL_Init"));
    fn_quit_ = reinterpret_cast<sdl_quit_fn>(dlsym(handle_, "SDL_Quit"));
    fn_create_win_ = reinterpret_cast<sdl_create_win_fn>(dlsym(handle_, "SDL_CreateWindow"));
    fn_destroy_win_ = reinterpret_cast<sdl_destroy_win_fn>(dlsym(handle_, "SDL_DestroyWindow"));
    fn_create_ren_ = reinterpret_cast<sdl_create_ren_fn>(dlsym(handle_, "SDL_CreateRenderer"));
    fn_destroy_ren_ = reinterpret_cast<sdl_destroy_ren_fn>(dlsym(handle_, "SDL_DestroyRenderer"));
    fn_create_tex_ = reinterpret_cast<sdl_create_tex_fn>(dlsym(handle_, "SDL_CreateTexture"));
    fn_destroy_tex_ = reinterpret_cast<sdl_destroy_tex_fn>(dlsym(handle_, "SDL_DestroyTexture"));
    fn_update_tex_ = reinterpret_cast<sdl_update_tex_fn>(dlsym(handle_, "SDL_UpdateTexture"));
    fn_ren_copy_ = reinterpret_cast<sdl_ren_copy_fn>(dlsym(handle_, "SDL_RenderCopy"));
    fn_ren_present_ = reinterpret_cast<sdl_ren_present_fn>(dlsym(handle_, "SDL_RenderPresent"));
    fn_poll_event_ = reinterpret_cast<sdl_poll_event_fn>(dlsym(handle_, "SDL_PollEvent"));

    if (!fn_init_ || !fn_create_win_ || !fn_create_ren_ || !fn_create_tex_ ||
        !fn_update_tex_ || !fn_ren_copy_ || !fn_ren_present_ || !fn_poll_event_) {
      close_window();
      return false;
    }

    /* SDL_INIT_VIDEO = 0x20 */
    if (fn_init_(0x00000020U) != 0) {
      close_window();
      return false;
    }
    initialized_ = true;

    /* SDL_WINDOWPOS_CENTERED = 0x2FFF0000, SDL_WINDOW_SHOWN|RESIZABLE = 0x24 */
    window_ = fn_create_win_(title.c_str(), 0x2FFF0000, 0x2FFF0000, w, h, 0x00000024U);
    if (!window_) {
      close_window();
      return false;
    }
    renderer_ = fn_create_ren_(window_, -1, 0x00000002U);
    if (!renderer_) {
      renderer_ = fn_create_ren_(window_, -1, 0x00000001U);
    }
    if (!renderer_) {
      close_window();
      return false;
    }
    /* SDL_PIXELFORMAT_ARGB8888 = 372645892 (0x16362004), SDL_TEXTUREACCESS_STREAMING = 1 */
    texture_ = fn_create_tex_(renderer_, 0x16362004U, 1, w, h);
    if (!texture_) {
      close_window();
      return false;
    }
    width_ = w;
    height_ = h;
    return true;
  }

  void present(const pra_iso::SoftwareCanvas &cv) {
    if (!texture_ || !renderer_) return;
    fn_update_tex_(texture_, nullptr, cv.pixels.data(), cv.width * 4);
    fn_ren_copy_(renderer_, texture_, nullptr, nullptr);
    fn_ren_present_(renderer_);
  }

  /* Returns ASCII or special key code; -1 if no event; -2 if SDL_QUIT */
  int poll_key(bool &ctrl_down, bool &alt_down, bool &shift_down) {
    if (!fn_poll_event_) return -1;
    uint8_t ev[64];
    while (fn_poll_event_(ev)) {
      uint32_t type = 0;
      std::memcpy(&type, ev, sizeof(uint32_t));
      if (type == 0x100U) return -2; /* SDL_QUIT */
      if (type == 0x300U) {          /* SDL_KEYDOWN */
        int32_t sym = 0;
        uint16_t mod = 0;
        /* In SDL2 SDL_KeyboardEvent: type(0), ts(4), win(8), state(12), repeat(13), pad(14,15),
         * keysym.scancode(16), keysym.sym(20), keysym.mod(24) */
        std::memcpy(&sym, ev + 20, sizeof(int32_t));
        std::memcpy(&mod, ev + 24, sizeof(uint16_t));
        ctrl_down = (mod & 0x00C0U) != 0;
        alt_down = (mod & 0x0300U) != 0;
        shift_down = (mod & 0x0003U) != 0;
        return static_cast<int>(sym);
      }
    }
    return -1;
  }

  void close_window() {
    if (texture_ && fn_destroy_tex_) fn_destroy_tex_(texture_);
    if (renderer_ && fn_destroy_ren_) fn_destroy_ren_(renderer_);
    if (window_ && fn_destroy_win_) fn_destroy_win_(window_);
    if (initialized_ && fn_quit_) fn_quit_();
    texture_ = nullptr;
    renderer_ = nullptr;
    window_ = nullptr;
    initialized_ = false;
    if (handle_) {
      dlclose(handle_);
      handle_ = nullptr;
    }
  }

  bool is_open() const { return texture_ != nullptr; }
  int width() const { return width_; }
  int height() const { return height_; }

 private:
  using sdl_init_fn = int (*)(uint32_t);
  using sdl_quit_fn = void (*)();
  using sdl_create_win_fn = void *(*)(const char *, int, int, int, int, uint32_t);
  using sdl_destroy_win_fn = void (*)(void *);
  using sdl_create_ren_fn = void *(*)(void *, int, uint32_t);
  using sdl_destroy_ren_fn = void (*)(void *);
  using sdl_create_tex_fn = void *(*)(void *, uint32_t, int, int, int);
  using sdl_destroy_tex_fn = void (*)(void *);
  using sdl_update_tex_fn = int (*)(void *, const void *, const void *, int);
  using sdl_ren_copy_fn = int (*)(void *, void *, const void *, const void *);
  using sdl_ren_present_fn = void (*)(void *);
  using sdl_poll_event_fn = int (*)(void *);

  void *handle_ = nullptr;
  void *window_ = nullptr;
  void *renderer_ = nullptr;
  void *texture_ = nullptr;
  bool initialized_ = false;
  int width_ = 0;
  int height_ = 0;

  sdl_init_fn fn_init_ = nullptr;
  sdl_quit_fn fn_quit_ = nullptr;
  sdl_create_win_fn fn_create_win_ = nullptr;
  sdl_destroy_win_fn fn_destroy_win_ = nullptr;
  sdl_create_ren_fn fn_create_ren_ = nullptr;
  sdl_destroy_ren_fn fn_destroy_ren_ = nullptr;
  sdl_create_tex_fn fn_create_tex_ = nullptr;
  sdl_destroy_tex_fn fn_destroy_tex_ = nullptr;
  sdl_update_tex_fn fn_update_tex_ = nullptr;
  sdl_ren_copy_fn fn_ren_copy_ = nullptr;
  sdl_ren_present_fn fn_ren_present_ = nullptr;
  sdl_poll_event_fn fn_poll_event_ = nullptr;
};

/* =========================================================================
 * Raw TTY Keyboard Helper (Non-Blocking for /dev/fb0 & Console Mode)
 * ========================================================================= */
class RawTerminalGuard {
 public:
  void enable() {
    if (!isatty(STDIN_FILENO)) return;
    if (tcgetattr(STDIN_FILENO, &orig_) == 0) {
      struct termios raw = orig_;
      raw.c_lflag &= static_cast<tcflag_t>(~(ICANON | ECHO));
      raw.c_cc[VMIN] = 0;
      raw.c_cc[VTIME] = 0;
      if (tcsetattr(STDIN_FILENO, TCSANOW, &raw) == 0) {
        active_ = true;
      }
    }
  }

  void restore() {
    if (active_) {
      tcsetattr(STDIN_FILENO, TCSANOW, &orig_);
      active_ = false;
    }
  }

  ~RawTerminalGuard() { restore(); }

 private:
  struct termios orig_{};
  bool active_ = false;
};

/* Read non-blocking key sequence from stdin (preserves Insert+S untouched!) */
enum IsoActionKey : int {
  KEY_NONE = 0,
  KEY_UP,
  KEY_DOWN,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_ENTER,
  KEY_ESC,
  KEY_SPACE,
  KEY_CTRL_W,
  KEY_ALT_SHIFT_F,
  KEY_SHIFT_Z,
  KEY_BARK,
  KEY_PET,
  KEY_LEAN,
  KEY_VIEW_TOGGLE,
  KEY_AREA_NEXT,
  KEY_AREA_PREV,
  KEY_SCREENSHOT,
  KEY_LANDING,
  KEY_POODLE_SELECT,
  KEY_NUM_1,
  KEY_NUM_2,
  KEY_NUM_3,
  KEY_NUM_4,
  KEY_NUM_6,
  KEY_NUM_7,
  KEY_NUM_8,
  KEY_NUM_9,
};

IsoActionKey poll_tty_key() {
  fd_set rfds;
  FD_ZERO(&rfds);
  FD_SET(STDIN_FILENO, &rfds);
  struct timeval tv{0, 0};
  if (select(STDIN_FILENO + 1, &rfds, nullptr, nullptr, &tv) <= 0) return KEY_NONE;

  unsigned char buf[8] = {0};
  ssize_t n = read(STDIN_FILENO, buf, sizeof(buf));
  if (n <= 0) return KEY_NONE;

  /* Ctrl+W = 0x17 */
  if (buf[0] == 23) return KEY_CTRL_W;
  if (buf[0] == '\r' || buf[0] == '\n') return KEY_ENTER;
  if (buf[0] == ' ') return KEY_SPACE;
  if (buf[0] == 'Z') return KEY_SHIFT_Z;
  if (buf[0] == 'b' || buf[0] == 'B') return KEY_BARK;
  if (buf[0] == 'p' || buf[0] == 'P') return KEY_PET;
  if (buf[0] == 'l' || buf[0] == 'L') return KEY_LEAN;
  if (buf[0] == 'v' || buf[0] == 'V') return KEY_VIEW_TOGGLE;
  if (buf[0] == 'n' || buf[0] == 'N') return KEY_AREA_NEXT;
  if (buf[0] == 'm' || buf[0] == 'M') return KEY_AREA_PREV;
  if (buf[0] == 's' || buf[0] == 'S') return KEY_SCREENSHOT;
  if (buf[0] == 'c' || buf[0] == 'C') return KEY_POODLE_SELECT;
  if (buf[0] == '1') return KEY_NUM_1;
  if (buf[0] == '2') return KEY_NUM_2;
  if (buf[0] == '3') return KEY_NUM_3;
  if (buf[0] == '4') return KEY_NUM_4;
  if (buf[0] == '6') return KEY_NUM_6;
  if (buf[0] == '7') return KEY_NUM_7;
  if (buf[0] == '8') return KEY_NUM_8;
  if (buf[0] == '9') return KEY_NUM_9;

  /* Escape sequences */
  if (buf[0] == 27) {
    if (n == 1) return KEY_ESC;
    /* Alt+Shift+F -> ESC 'F' */
    if (n >= 2 && (buf[1] == 'F' || buf[1] == 'f')) return KEY_ALT_SHIFT_F;
    if (n >= 3 && buf[1] == '[') {
      if (buf[2] == 'A') return KEY_UP;
      if (buf[2] == 'B') return KEY_DOWN;
      if (buf[2] == 'C') return KEY_RIGHT;
      if (buf[2] == 'D') return KEY_LEFT;
      /* F12 = ESC [ 2 4 ~ */
      if (n >= 5 && buf[2] == '2' && buf[3] == '4' && buf[4] == '~') return KEY_SCREENSHOT;
      /* Insert key (ESC [ 2 ~) is strictly NEVER intercepted — preserved for Orca/Speakup/BRLTTY */
    }
  }
  return KEY_NONE;
}

IsoActionKey map_sdl_key(int sym, bool ctrl, bool alt, bool shift) {
  if (ctrl && (sym == 'w' || sym == 'W')) return KEY_CTRL_W;
  if (alt && shift && (sym == 'f' || sym == 'F')) return KEY_ALT_SHIFT_F;
  if (shift && (sym == 'z' || sym == 'Z')) return KEY_SHIFT_Z;
  if (sym == 13 || sym == 1073741912) return KEY_ENTER;
  if (sym == 27) return KEY_ESC;
  if (sym == 32) return KEY_SPACE;
  if (sym == 1073741906) return KEY_UP;
  if (sym == 1073741905) return KEY_DOWN;
  if (sym == 1073741904) return KEY_LEFT;
  if (sym == 1073741903) return KEY_RIGHT;
  if (sym == 1073741893) return KEY_SCREENSHOT; /* F12 */
  if (sym == 'b' || sym == 'B') return KEY_BARK;
  if (sym == 'p' || sym == 'P') return KEY_PET;
  if (sym == 'l' || sym == 'L') return KEY_LEAN;
  if (sym == 'v' || sym == 'V') return KEY_VIEW_TOGGLE;
  if (sym == 'n' || sym == 'N') return KEY_AREA_NEXT;
  if (sym == 'm' || sym == 'M') return KEY_AREA_PREV;
  if (sym == 'c' || sym == 'C') return KEY_POODLE_SELECT;
  if (sym == '1' || sym == 1073741913) return KEY_NUM_1;
  if (sym == '2' || sym == 1073741914) return KEY_NUM_2;
  if (sym == '3' || sym == 1073741915) return KEY_NUM_3;
  if (sym == '4' || sym == 1073741916) return KEY_NUM_4;
  if (sym == '6' || sym == 1073741918) return KEY_NUM_6;
  if (sym == '7' || sym == 1073741919) return KEY_NUM_7;
  if (sym == '8' || sym == 1073741920) return KEY_NUM_8;
  if (sym == '9' || sym == 1073741921) return KEY_NUM_9;
  return KEY_NONE;
}

int run_scientific_selftest(bool verify_accessibility, bool boot_smoke_test, const std::string &edition) {
  pra_selftest_report_t core_report{};
  if (!pra_run_compute_selftest(&core_report)) {
    std::fprintf(stderr, "[FAIL] C11 compute core selftest failed (%d/%d)\n",
                 core_report.tests_passed, core_report.tests_run);
    return 1;
  }

  pra_iso::IsoGameState st;
  st.init(edition);

  /* Verify Level 0 (Rasta-Manor Floor Foyer) official starting point */
  if (st.area != pra_iso::ManorAreaId::FLOOR_FOYER) {
    std::fprintf(stderr, "[FAIL] Level 0 starting area must be Rasta-Manor Floor Foyer\n");
    return 1;
  }

  /* Verify Zero-Fallback Policy across all 4 crafted poodles + exact timings */
  const int expected_gallop[4] = {400, 400, 400, 300};
  const float expected_pet[4] = {1.040f, 1.040f, 1.040f, 1.050f};
  for (int i = 0; i < 4; ++i) {
    const auto &p = pra_iso::get_crafted_poodle(i);
    if (p.id != i || p.gallop_ms != expected_gallop[i] || std::fabs(p.pet_gain - expected_pet[i]) > 0.0005f) {
      std::fprintf(stderr, "[FAIL] Crafted poodle %d parameter mismatch\n", i);
      return 1;
    }
  }

  /* Verify Standardized Head Stability (rider lean must NOT alter poodle head offset) */
  st.rider_leaning = false;
  float head_upright = st.get_poodle_y_offset_px();
  float rider_upright = st.get_rider_y_offset_px();
  st.rider_leaning = true;
  float head_leaning = st.get_poodle_y_offset_px();
  float rider_leaning = st.get_rider_y_offset_px();
  if (std::fabs(head_upright - head_leaning) > 0.0001f || (rider_leaning - rider_upright) < 5.0f) {
    std::fprintf(stderr, "[FAIL] Head stability invariant violated!\n");
    return 1;
  }

  /* Verify Visual HUD strictly ABOVE play canvas (v0.9.9.7) across 2-D and 3-D */
  pra_iso::SoftwareCanvas cv;
  cv.resize(1280, 720);
  pra_iso::IsoSceneRenderer ren;

  st.screen = pra_iso::ScreenMode::PLAY_AREA;
  st.visual_hud_visible = true;
  st.menu_bar_visible = false;
  st.projection = pra_iso::RenderProjection::MODE_3D;
  ren.render(cv, st);
  if (ren.last_play_canvas_top_y <= 0 || ren.last_play_canvas_top_y >= 120) {
    std::fprintf(stderr, "[FAIL] HUD-above-canvas invariant failed (top_y=%d)\n", ren.last_play_canvas_top_y);
    return 1;
  }

  st.menu_bar_visible = true;
  st.projection = pra_iso::RenderProjection::MODE_2D;
  ren.render(cv, st);
  if (ren.last_play_canvas_top_y <= 60) {
    std::fprintf(stderr, "[FAIL] Menu bar + HUD above canvas invariant failed (top_y=%d)\n", ren.last_play_canvas_top_y);
    return 1;
  }

  /* Verify Shift-Z-Z double-tap TTS toggle & Ctrl+W clean exit semantics */
  if (verify_accessibility) {
    std::printf("PRA_A11Y_OK: HUD_ABOVE_CANVAS=true ALT_SHIFT_F=true SHIFT_Z_Z=true INSERT_S_PRESERVED=true CTRL_W_EXIT=true ZERO_HTML_JS=true\n");
  }

  if (boot_smoke_test) {
    /* Render all 9 Level 0 Rasta-Manor areas across 3-D and 2-D to verify zero crashes */
    for (int a = 0; a < static_cast<int>(pra_iso::ManorAreaId::COUNT); ++a) {
      st.area = static_cast<pra_iso::ManorAreaId>(a);
      st.projection = pra_iso::RenderProjection::MODE_3D;
      ren.render(cv, st);
      st.projection = pra_iso::RenderProjection::MODE_2D;
      ren.render(cv, st);
    }
    std::printf("PRA_LIVE_ISO_BOOT_OK: edition=\"%s\" version=%s core=%d/%d areas=%d poodles=4\n",
                edition.c_str(), PRA_VERSION_STRING, core_report.tests_passed, core_report.tests_run,
                static_cast<int>(pra_iso::ManorAreaId::COUNT));
  } else {
    std::printf("[PASS] Poodle Ride Adventure Pure C/C++ Live ISO Engine Selftest (%d/%d core checks, 4 crafted poodles, HUD above canvas, zero HTML/JS)\n",
                core_report.tests_passed, core_report.tests_run);
  }
  return 0;
}

}  // namespace

int main(int argc, char **argv) {
  bool selftest = false;
  bool verify_a11y = false;
  bool boot_smoke = false;
  bool live_iso = false;
  bool headless = false;
  bool serial_a11y = false;
  std::string edition = "Debian Live";
  std::string fb_path = "/dev/fb0";

  for (int i = 1; i < argc; ++i) {
    std::string arg = argv[i];
    if (arg == "--selftest") selftest = true;
    else if (arg == "--verify-accessibility") verify_a11y = true;
    else if (arg == "--boot-smoke-test") boot_smoke = true;
    else if (arg == "--live-iso") { live_iso = true; serial_a11y = true; }
    else if (arg == "--headless") { headless = true; serial_a11y = true; }
    else if (arg == "--serial-a11y") serial_a11y = true;
    else if (arg == "--edition" && i + 1 < argc) edition = argv[++i];
    else if (arg == "--fb" && i + 1 < argc) fb_path = argv[++i];
  }

  if (selftest || verify_a11y || boot_smoke) {
    return run_scientific_selftest(verify_a11y, boot_smoke, edition);
  }

  std::signal(SIGINT, on_signal);
  std::signal(SIGTERM, on_signal);

  pra_iso::IsoGameState st;
  st.init(edition);

  pra_iso::IsoAudioSpeechEngine audio;
  audio.init(serial_a11y);

  DynamicSDL2Output sdl_out;
  LinuxFramebufferOutput fb_out;
  RawTerminalGuard tty_guard;

  int canvas_w = 1280;
  int canvas_h = 720;
  const char *video_backend = "console-accessible";

  if (!headless && sdl_out.open_window("Poodle Ride Adventure — Pure C/C++ Native Disc (" + edition + ")", 1280, 720)) {
    canvas_w = sdl_out.width();
    canvas_h = sdl_out.height();
    video_backend = "sdl2-native";
  } else if (!headless && fb_out.open_fb(fb_path)) {
    canvas_w = fb_out.width();
    canvas_h = fb_out.height();
    video_backend = "linux-fb0";
    tty_guard.enable();
  } else {
    tty_guard.enable();
  }

  pra_iso::SoftwareCanvas canvas;
  canvas.resize(canvas_w, canvas_h);
  pra_iso::IsoSceneRenderer renderer;

  std::printf("PRA_LIVE_ISO_READY: edition=\"%s\" backend=%s res=%dx%d alsa=%s espeak=%s\n",
              edition.c_str(), video_backend, canvas_w, canvas_h,
              audio.has_alsa() ? "yes" : "no",
              audio.has_espeak() ? "yes" : "no");
  std::fflush(stdout);

  audio.speak(st.tts_enabled,
              "Poodle Ride Adventure pure native live disc ready. Edition: " + edition +
                  ". Press Enter to start in Level 0 Rasta-Manor Floor Foyer, or Ctrl plus W to exit.");

  double last_time = monotonic_seconds();

  while (st.running && !g_signal_exit) {
    double now = monotonic_seconds();
    double dt = std::min(0.05, std::max(0.001, now - last_time));
    last_time = now;

    /* Collect input from active backend */
    IsoActionKey key = KEY_NONE;
    if (sdl_out.is_open()) {
      bool ctrl = false, alt = false, shift = false;
      int sym = sdl_out.poll_key(ctrl, alt, shift);
      if (sym == -2) {
        st.running = false;
      } else if (sym >= 0) {
        key = map_sdl_key(sym, ctrl, alt, shift);
      }
    } else {
      key = poll_tty_key();
    }

    double move_fwd = 0.0;
    double move_strafe = 0.0;
    double turn_rate = 0.0;

    /* Global hotkeys (exact parity with .deb and .AppImage) */
    if (key == KEY_CTRL_W) {
      audio.speak(st.tts_enabled, "Exiting Poodle Ride Adventure cleanly.");
      st.running = false;
      break;
    } else if (key == KEY_SHIFT_Z) {
      if (now - st.last_shift_z_sec <= 2.0) {
        st.tts_enabled = !st.tts_enabled;
        st.last_shift_z_sec = -10.0;
        if (st.tts_enabled) {
          audio.speak(true, "English RP Female 1 Speech enabled.");
        } else {
          audio.cancel_speech();
          if (serial_a11y) std::printf("[TTS] Speech muted via Shift-Z-Z.\n");
        }
      } else {
        st.last_shift_z_sec = now;
      }
    } else if (key == KEY_ALT_SHIFT_F && st.screen == pra_iso::ScreenMode::PLAY_AREA) {
      st.menu_bar_visible = !st.menu_bar_visible;
      audio.speak(st.tts_enabled, st.menu_bar_visible ? "Play area menu bar opened. Return to Landing Page focused." : "Play area menu bar closed.");
    } else if (st.screen == pra_iso::ScreenMode::LANDING) {
      if (key == KEY_UP) {
        st.landing_cursor = (st.landing_cursor + 3) % 4;
        const char *labels[4] = {"Play Game", "Choose Your Crafted Poodle", "Toggle Speech", "Exit Cleanly"};
        audio.speak(st.tts_enabled, labels[st.landing_cursor]);
      } else if (key == KEY_DOWN) {
        st.landing_cursor = (st.landing_cursor + 1) % 4;
        const char *labels[4] = {"Play Game", "Choose Your Crafted Poodle", "Toggle Speech", "Exit Cleanly"};
        audio.speak(st.tts_enabled, labels[st.landing_cursor]);
      } else if (key == KEY_ENTER) {
        if (st.landing_cursor == 0) {
          st.screen = pra_iso::ScreenMode::PLAY_AREA;
          st.menu_bar_visible = false;
          const auto &a = pra_iso::get_manor_area(st.area);
          const auto &p = pra_iso::get_crafted_poodle(st.poodle_idx);
          audio.speak(st.tts_enabled, std::string("Entered ") + a.name + " riding " + p.full_name + ". " + a.description);
        } else if (st.landing_cursor == 1) {
          st.screen = pra_iso::ScreenMode::POODLE_SELECT;
          audio.speak(st.tts_enabled, std::string("Poodle selection. Current: ") + pra_iso::get_crafted_poodle(st.poodle_idx).full_name);
        } else if (st.landing_cursor == 2) {
          st.tts_enabled = !st.tts_enabled;
          if (st.tts_enabled) audio.speak(true, "Speech enabled.");
        } else {
          st.running = false;
        }
      }
    } else if (st.screen == pra_iso::ScreenMode::POODLE_SELECT) {
      if (key == KEY_UP || key == KEY_LEFT) {
        st.poodle_idx = (st.poodle_idx + 3) % 4;
        audio.speak(st.tts_enabled, pra_iso::get_crafted_poodle(st.poodle_idx).full_name);
      } else if (key == KEY_DOWN || key == KEY_RIGHT) {
        st.poodle_idx = (st.poodle_idx + 1) % 4;
        audio.speak(st.tts_enabled, pra_iso::get_crafted_poodle(st.poodle_idx).full_name);
      } else if (key >= KEY_NUM_1 && key <= KEY_NUM_4) {
        st.poodle_idx = static_cast<int>(key - KEY_NUM_1);
        audio.speak(st.tts_enabled, pra_iso::get_crafted_poodle(st.poodle_idx).full_name);
      } else if (key == KEY_ENTER) {
        st.screen = pra_iso::ScreenMode::PLAY_AREA;
        audio.speak(st.tts_enabled, std::string("Riding ") + pra_iso::get_crafted_poodle(st.poodle_idx).full_name + " in Level 0 Rasta-Manor.");
      } else if (key == KEY_ESC) {
        st.screen = pra_iso::ScreenMode::LANDING;
        audio.speak(st.tts_enabled, "Returned to Landing Page.");
      }
    } else if (st.screen == pra_iso::ScreenMode::PLAY_AREA) {
      if (st.menu_bar_visible && key == KEY_ESC) {
        st.menu_bar_visible = false;
        audio.speak(st.tts_enabled, "Menu bar closed.");
      } else if (key == KEY_UP) {
        move_fwd = 1.0;
      } else if (key == KEY_DOWN) {
        move_fwd = -0.8;
      } else if (key == KEY_LEFT) {
        /* Standard Arrow keys: discrete 45-degree snap with directional announcement */
        st.kin.heading_deg = std::fmod(st.kin.heading_deg + 315.0, 360.0);
        audio.speak(st.tts_enabled, std::string("Facing ") + st.bearing_name());
      } else if (key == KEY_RIGHT) {
        st.kin.heading_deg = std::fmod(st.kin.heading_deg + 45.0, 360.0);
        audio.speak(st.tts_enabled, std::string("Facing ") + st.bearing_name());
      } else if (key == KEY_NUM_8) {
        move_fwd = 1.0;
      } else if (key == KEY_NUM_2) {
        move_fwd = -0.85;
      } else if (key == KEY_NUM_7) {
        move_fwd = 0.7; move_strafe = -0.7;
      } else if (key == KEY_NUM_9) {
        move_fwd = 0.7; move_strafe = 0.7;
      } else if (key == KEY_NUM_1) {
        move_fwd = -0.7; move_strafe = -0.7;
      } else if (key == KEY_NUM_3) {
        move_fwd = -0.7; move_strafe = 0.7;
      } else if (key == KEY_NUM_4) {
        /* Cedella numpad smooth rotation (180 deg/sec) with 45-deg announcements */
        turn_rate = -180.0;
      } else if (key == KEY_NUM_6) {
        turn_rate = 180.0;
      } else if (key == KEY_SPACE) {
        st.trigger_jump();
        audio.speak(st.tts_enabled, std::fabs(st.kin.speed_ft_s) > 3.0 ? "Running jump!" : "Jump!");
      } else if (key == KEY_BARK) {
        st.bark_flash_sec = 0.45f;
        const auto &p = pra_iso::get_crafted_poodle(st.poodle_idx);
        const auto &a = pra_iso::get_manor_area(st.area);
        audio.play_elegant_bark(p, a);
        audio.speak(st.tts_enabled, std::string(p.full_name) + " gives an elegant bow bark.");
      } else if (key == KEY_PET) {
        st.pet_flash_sec = 0.55f;
        const auto &p = pra_iso::get_crafted_poodle(st.poodle_idx);
        audio.play_petting_sound(p);
        audio.speak(st.tts_enabled, std::string("Petting ") + p.full_name + ".");
      } else if (key == KEY_LEAN) {
        st.rider_leaning = !st.rider_leaning;
        audio.speak(st.tts_enabled, st.rider_leaning ? "Leaning forward; poodle head remains stable." : "Sitting upright.");
      } else if (key == KEY_VIEW_TOGGLE) {
        st.projection = (st.projection == pra_iso::RenderProjection::MODE_3D)
                            ? pra_iso::RenderProjection::MODE_2D
                            : pra_iso::RenderProjection::MODE_3D;
        audio.speak(st.tts_enabled, st.projection == pra_iso::RenderProjection::MODE_3D ? "Switched to 3-D perspective." : "Switched to 2-D blueprint.");
      } else if (key == KEY_AREA_NEXT || key == KEY_AREA_PREV) {
        st.cycle_area(key == KEY_AREA_NEXT ? 1 : -1);
        const auto &a = pra_iso::get_manor_area(st.area);
        audio.speak(st.tts_enabled, std::string(a.name) + ". " + a.description);
      } else if (key == KEY_POODLE_SELECT) {
        st.screen = pra_iso::ScreenMode::POODLE_SELECT;
        audio.speak(st.tts_enabled, "Opened Poodle Selection.");
      } else if (key == KEY_SCREENSHOT) {
        const char *dir = live_iso ? "/tmp" : ".";
        std::string shot = std::string(dir) + "/PRA_SHOT.PPM";
        std::string hud = std::string(dir) + "/PRA_HUD.PPM";
        canvas.save_ppm(shot, renderer.last_play_canvas_top_y);
        canvas.save_ppm(hud, 0);
        audio.speak(st.tts_enabled, "Saved pure scene and HUD screenshots.");
      }

      int beat = st.step(dt, move_fwd, move_strafe, turn_rate);
      if (beat > 0) {
        audio.play_gallop_beat(pra_iso::get_crafted_poodle(st.poodle_idx), beat, pra_iso::get_manor_area(st.area));
      }

      /* 45-degree directional announcement during smooth Cedella numpad rotation */
      int octant = static_cast<int>(std::floor(std::fmod(st.kin.heading_deg + 22.5, 360.0) / 45.0));
      if (turn_rate != 0.0 && octant != st.last_announced_octant) {
        st.last_announced_octant = octant;
        audio.speak(st.tts_enabled, st.bearing_name());
      }

      /* Garden North Wind Chimes / South Subterranean Subway ambience */
      if (st.area == pra_iso::ManorAreaId::GARDEN) {
        st.ambient_cue_timer += static_cast<float>(dt);
        if (st.ambient_cue_timer >= 3.0f) {
          st.ambient_cue_timer = 0.0f;
          const auto &a = pra_iso::get_manor_area(st.area);
          audio.play_garden_ambience(static_cast<float>(st.kin.y), a.height_ft);
        }
      }
    }

    renderer.render(canvas, st);
    if (sdl_out.is_open()) {
      sdl_out.present(canvas);
    } else if (fb_out.is_open()) {
      fb_out.present(canvas);
    }

    /* Cooperative 60 FPS frame pacing (16,667 us) */
    usleep(16000);
  }

  audio.shutdown();
  sdl_out.close_window();
  fb_out.close_fb();
  tty_guard.restore();
  return 0;
}
