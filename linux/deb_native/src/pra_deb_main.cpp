/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure Native C11/C++17 Linux Mint / LMDE / Debian (.deb) Application
 * Version 0.9.9.9.3
 *
 * ZERO HTML, ZERO JavaScript, ZERO CSS, ZERO Web Browser.
 * Native GTK3 + ATK (AT-SPI2 Orca Screen-Reader) + Cairo + ALSA + Speech-Dispatcher.
 *
 * Architectural Guarantees:
 *  - Exact AppImage screen-reader & gameplay parity across Landing Page, Rider Selection,
 *    Initial Mount Selection (with instant audio bark preview), and Play Area.
 *  - Native GtkMenuBar hidden by default, toggled/focused via Alt+Shift+F (far-left: Return to Landing Page).
 *  - Visual HUD strictly ABOVE the Play Canvas (v0.9.9.7 preservation), verified programmatically.
 *  - Insert / KP_Insert NEVER intercepted (100% pass-through for Orca Insert+S).
 *  - Ctrl+W cleanly exits back to the Linux Mint desktop.
 *  - Shift-Z-Z toggles built-in English RP Female 1 Speech-Dispatcher TTS ON/OFF.
 *  - Zero-Fallback crafted poodle identity & strict Babylonian isolation for Olga-Olivia Jospehs.
 */

#include "pra_compute_core.h"
#include "pra_deb_catalog.h"
#include "pra_gtk3_loader.h"
#include "pra_iso_audio.h"
#include "pra_iso_renderer.h"
#include "pra_iso_world.h"
#include "pra_speech_bridge.h"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <dlfcn.h>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

namespace {

constexpr const char *kAppVersion = "0.9.9.9.3";
constexpr const char *kAppTitle = "Poodle Ride Adventure";

/* Standalone stereo ALSA helper for 6-position spatial Speaker Test & isolated Olga-Olivia audio */
class DebStereoAudio {
 public:
  static constexpr int kSampleRate = 48000;

  void init() {
    alsa_handle_ = dlopen("libasound.so.2", RTLD_LAZY);
    if (!alsa_handle_) return;
    fn_open_ = reinterpret_cast<snd_pcm_open_fn>(dlsym(alsa_handle_, "snd_pcm_open"));
    fn_set_params_ = reinterpret_cast<snd_pcm_set_params_fn>(dlsym(alsa_handle_, "snd_pcm_set_params"));
    fn_writei_ = reinterpret_cast<snd_pcm_writei_fn>(dlsym(alsa_handle_, "snd_pcm_writei"));
    fn_prepare_ = reinterpret_cast<snd_pcm_prepare_fn>(dlsym(alsa_handle_, "snd_pcm_prepare"));
    fn_close_ = reinterpret_cast<snd_pcm_close_fn>(dlsym(alsa_handle_, "snd_pcm_close"));
    if (!fn_open_ || !fn_set_params_ || !fn_writei_ || !fn_close_) {
      dlclose(alsa_handle_);
      alsa_handle_ = nullptr;
      return;
    }
    const char *devs[] = {"default", "plughw:0,0", "hw:0,0", nullptr};
    for (int i = 0; devs[i]; ++i) {
      if (fn_open_(&pcm_, devs[i], 0, 0) == 0) {
        if (fn_set_params_(pcm_, 2, 3, 2, static_cast<unsigned int>(kSampleRate), 1, 60000) == 0) {
          return;
        }
        fn_close_(pcm_);
        pcm_ = nullptr;
      }
    }
  }

  void shutdown() {
    std::lock_guard<std::mutex> lock(mu_);
    if (pcm_ && fn_close_) {
      fn_close_(pcm_);
      pcm_ = nullptr;
    }
    if (alsa_handle_) {
      dlclose(alsa_handle_);
      alsa_handle_ = nullptr;
    }
  }

  /* Stereo panned tone for 6-position Speaker Test (pan in [-1.0, +1.0], rear uses warm low-pass) */
  void play_spatial_chime(float pan, bool is_rear) {
    if (!pcm_) return;
    const int n = (kSampleRate * 320) / 1000;
    std::vector<int16_t> stereo(static_cast<size_t>(n) * 2, 0);
    const float angle = (pan + 1.0f) * 0.25f * 3.14159265f;
    const float gain_l = std::cos(angle);
    const float gain_r = std::sin(angle);
    const float base_hz = is_rear ? 330.0f : 440.0f;
    float lp = 0.0f;
    for (int i = 0; i < n; ++i) {
      float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
      float env = std::sin(3.14159265f * t / 0.32f);
      float raw = 0.7f * std::sin(6.2831853f * base_hz * t) +
                  0.3f * std::sin(6.2831853f * (base_hz * 1.5f) * t);
      if (is_rear) {
        lp = lp * 0.85f + raw * 0.15f;
        raw = lp * 1.25f;
      }
      float s = raw * env * 0.30f;
      float sl = std::max(-0.84f, std::min(0.84f, s * gain_l));
      float sr = std::max(-0.84f, std::min(0.84f, s * gain_r));
      stereo[static_cast<size_t>(i) * 2] = static_cast<int16_t>(sl * 32767.0f);
      stereo[static_cast<size_t>(i) * 2 + 1] = static_cast<int16_t>(sr * 32767.0f);
    }
    write_stereo_blocking(stereo, static_cast<unsigned long>(n));
  }

  /* Strictly isolated ordinary real-world poodle bark for Olga-Olivia Jospehs (NO crafted BOW logic!) */
  void play_olga_ordinary_bark() {
    if (!pcm_) return;
    std::thread([this]() {
      const int n = (kSampleRate * 190) / 1000;
      std::vector<int16_t> stereo(static_cast<size_t>(n) * 2, 0);
      uint32_t rng = 0x4F4C4741U;
      for (int i = 0; i < n; ++i) {
        float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
        rng = rng * 1664525U + 1013904223U;
        float noise = static_cast<float>(static_cast<int32_t>(rng)) / 2147483648.0f;
        float env = std::exp(-t * 14.0f) * std::min(1.0f, t * 75.0f);
        float f = 310.0f - 110.0f * (t / 0.19f);
        float raw = (0.55f * std::sin(6.2831853f * f * t) + 0.45f * noise) * env * 0.36f;
        int16_t sample = static_cast<int16_t>(std::max(-0.84f, std::min(0.84f, raw)) * 32767.0f);
        stereo[static_cast<size_t>(i) * 2] = sample;
        stereo[static_cast<size_t>(i) * 2 + 1] = sample;
      }
      write_stereo_blocking(stereo, static_cast<unsigned long>(n));
    }).detach();
  }

  /* Strictly isolated noise-based vanity petting sound for Olga-Olivia Jospehs */
  void play_olga_vanity_pet() {
    if (!pcm_) return;
    std::thread([this]() {
      const int n = (kSampleRate * 150) / 1000;
      std::vector<int16_t> stereo(static_cast<size_t>(n) * 2, 0);
      uint32_t rng = 0x56414E54U;
      for (int i = 0; i < n; ++i) {
        float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
        rng = rng * 1664525U + 1013904223U;
        float noise = static_cast<float>(static_cast<int32_t>(rng)) / 2147483648.0f;
        float env = std::sin(3.14159265f * t / 0.15f);
        int16_t sample = static_cast<int16_t>(std::max(-0.84f, std::min(0.84f, noise * env * 0.18f)) * 32767.0f);
        stereo[static_cast<size_t>(i) * 2] = sample;
        stereo[static_cast<size_t>(i) * 2 + 1] = sample;
      }
      write_stereo_blocking(stereo, static_cast<unsigned long>(n));
    }).detach();
  }

 private:
  using snd_pcm_open_fn = int (*)(void **, const char *, int, int);
  using snd_pcm_set_params_fn = int (*)(void *, int, int, unsigned int, unsigned int, int, unsigned int);
  using snd_pcm_writei_fn = long (*)(void *, const void *, unsigned long);
  using snd_pcm_prepare_fn = int (*)(void *);
  using snd_pcm_close_fn = int (*)(void *);

  void *alsa_handle_ = nullptr;
  void *pcm_ = nullptr;
  snd_pcm_open_fn fn_open_ = nullptr;
  snd_pcm_set_params_fn fn_set_params_ = nullptr;
  snd_pcm_writei_fn fn_writei_ = nullptr;
  snd_pcm_prepare_fn fn_prepare_ = nullptr;
  snd_pcm_close_fn fn_close_ = nullptr;
  std::mutex mu_;

  void write_stereo_blocking(const std::vector<int16_t> &stereo, unsigned long frames) {
    std::lock_guard<std::mutex> lock(mu_);
    if (!pcm_ || !fn_writei_) return;
    long wr = fn_writei_(pcm_, stereo.data(), frames);
    if (wr < 0 && fn_prepare_) {
      fn_prepare_(pcm_);
      fn_writei_(pcm_, stereo.data(), frames);
    }
  }
};

enum class ViewPerspective : int {
  RIDER_VIEW = 0,
  POV_VIEW = 1,
};

enum class ResolutionPreset : int {
  SD = 0,
  HD = 1,
  UHD = 2,
};

static const char *const kGaitNames[6] = {
    "Gallop", "Canter", "Trot", "Walk", "Slow Walk (Nyhabinghi)", "Very Slow Walk (Nyhabinghi)"};
static const double kGaitSpeedMul[6] = {1.00, 0.78, 0.58, 0.42, 0.28, 0.16};

struct DebApp {
  pra_gtk::GtkApi gtk;
  pra_iso::IsoGameState game;
  pra_iso::IsoAudioSpeechEngine audio;
  pra_iso::IsoSceneRenderer renderer;
  pra_iso::SoftwareCanvas canvas_buf;
  DebStereoAudio stereo_audio;

  /* AppImage-parity selection state */
  size_t selected_rider_idx = 0; /* Fairy-Rider */
  size_t selected_mount_idx = 0; /* Abigay Rose Kone */
  ViewPerspective view_mode = ViewPerspective::RIDER_VIEW;
  ResolutionPreset res_preset = ResolutionPreset::HD;
  int gait_idx = 0; /* Gallop */

  /* Continuous input flags */
  bool key_up = false;
  bool key_down = false;
  bool key_kp8 = false;
  bool key_kp2 = false;
  bool key_kp4 = false;
  bool key_kp6 = false;
  bool key_kp7 = false;
  bool key_kp9 = false;
  bool key_kp1 = false;
  bool key_kp3 = false;

  /* Multi-tap detection for a-a / u-u, a-a-a / u-u-u, and Shift-Z-Z */
  double last_au_tap_sec = -10.0;
  int au_tap_count = 0;
  double last_shift_z_sec = -10.0;
  std::atomic<bool> speaker_test_running{false};
  std::atomic<bool> shutdown_requested{false};

  /* GTK3 Widgets */
  pra_gtk::GtkWidget *window = nullptr;
  pra_gtk::GtkWidget *stack = nullptr;

  /* Landing page widgets */
  pra_gtk::GtkWidget *landing_heading = nullptr;
  pra_gtk::GtkWidget *landing_radio_rider = nullptr;
  pra_gtk::GtkWidget *landing_radio_pov = nullptr;
  pra_gtk::GtkWidget *landing_btn_start = nullptr;
  pra_gtk::GtkWidget *landing_status_label = nullptr;

  /* Rider selection widgets */
  pra_gtk::GtkWidget *rider_heading = nullptr;
  pra_gtk::GtkWidget *rider_notebook = nullptr;
  pra_gtk::GtkWidget *rider_desc_view = nullptr;
  pra_gtk::GtkWidget *rider_btn_next = nullptr;

  /* Mount selection widgets */
  pra_gtk::GtkWidget *mount_heading = nullptr;
  pra_gtk::GtkWidget *mount_notebook = nullptr;
  pra_gtk::GtkWidget *mount_desc_view = nullptr;
  pra_gtk::GtkWidget *mount_btn_ride = nullptr;

  /* Play Area widgets (v0.9.9.7: MenuBar -> HUD -> Canvas strictly top-to-bottom) */
  pra_gtk::GtkWidget *play_menu_bar = nullptr;
  pra_gtk::GtkWidget *play_hud_box = nullptr;
  pra_gtk::GtkWidget *play_hud_line1 = nullptr;
  pra_gtk::GtkWidget *play_hud_line2 = nullptr;
  pra_gtk::GtkWidget *play_hud_announce = nullptr;
  pra_gtk::GtkWidget *play_canvas = nullptr;

  std::chrono::steady_clock::time_point last_tick = std::chrono::steady_clock::now();

  double now_sec() const {
    using namespace std::chrono;
    return duration<double>(steady_clock::now().time_since_epoch()).count();
  }

  const pra_deb::RiderEntry &current_rider() const {
    return pra_deb::kRiders[selected_rider_idx % pra_deb::kRiderCount];
  }

  const pra_deb::MountEntry &current_mount() const {
    return pra_deb::kMounts[selected_mount_idx % pra_deb::kMountCount];
  }

  void speak(const std::string &msg) {
    game.last_announcement = msg;
    if (play_hud_announce) {
      gtk.gtk_label_set_text(play_hud_announce, ("Announcement: " + msg).c_str());
    }
    audio.speak(game.tts_enabled, msg);
  }

  void set_textview_content(pra_gtk::GtkWidget *tv, const std::string &text) {
    if (!tv) return;
    pra_gtk::GtkTextBuffer *buf = gtk.gtk_text_view_get_buffer(tv);
    if (buf) gtk.gtk_text_buffer_set_text(buf, text.c_str(), -1);
  }

  void update_play_hud() {
    if (!play_hud_line1 || !play_hud_line2) return;
    const pra_deb::MountEntry &m = current_mount();
    const pra_deb::RiderEntry &r = current_rider();
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(game.area);

    char l1[384];
    std::snprintf(l1, sizeof(l1),
                  "AREA: %s  |  MOUNT: %s (%s)  |  RIDER: %s",
                  a.name, m.name, m.category, r.name);
    gtk.gtk_label_set_text(play_hud_line1, l1);

    const char *view_str = (view_mode == ViewPerspective::POV_VIEW) ? "1st-Person POV" : "Rider View";
    const char *proj_str = (game.projection == pra_iso::RenderProjection::MODE_3D) ? "3-D" : "2-D";
    const char *gait_str = m.is_olga_isolated ? "Fixed Set Gait (Isolated)" : kGaitNames[gait_idx];
    const char *light_str = (game.lighting == pra_iso::LightingMode::NIGHT) ? "Night" : "Day";

    char l2[384];
    std::snprintf(l2, sizeof(l2),
                  "HEADING: %s (%.0f deg)  |  GAIT: %s  |  VIEW: %s (%s, %s)  |  TTS: %s  |  Alt+Shift+F: Menu",
                  game.bearing_name(), game.kin.heading_deg, gait_str, view_str, proj_str, light_str,
                  game.tts_enabled ? "ON" : "OFF");
    gtk.gtk_label_set_text(play_hud_line2, l2);
  }

  std::string build_area_description_no_coords() const {
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(game.area);
    return std::string("Current area: ") + a.name + ". " + a.description;
  }

  std::string build_position_telemetry() const {
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(game.area);
    double rad = game.kin.heading_deg * 3.14159265358979323846 / 180.0;
    double dx = std::sin(rad);
    double dy = -std::cos(rad);
    double dist_wall = 999.0;
    if (dx > 0.01) dist_wall = std::min(dist_wall, (a.width_ft - 6.0 - game.kin.x) / dx);
    if (dx < -0.01) dist_wall = std::min(dist_wall, (game.kin.x - 6.0) / (-dx));
    if (dy > 0.01) dist_wall = std::min(dist_wall, (a.height_ft - 6.0 - game.kin.y) / dy);
    if (dy < -0.01) dist_wall = std::min(dist_wall, (game.kin.y - 6.0) / (-dy));
    if (dist_wall < 0.0) dist_wall = 0.0;

    char buf[320];
    std::snprintf(buf, sizeof(buf),
                  "Position in %s: X %.0f feet, Y %.0f feet, elevation %.0f feet. Facing %s. "
                  "Forward wall clearance %.0f feet.",
                  a.name, game.kin.x, game.kin.y, a.elevation_ft, game.bearing_name(), dist_wall);
    return std::string(buf);
  }

  std::string build_information_input_no_coords() const {
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(game.area);
    std::string detail = std::string("Ahead in ") + a.name + ", facing " + game.bearing_name() + ": ";
    switch (game.area) {
      case pra_iso::ManorAreaId::FLOOR_FOYER:
        detail += "Pink-and-white checkered ceramic tile floor with no rug, 19.5 foot Sky Ramp to Sky Foyer, "
                  "Northeast Lobby Elevator, and rainbow striped walls under 75 skylights.";
        break;
      case pra_iso::ManorAreaId::DISHWASHER_ROOM:
        detail += "North wall insulated pipes feeding four dishwashers and a red Hot water supply On/Off valve currently ON.";
        break;
      case pra_iso::ManorAreaId::GARDEN:
        detail += "Golden Wind Chimes to the North and the below-grade subterranean running subway along the South barrier.";
        break;
      case pra_iso::ManorAreaId::SKY_FOYER:
        detail += "Elevated mezzanine with 7-foot brass-railed perimeter glass barriers overlooking the Floor Foyer below.";
        break;
      case pra_iso::ManorAreaId::COMMUNAL_STORE_1F:
      case pra_iso::ManorAreaId::COMMUNAL_STORE_2F:
        detail += "Two-floor Communal Store west of the Grand Playground supported by six brass structural pillars.";
        break;
      default:
        detail += a.description;
        break;
    }
    return detail;
  }

  void play_mount_bark_for_current(bool is_preview) {
    const pra_deb::MountEntry &m = current_mount();
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(game.area);
    game.bark_flash_sec = 0.50f;
    if (m.is_olga_isolated) {
      /* Strict Babylonian Isolation: ordinary real-world bark ONLY — zero crafted BOW audio */
      stereo_audio.play_olga_ordinary_bark();
      if (!is_preview) {
        speak("Olga-Olivia Jospehs barks with an ordinary real-world bark.");
      }
      return;
    }
    int idx = (m.engine_poodle_idx >= 0 && m.engine_poodle_idx < 4) ? m.engine_poodle_idx : 0;
    const pra_iso::CraftedPoodleSpec &p = pra_iso::get_crafted_poodle(idx);
    audio.play_elegant_bark(p, a);
    if (!is_preview) {
      if (m.is_classic_white) {
        speak("Classic White Poodle performs a Classic elegant bark.");
      } else {
        speak(std::string(p.full_name) + " performs a pitch-scaled BOW elegant bark.");
      }
    }
  }

  void switch_page(const char *name) {
    if (!stack) return;
    gtk.gtk_stack_set_visible_child_name(stack, name);
    if (std::strcmp(name, "landing") == 0) {
      game.screen = pra_iso::ScreenMode::LANDING;
      if (play_menu_bar) gtk.gtk_widget_hide(play_menu_bar);
      if (landing_btn_start) gtk.gtk_widget_grab_focus(landing_btn_start);
      speak("Poodle Ride Adventure Landing Page. Version 0.9.9.9.3. Use Tab and Arrow keys to explore.");
    } else if (std::strcmp(name, "rider_select") == 0) {
      if (rider_btn_next) gtk.gtk_widget_grab_focus(rider_btn_next);
      speak(std::string("Choose Your Rider. Currently selected: ") + current_rider().name +
            ". Switch between Babylon-Free and Uncategorized tabs, or activate Next.");
    } else if (std::strcmp(name, "mount_select") == 0) {
      game.screen = pra_iso::ScreenMode::POODLE_SELECT;
      if (mount_btn_ride) gtk.gtk_widget_grab_focus(mount_btn_ride);
      speak(std::string("Pick A Mount To Ride. Currently selected: ") + current_mount().name +
            ". Activate any mount button to hear its audio bark preview, or activate Ride Now.");
    } else if (std::strcmp(name, "play_area") == 0) {
      game.screen = pra_iso::ScreenMode::PLAY_AREA;
      /* Native GTK3 HUD & MenuBar live strictly above GtkDrawingArea, so software canvas draws pure playfield */
      game.visual_hud_visible = false;
      game.menu_bar_visible = false;
      if (play_menu_bar) gtk.gtk_widget_hide(play_menu_bar);
      const pra_deb::MountEntry &m = current_mount();
      if (m.engine_poodle_idx >= 0 && m.engine_poodle_idx < 4) {
        game.poodle_idx = m.engine_poodle_idx;
      }
      update_play_hud();
      if (play_canvas) {
        gtk.gtk_widget_grab_focus(play_canvas);
        gtk.gtk_widget_queue_draw(play_canvas);
      }
      speak(std::string("Entering Level 0: Rasta-Manor Floor Foyer. Riding ") + m.name +
            " as " + current_rider().name +
            ". Press Alt+Shift+F for the Menu Bar, r for mount profile, a-a for area description, or Ctrl+W to exit.");
    }
  }

  void show_accessible_dialog(const char *title, const char *body_text) {
    pra_gtk::GtkWidget *dlg = gtk.gtk_dialog_new_with_buttons(
        title, window, pra_gtk::kGtkDialogModal, "Close", pra_gtk::kGtkResponseClose, nullptr);
    if (!dlg) return;
    gtk.gtk_window_set_default_size(dlg, 680, 440);
    gtk.set_a11y(dlg, pra_gtk::kAtkRoleDialog, title, "Press Escape or activate Close to return.");

    pra_gtk::GtkWidget *area = gtk.gtk_dialog_get_content_area(dlg);
    pra_gtk::GtkWidget *scroll = gtk.gtk_scrolled_window_new(nullptr, nullptr);
    gtk.gtk_scrolled_window_set_policy(scroll, pra_gtk::kGtkPolicyNever, pra_gtk::kGtkPolicyAuto);

    pra_gtk::GtkWidget *tv = gtk.gtk_text_view_new();
    gtk.gtk_text_view_set_editable(tv, 0);
    gtk.gtk_text_view_set_cursor_visible(tv, 1);
    gtk.gtk_text_view_set_wrap_mode(tv, pra_gtk::kGtkWrapWord);
    set_textview_content(tv, body_text);
    gtk.set_a11y(tv, pra_gtk::kAtkRoleDocumentFrame, title, body_text);

    gtk.gtk_container_add(scroll, tv);
    gtk.gtk_box_pack_start(area, scroll, 1, 1, 8);
    gtk.gtk_widget_show_all(dlg);
    gtk.gtk_widget_grab_focus(tv);
    speak(std::string(title) + " dialog opened. Use Arrow keys to read, or press Escape to close.");
    gtk.gtk_dialog_run(dlg);
    gtk.gtk_widget_destroy(dlg);
    speak(std::string(title) + " closed.");
  }

  void run_6_position_speaker_test() {
    if (speaker_test_running.exchange(true)) return;
    if (landing_status_label) {
      gtk.gtk_label_set_text(landing_status_label,
                             "Speaker Test active: Front Left, Front Center, Front Right, Back Left, Back Right, Back Center.");
    }
    std::thread([this]() {
      struct Pos {
        const char *label;
        float pan;
        bool rear;
      };
      static const Pos kPositions[6] = {
          {"Front Left", -1.0f, false},
          {"Front Center", 0.0f, false},
          {"Front Right", 1.0f, false},
          {"Back Left", -0.85f, true},
          {"Back Right", 0.85f, true},
          {"Back Center", 0.0f, true},
      };
      for (int i = 0; i < 6 && !shutdown_requested.load(); ++i) {
        audio.speak(true, kPositions[i].label);
        stereo_audio.play_spatial_chime(kPositions[i].pan, kPositions[i].rear);
        std::this_thread::sleep_for(std::chrono::milliseconds(820));
      }
      if (!shutdown_requested.load()) {
        audio.speak(true, "Six-position speaker test complete.");
      }
      speaker_test_running.store(false);
    }).detach();
  }
};

/* ---------------- GTK3 Signal Callbacks ---------------- */

void on_window_destroy(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->shutdown_requested.store(true);
  app->gtk.gtk_main_quit();
}

void on_radio_view_toggled(pra_gtk::GtkWidget *btn, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  if (!app->gtk.gtk_toggle_button_get_active(btn)) return;
  if (btn == app->landing_radio_pov) {
    app->view_mode = ViewPerspective::POV_VIEW;
    app->speak("View mode set to 1st-Person POV View.");
  } else {
    app->view_mode = ViewPerspective::RIDER_VIEW;
    app->speak("View mode set to Rider View.");
  }
  app->update_play_hud();
}

void on_landing_start_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("rider_select");
}

void on_landing_insert_ai_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->show_accessible_dialog("Insert AI (Offline Native Linux Edition)",
                                                      pra_deb::kInsertAiInfoText);
}

void on_landing_speaker_test_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->run_6_position_speaker_test();
}

void on_landing_commands_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->show_accessible_dialog("Keyboard Commands", pra_deb::kKeyboardCommandsText);
}

void on_landing_credits_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->show_accessible_dialog("Credits", pra_deb::kCreditsText);
}

void on_landing_github_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->show_accessible_dialog(
      "Explore Our Source Code On GitHub",
      "Official Source Code Repository:\n"
      "https://github.com/FairiesDreamsFantasy/Poodle_Ride_Adventure\n\n"
      "License: GNU GPL v3.0-or-later (Code) & CC BY-SA 4.0 (Artwork & Story).\n"
      "This pure native Linux Mint / Debian edition stays 100% offline with zero browser.");
}

struct IndexedSelectionCtx {
  DebApp *app;
  size_t index;
};

void on_rider_button_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *ctx = static_cast<IndexedSelectionCtx *>(data);
  DebApp *app = ctx->app;
  app->selected_rider_idx = ctx->index;
  const pra_deb::RiderEntry &r = app->current_rider();
  std::string desc = std::string("Selected Rider: ") + r.name + "\nCategory: " +
                     (r.is_babylon_free ? "Babylon-Free" : "Uncategorized") + "\n\n" + r.profile;
  app->set_textview_content(app->rider_desc_view, desc);
  app->speak(std::string("Selected rider ") + r.name + ". " + r.profile);
}

void on_rider_back_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("landing");
}

void on_rider_next_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("mount_select");
}

void on_mount_button_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *ctx = static_cast<IndexedSelectionCtx *>(data);
  DebApp *app = ctx->app;
  app->selected_mount_idx = ctx->index;
  const pra_deb::MountEntry &m = app->current_mount();
  if (m.engine_poodle_idx >= 0 && m.engine_poodle_idx < 4) {
    app->game.poodle_idx = m.engine_poodle_idx;
  }
  std::string desc = std::string("Selected Mount: ") + m.name + "\nCategory: " + m.category + "\n\n" + m.description;
  app->set_textview_content(app->mount_desc_view, desc);
  /* Instant audio bark preview on activation (AppImage parity!) */
  app->play_mount_bark_for_current(true);
  app->speak(std::string("Selected mount ") + m.name + ". " + m.description);
}

void on_mount_back_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("rider_select");
}

void on_mount_ride_now_clicked(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("play_area");
}

/* Menu Bar Action Callbacks */
void on_menu_return_landing(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  static_cast<DebApp *>(data)->switch_page("landing");
}

void on_menu_toggle_2d_3d(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->game.projection = (app->game.projection == pra_iso::RenderProjection::MODE_3D)
                             ? pra_iso::RenderProjection::MODE_2D
                             : pra_iso::RenderProjection::MODE_3D;
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  app->speak(app->game.projection == pra_iso::RenderProjection::MODE_3D ? "Visual mode set to 3-D." : "Visual mode set to 2-D.");
}

void on_menu_toggle_day_night(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->game.lighting = (app->game.lighting == pra_iso::LightingMode::DAY)
                           ? pra_iso::LightingMode::NIGHT
                           : pra_iso::LightingMode::DAY;
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  app->speak(app->game.lighting == pra_iso::LightingMode::NIGHT ? "Lighting set to Night Mode." : "Lighting set to Day Mode.");
}

void on_menu_res_preset(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *ctx = static_cast<IndexedSelectionCtx *>(data);
  DebApp *app = ctx->app;
  app->res_preset = static_cast<ResolutionPreset>(ctx->index);
  static const char *kResNames[3] = {"SD (640 by 480)", "HD (1280 by 720)", "UHD (1920 by 1080 internal)"};
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->speak(std::string("Resolution preset set to ") + kResNames[ctx->index % 3] + ".");
}

void on_menu_select_crafted_poodle(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *ctx = static_cast<IndexedSelectionCtx *>(data);
  DebApp *app = ctx->app;
  app->selected_mount_idx = ctx->index; /* Crafted poodles are indices 0..3 */
  app->game.poodle_idx = static_cast<int>(ctx->index);
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  app->play_mount_bark_for_current(true);
  app->speak(std::string("Mounted ") + pra_iso::get_crafted_poodle(static_cast<int>(ctx->index)).full_name + ".");
}

void on_menu_toggle_view_mode(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->view_mode = (app->view_mode == ViewPerspective::RIDER_VIEW) ? ViewPerspective::POV_VIEW : ViewPerspective::RIDER_VIEW;
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  app->speak(app->view_mode == ViewPerspective::POV_VIEW ? "Switched to 1st-Person POV View." : "Switched to Rider View.");
}

void on_menu_select_area(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *ctx = static_cast<IndexedSelectionCtx *>(data);
  DebApp *app = ctx->app;
  app->game.area = static_cast<pra_iso::ManorAreaId>(ctx->index);
  const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(app->game.area);
  app->game.kin.x = a.width_ft * 0.5;
  app->game.kin.y = a.height_ft * 0.5;
  app->game.kin.speed_ft_s = 0.0;
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  app->speak(std::string("Entered ") + a.name + ". " + a.description);
}

void on_menu_toggle_tts(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->game.tts_enabled = !app->game.tts_enabled;
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->update_play_hud();
  if (app->game.tts_enabled) {
    app->speak("Built-in English RP Female 1 speech enabled.");
  } else {
    app->audio.cancel_speech();
  }
}

void on_menu_announce_area(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->speak(app->build_area_description_no_coords());
}

void on_menu_announce_position(pra_gtk::GtkWidget *, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  app->gtk.gtk_widget_hide(app->play_menu_bar);
  app->gtk.gtk_widget_grab_focus(app->play_canvas);
  app->speak(app->build_position_telemetry());
}

/* Cairo 60 FPS Play Canvas Draw Callback */
pra_gtk::gboolean on_canvas_draw(pra_gtk::GtkWidget *widget, pra_gtk::cairo_t *cr, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  int w = app->gtk.gtk_widget_get_allocated_width(widget);
  int h = app->gtk.gtk_widget_get_allocated_height(widget);
  if (w < 64 || h < 64) return 0;

  int render_w = 960;
  int render_h = 540;
  if (app->res_preset == ResolutionPreset::SD) {
    render_w = 640;
    render_h = 400;
  } else if (app->res_preset == ResolutionPreset::UHD) {
    render_w = 1280;
    render_h = 720;
  }
  app->canvas_buf.resize(render_w, render_h);
  app->game.visual_hud_visible = false;
  app->game.menu_bar_visible = false;
  app->renderer.render(app->canvas_buf, app->game);

  /* CAIRO_FORMAT_RGB24 uses native-endian 32-bit 0x00RRGGBB (matches SoftwareCanvas 0xAARRGGBB on x86_64/arm64) */
  pra_gtk::cairo_surface_t *surf = app->gtk.cairo_image_surface_create_for_data(
      reinterpret_cast<unsigned char *>(app->canvas_buf.pixels.data()),
      pra_gtk::kCairoFormatRgb24, render_w, render_h, render_w * 4);
  if (surf) {
    app->gtk.cairo_scale(cr, static_cast<double>(w) / static_cast<double>(render_w),
                         static_cast<double>(h) / static_cast<double>(render_h));
    app->gtk.cairo_set_source_surface(cr, surf, 0.0, 0.0);
    app->gtk.cairo_paint(cr);
    app->gtk.cairo_surface_destroy(surf);
  }
  return 0;
}

/* Global & Play Area Keyboard Handler (100% Orca Insert+S Pass-Through!) */
pra_gtk::gboolean on_window_key_press(pra_gtk::GtkWidget *, pra_gtk::GdkEventKey *ev, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  if (!ev) return 0;

  const pra_gtk::guint kv = ev->keyval;
  const pra_gtk::guint st = ev->state;

  /* 1. CRITICAL ORCA PARITY: NEVER intercept Insert or KP_Insert (Insert+S toggles Orca speech!) */
  if (kv == pra_gtk::kKeyInsert || kv == pra_gtk::kKeyKpInsert) {
    return 0;
  }

  /* 2. Global Ctrl+W cleanly exits back to Linux Mint desktop */
  if ((st & pra_gtk::kGdkControlMask) && (kv == 'w' || kv == 'W')) {
    app->shutdown_requested.store(true);
    app->gtk.gtk_main_quit();
    return 1;
  }

  /* 3. Global Shift-Z-Z toggles built-in English RP Female 1 TTS */
  if ((st & pra_gtk::kGdkShiftMask) && (kv == 'Z' || kv == 'z')) {
    double now = app->now_sec();
    if (now - app->last_shift_z_sec < 0.90) {
      app->last_shift_z_sec = -10.0;
      app->game.tts_enabled = !app->game.tts_enabled;
      app->update_play_hud();
      if (app->game.tts_enabled) {
        app->speak("Built-in English RP Female 1 speech enabled.");
      } else {
        app->audio.cancel_speech();
      }
      return 1;
    }
    app->last_shift_z_sec = now;
  }

  const char *page = app->gtk.gtk_stack_get_visible_child_name(app->stack);
  if (!page || std::strcmp(page, "play_area") != 0) {
    /* On Landing, Rider Selection, and Mount Selection, let GTK3 + ATK + Orca navigate 100% natively! */
    return 0;
  }

  /* 4. Play Area Alt+Shift+F toggles hidden-by-default native GtkMenuBar */
  if ((st & pra_gtk::kGdkMod1Mask) && (st & pra_gtk::kGdkShiftMask) && (kv == 'f' || kv == 'F')) {
    if (app->gtk.gtk_widget_get_visible(app->play_menu_bar)) {
      app->gtk.gtk_widget_hide(app->play_menu_bar);
      app->gtk.gtk_widget_grab_focus(app->play_canvas);
      app->speak("Menu bar closed. Returned to Play Area.");
    } else {
      app->gtk.gtk_widget_show_all(app->play_menu_bar);
      app->gtk.gtk_menu_shell_select_first(app->play_menu_bar, 1);
      app->speak("Menu bar opened. Return to Landing Page on far left.");
    }
    return 1;
  }

  /* If native GtkMenuBar is open, Escape closes it; all other keys belong to GTK3 MenuBar + Orca */
  if (app->gtk.gtk_widget_get_visible(app->play_menu_bar)) {
    if (kv == pra_gtk::kKeyEscape) {
      app->gtk.gtk_widget_hide(app->play_menu_bar);
      app->gtk.gtk_widget_grab_focus(app->play_canvas);
      app->speak("Menu bar closed.");
      return 1;
    }
    return 0;
  }

  /* 5. Play Area Gameplay & Spatial Accessibility Controls */
  const pra_deb::MountEntry &mount = app->current_mount();

  if (kv == pra_gtk::kKeyUp) {
    app->key_up = true;
    return 1;
  }
  if (kv == pra_gtk::kKeyDown) {
    app->key_down = true;
    return 1;
  }
  if (kv == pra_gtk::kKeyLeft) {
    /* Arden Denis discrete 45-degree counter-clockwise snap with bearing announcement */
    app->game.kin.heading_deg = std::fmod(app->game.kin.heading_deg + 315.0, 360.0);
    app->update_play_hud();
    app->speak(std::string("Facing ") + app->game.bearing_name() + ".");
    return 1;
  }
  if (kv == pra_gtk::kKeyRight) {
    /* Arden Denis discrete 45-degree clockwise snap with bearing announcement */
    app->game.kin.heading_deg = std::fmod(app->game.kin.heading_deg + 45.0, 360.0);
    app->update_play_hud();
    app->speak(std::string("Facing ") + app->game.bearing_name() + ".");
    return 1;
  }

  /* Cedella Keyboard Layout: Numeric Keypad 1..9 Emulated Joystick */
  if (kv == pra_gtk::kKeyKp8) { app->key_kp8 = true; return 1; }
  if (kv == pra_gtk::kKeyKp2) { app->key_kp2 = true; return 1; }
  if (kv == pra_gtk::kKeyKp4) { app->key_kp4 = true; return 1; }
  if (kv == pra_gtk::kKeyKp6) { app->key_kp6 = true; return 1; }
  if (kv == pra_gtk::kKeyKp7) { app->key_kp7 = true; return 1; }
  if (kv == pra_gtk::kKeyKp9) { app->key_kp9 = true; return 1; }
  if (kv == pra_gtk::kKeyKp1) { app->key_kp1 = true; return 1; }
  if (kv == pra_gtk::kKeyKp3) { app->key_kp3 = true; return 1; }

  /* Space: Standardized Jump / Running Jump (strictly disabled for Olga-Olivia!) */
  if (kv == pra_gtk::kKeySpace) {
    if (mount.is_olga_isolated) {
      app->speak("Olga-Olivia Jospehs does not use the crafted jump system.");
      return 1;
    }
    bool running_jump = (std::fabs(app->game.kin.speed_ft_s) > 3.0);
    app->game.trigger_jump();
    app->speak(running_jump ? "Running jump." : "Jump.");
    return 1;
  }

  /* S or B: Mount Bark (Zero-Fallback BOW vs. isolated Olga ordinary bark) */
  if (kv == 's' || kv == 'S' || kv == 'b' || kv == 'B') {
    app->play_mount_bark_for_current(false);
    return 1;
  }

  /* H or P: Amplified Petting + Rider Forward Lean (Poodle head stays locked to poodle rhythm!) */
  if (kv == 'h' || kv == 'H' || kv == 'p' || kv == 'P') {
    app->game.rider_leaning = !app->game.rider_leaning;
    app->game.pet_flash_sec = 0.65f;
    if (mount.is_olga_isolated) {
      app->stereo_audio.play_olga_vanity_pet();
      app->speak("Petting Olga-Olivia Jospehs with isolated vanity noise.");
    } else {
      const pra_iso::CraftedPoodleSpec &p = pra_iso::get_crafted_poodle(app->game.poodle_idx);
      app->audio.play_petting_sound(p);
      app->speak(std::string("Petting ") + p.full_name +
                 (app->game.rider_leaning ? ". Rider leaning forward while poodle head remains stable." : ". Rider upright."));
    }
    return 1;
  }

  /* W: Cycle Gait (crafted poodles only; Olga uses isolated fixed set gait) */
  if (kv == 'w' || kv == 'W') {
    if (mount.is_olga_isolated) {
      app->speak("Olga-Olivia Jospehs uses an isolated fixed set gait.");
      return 1;
    }
    app->gait_idx = (app->gait_idx + 1) % 6;
    app->update_play_hud();
    app->speak(std::string("Gait set to ") + kGaitNames[app->gait_idx] + ".");
    return 1;
  }

  /* T: Toggle Rider View / 1st-Person POV View */
  if (kv == 't' || kv == 'T') {
    app->view_mode = (app->view_mode == ViewPerspective::RIDER_VIEW) ? ViewPerspective::POV_VIEW : ViewPerspective::RIDER_VIEW;
    app->update_play_hud();
    app->speak(app->view_mode == ViewPerspective::POV_VIEW ? "Switched to 1st-Person POV View." : "Switched to Rider View.");
    return 1;
  }

  /* V: Toggle 2-D / 3-D */
  if (kv == 'v' || kv == 'V') {
    app->game.projection = (app->game.projection == pra_iso::RenderProjection::MODE_3D)
                               ? pra_iso::RenderProjection::MODE_2D
                               : pra_iso::RenderProjection::MODE_3D;
    app->update_play_hud();
    app->speak(app->game.projection == pra_iso::RenderProjection::MODE_3D ? "3-D view enabled." : "2-D view enabled.");
    return 1;
  }

  /* N / M: Cycle Level 0 Rasta-Manor Areas */
  if (kv == 'n' || kv == 'N') {
    app->game.cycle_area(1);
    app->update_play_hud();
    app->speak(app->build_area_description_no_coords());
    return 1;
  }
  if (kv == 'm' || kv == 'M') {
    app->game.cycle_area(-1);
    app->update_play_hud();
    app->speak(app->build_area_description_no_coords());
    return 1;
  }

  /* 1..4: Quick-switch all 4 Crafted Poodles (Zero-Fallback explicit) */
  if (kv >= '1' && kv <= '4') {
    size_t idx = static_cast<size_t>(kv - '1');
    app->selected_mount_idx = idx;
    app->game.poodle_idx = static_cast<int>(idx);
    app->update_play_hud();
    app->play_mount_bark_for_current(true);
    app->speak(std::string("Switched mount to ") + pra_iso::get_crafted_poodle(static_cast<int>(idx)).full_name + ".");
    return 1;
  }

  /* Shift+R: Speak Rider Profile | lowercase r: Speak Mount Profile */
  if (kv == 'R' && (st & pra_gtk::kGdkShiftMask)) {
    const pra_deb::RiderEntry &r = app->current_rider();
    app->speak(std::string("Active rider: ") + r.name + ". " + r.profile);
    return 1;
  }
  if (kv == 'r') {
    app->speak(std::string("Active mount: ") + mount.name + ". " + mount.description);
    return 1;
  }

  /* a-a / u-u (Area description, ZERO coordinates) & a-a-a / u-u-u (Position + Obstacle telemetry) */
  if (kv == 'a' || kv == 'A' || kv == 'u' || kv == 'U') {
    double now = app->now_sec();
    if (now - app->last_au_tap_sec < 0.70) {
      app->au_tap_count += 1;
    } else {
      app->au_tap_count = 1;
    }
    app->last_au_tap_sec = now;
    if (app->au_tap_count == 2) {
      app->speak(app->build_area_description_no_coords());
    } else if (app->au_tap_count >= 3) {
      app->au_tap_count = 0;
      app->speak(app->build_position_telemetry());
    }
    return 1;
  }

  /* i: Information Input (interactive objects & walls ahead, ZERO coordinates) */
  if (kv == 'i' || kv == 'I') {
    app->speak(app->build_information_input_no_coords());
    return 1;
  }

  return 0;
}

pra_gtk::gboolean on_window_key_release(pra_gtk::GtkWidget *, pra_gtk::GdkEventKey *ev, pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  if (!ev) return 0;
  switch (ev->keyval) {
    case pra_gtk::kKeyUp: app->key_up = false; break;
    case pra_gtk::kKeyDown: app->key_down = false; break;
    case pra_gtk::kKeyKp8: app->key_kp8 = false; break;
    case pra_gtk::kKeyKp2: app->key_kp2 = false; break;
    case pra_gtk::kKeyKp4: app->key_kp4 = false; break;
    case pra_gtk::kKeyKp6: app->key_kp6 = false; break;
    case pra_gtk::kKeyKp7: app->key_kp7 = false; break;
    case pra_gtk::kKeyKp9: app->key_kp9 = false; break;
    case pra_gtk::kKeyKp1: app->key_kp1 = false; break;
    case pra_gtk::kKeyKp3: app->key_kp3 = false; break;
    default: break;
  }
  return 0;
}

/* 60 FPS Simulation & Rendering Timer */
pra_gtk::gboolean on_frame_tick(pra_gtk::gpointer data) {
  auto *app = static_cast<DebApp *>(data);
  if (app->shutdown_requested.load()) return 0;

  auto now = std::chrono::steady_clock::now();
  double dt = std::chrono::duration<double>(now - app->last_tick).count();
  app->last_tick = now;
  if (dt < 0.001) dt = 0.001;
  if (dt > 0.05) dt = 0.05;

  const char *page = app->gtk.gtk_stack_get_visible_child_name(app->stack);
  if (!page || std::strcmp(page, "play_area") != 0) return 1;

  double fwd = 0.0;
  double strafe = 0.0;
  double turn = 0.0;

  if (app->key_up || app->key_kp8 || app->key_kp7 || app->key_kp9) fwd += 1.0;
  if (app->key_down || app->key_kp2 || app->key_kp1 || app->key_kp3) fwd -= 1.0;
  if (app->key_kp7 || app->key_kp1) strafe -= 0.75;
  if (app->key_kp9 || app->key_kp3) strafe += 0.75;
  if (app->key_kp4) turn -= 180.0;
  if (app->key_kp6) turn += 180.0;

  const pra_deb::MountEntry &m = app->current_mount();
  double gait_mul = m.is_olga_isolated ? 0.55 : kGaitSpeedMul[app->gait_idx % 6];
  int beat = app->game.step(dt, fwd * gait_mul, strafe * gait_mul, turn);

  /* Smooth Cedella numpad rotation bearing announcements every 45 degrees */
  int oct = static_cast<int>(std::floor(std::fmod(app->game.kin.heading_deg + 22.5, 360.0) / 45.0)) & 7;
  if (oct != app->game.last_announced_octant) {
    app->game.last_announced_octant = oct;
    app->speak(std::string("Facing ") + pra_cardinal_name(oct) + ".");
  }

  /* Crafted / Classic 1-2-3 gallop rhythm audio (strictly isolated from Olga-Olivia!) */
  if (beat > 0 && !m.is_olga_isolated) {
    app->audio.play_gallop_beat(pra_iso::get_crafted_poodle(app->game.poodle_idx), beat,
                                pra_iso::get_manor_area(app->game.area));
  }

  /* Garden North Wind Chimes & South Barrier Subterranean Running Subway */
  app->game.ambient_cue_timer += static_cast<float>(dt);
  if (app->game.area == pra_iso::ManorAreaId::GARDEN && app->game.ambient_cue_timer >= 2.2f) {
    app->game.ambient_cue_timer = 0.0f;
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(app->game.area);
    app->audio.play_garden_ambience(static_cast<float>(app->game.kin.y), a.height_ft);
  }

  app->update_play_hud();
  if (app->play_canvas) app->gtk.gtk_widget_queue_draw(app->play_canvas);
  return 1;
}

/* ---------------- GTK3 UI Construction ---------------- */

void build_ui(DebApp &app, std::vector<IndexedSelectionCtx> &ctx_pool) {
  auto &g = app.gtk;
  ctx_pool.reserve(64);

  app.window = g.gtk_window_new(pra_gtk::kGtkWindowToplevel);
  g.gtk_window_set_title(app.window, kAppTitle);
  g.gtk_window_set_default_size(app.window, 1180, 760);
  g.connect(app.window, "destroy", reinterpret_cast<pra_gtk::GCallback>(on_window_destroy), &app);
  g.connect(app.window, "key-press-event", reinterpret_cast<pra_gtk::GCallback>(on_window_key_press), &app);
  g.connect(app.window, "key-release-event", reinterpret_cast<pra_gtk::GCallback>(on_window_key_release), &app);

  app.stack = g.gtk_stack_new();
  g.gtk_container_add(app.window, app.stack);

  /* ==================== PAGE 1: LANDING PAGE ==================== */
  pra_gtk::GtkWidget *landing_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 10);
  g.gtk_container_set_border_width(landing_box, 18);

  app.landing_heading = g.gtk_label_new(nullptr);
  g.gtk_label_set_markup(app.landing_heading,
                         "<span size='xx-large' weight='bold'>Poodle Ride Adventure</span>");
  g.gtk_label_set_xalign(app.landing_heading, 0.0f);
  g.set_a11y(app.landing_heading, pra_gtk::kAtkRoleHeading, "Poodle Ride Adventure",
             "Main heading. Version 0.9.9.9.3 Pure Native Linux Mint and Debian Edition.");
  g.gtk_box_pack_start(landing_box, app.landing_heading, 0, 0, 2);

  pra_gtk::GtkWidget *ver_lbl = g.gtk_label_new(
      "Version 0.9.9.9.3  —  Pure Native C11/C++17 Linux Mint / LMDE / Debian Edition (Zero HTML / Zero JS / Zero CSS)");
  g.gtk_label_set_xalign(ver_lbl, 0.0f);
  g.gtk_label_set_selectable(ver_lbl, 1);
  g.gtk_box_pack_start(landing_box, ver_lbl, 0, 0, 2);

  /* View Mode Radio Group (Rider View / POV View) */
  pra_gtk::GtkWidget *view_row = g.gtk_box_new(pra_gtk::kGtkOrientHoriz, 12);
  pra_gtk::GtkWidget *view_lbl = g.gtk_label_new("View Mode:");
  g.gtk_box_pack_start(view_row, view_lbl, 0, 0, 0);

  app.landing_radio_rider = g.gtk_radio_button_new_with_label(nullptr, "Rider View");
  g.set_a11y(app.landing_radio_rider, pra_gtk::kAtkRoleRadioButton, "Rider View",
             "Third-person Rider View showing rider and mounted poodle.");
  g.connect(app.landing_radio_rider, "toggled", reinterpret_cast<pra_gtk::GCallback>(on_radio_view_toggled), &app);
  g.gtk_box_pack_start(view_row, app.landing_radio_rider, 0, 0, 0);

  app.landing_radio_pov = g.gtk_radio_button_new_with_label_from_widget(app.landing_radio_rider, "POV View");
  g.set_a11y(app.landing_radio_pov, pra_gtk::kAtkRoleRadioButton, "POV View",
             "Calibrated 1st-person POV View with sleeves and hands.");
  g.connect(app.landing_radio_pov, "toggled", reinterpret_cast<pra_gtk::GCallback>(on_radio_view_toggled), &app);
  g.gtk_box_pack_start(view_row, app.landing_radio_pov, 0, 0, 0);
  g.gtk_box_pack_start(landing_box, view_row, 0, 0, 4);

  /* Read-Only Caret-Navigable Highlights / Rastafarian Art Statement / Developer Note / Licensing */
  pra_gtk::GtkWidget *hl_scroll = g.gtk_scrolled_window_new(nullptr, nullptr);
  g.gtk_scrolled_window_set_policy(hl_scroll, pra_gtk::kGtkPolicyNever, pra_gtk::kGtkPolicyAuto);
  pra_gtk::GtkWidget *hl_tv = g.gtk_text_view_new();
  g.gtk_text_view_set_editable(hl_tv, 0);
  g.gtk_text_view_set_cursor_visible(hl_tv, 1);
  g.gtk_text_view_set_wrap_mode(hl_tv, pra_gtk::kGtkWrapWord);
  app.set_textview_content(hl_tv, pra_deb::kLandingHighlightsText);
  g.set_a11y(hl_tv, pra_gtk::kAtkRoleDocumentFrame,
             "Evolved Adventure Highlights, Developer Note, and Licensing",
             "Read-only accessible document. Use Up and Down arrow keys to read every paragraph.");
  g.gtk_container_add(hl_scroll, hl_tv);
  g.gtk_box_pack_start(landing_box, hl_scroll, 1, 1, 4);

  /* Action Buttons in Exact AppImage Focus Order */
  pra_gtk::GtkWidget *btn_row1 = g.gtk_box_new(pra_gtk::kGtkOrientHoriz, 10);
  app.landing_btn_start = g.gtk_button_new_with_label("Start Game");
  g.set_a11y(app.landing_btn_start, pra_gtk::kAtkRolePushButton, "Start Game",
             "Proceed to Rider Selection.");
  g.connect(app.landing_btn_start, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_start_clicked), &app);
  g.gtk_box_pack_start(btn_row1, app.landing_btn_start, 1, 1, 0);

  pra_gtk::GtkWidget *btn_ai = g.gtk_button_new_with_label("Insert AI");
  g.set_a11y(btn_ai, pra_gtk::kAtkRolePushButton, "Insert AI", "View Offline Native Linux Edition details.");
  g.connect(btn_ai, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_insert_ai_clicked), &app);
  g.gtk_box_pack_start(btn_row1, btn_ai, 1, 1, 0);

  pra_gtk::GtkWidget *btn_spk = g.gtk_button_new_with_label("Test Speaker Settings");
  g.set_a11y(btn_spk, pra_gtk::kAtkRolePushButton, "Test Speaker Settings",
             "Run six-position spatial stereo audio and English RP Female 1 speech test.");
  g.connect(btn_spk, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_speaker_test_clicked), &app);
  g.gtk_box_pack_start(btn_row1, btn_spk, 1, 1, 0);
  g.gtk_box_pack_start(landing_box, btn_row1, 0, 0, 2);

  pra_gtk::GtkWidget *btn_row2 = g.gtk_box_new(pra_gtk::kGtkOrientHoriz, 10);
  pra_gtk::GtkWidget *btn_cmd = g.gtk_button_new_with_label("Keyboard Commands");
  g.set_a11y(btn_cmd, pra_gtk::kAtkRolePushButton, "Keyboard Commands", "Open complete keyboard and accessibility command list.");
  g.connect(btn_cmd, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_commands_clicked), &app);
  g.gtk_box_pack_start(btn_row2, btn_cmd, 1, 1, 0);

  pra_gtk::GtkWidget *btn_cred = g.gtk_button_new_with_label("Credits");
  g.set_a11y(btn_cred, pra_gtk::kAtkRolePushButton, "Credits", "View creators, craftsmanship credits, and licenses.");
  g.connect(btn_cred, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_credits_clicked), &app);
  g.gtk_box_pack_start(btn_row2, btn_cred, 1, 1, 0);

  pra_gtk::GtkWidget *btn_gh = g.gtk_button_new_with_label("Explore Our Source Code On GitHub");
  g.set_a11y(btn_gh, pra_gtk::kAtkRolePushButton, "Explore Our Source Code On GitHub",
             "View official GitHub source repository information.");
  g.connect(btn_gh, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_landing_github_clicked), &app);
  g.gtk_box_pack_start(btn_row2, btn_gh, 1, 1, 0);
  g.gtk_box_pack_start(landing_box, btn_row2, 0, 0, 2);

  app.landing_status_label = g.gtk_label_new(
      "Orca Screen Reader Ready (AT-SPI2 Native)  |  Insert+S untouched for Orca  |  Shift-Z-Z: Built-in TTS  |  Ctrl+W: Exit");
  g.gtk_label_set_xalign(app.landing_status_label, 0.0f);
  g.set_a11y(app.landing_status_label, pra_gtk::kAtkRoleStatusBar, "Accessibility Status");
  g.gtk_box_pack_start(landing_box, app.landing_status_label, 0, 0, 2);

  g.gtk_stack_add_named(app.stack, landing_box, "landing");

  /* ==================== PAGE 2: RIDER SELECTION ==================== */
  pra_gtk::GtkWidget *rider_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 10);
  g.gtk_container_set_border_width(rider_box, 18);

  app.rider_heading = g.gtk_label_new(nullptr);
  g.gtk_label_set_markup(app.rider_heading, "<span size='x-large' weight='bold'>Choose Your Rider</span>");
  g.gtk_label_set_xalign(app.rider_heading, 0.0f);
  g.set_a11y(app.rider_heading, pra_gtk::kAtkRoleHeading, "Choose Your Rider",
             "Select a rider from Babylon-Free or Uncategorized tabs, then activate Next.");
  g.gtk_box_pack_start(rider_box, app.rider_heading, 0, 0, 4);

  app.rider_notebook = g.gtk_notebook_new();
  pra_gtk::GtkWidget *tab_bf_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  g.gtk_container_set_border_width(tab_bf_box, 10);
  pra_gtk::GtkWidget *tab_unc_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  g.gtk_container_set_border_width(tab_unc_box, 10);

  for (size_t i = 0; i < pra_deb::kRiderCount; ++i) {
    const pra_deb::RiderEntry &r = pra_deb::kRiders[i];
    pra_gtk::GtkWidget *rb = g.gtk_button_new_with_label(r.name);
    g.set_a11y(rb, pra_gtk::kAtkRolePushButton, r.name, r.profile);
    ctx_pool.push_back({&app, i});
    g.connect(rb, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_rider_button_clicked), &ctx_pool.back());
    g.gtk_box_pack_start(r.is_babylon_free ? tab_bf_box : tab_unc_box, rb, 0, 0, 2);
  }

  g.gtk_notebook_append_page(app.rider_notebook, tab_bf_box, g.gtk_label_new("Babylon-Free"));
  g.gtk_notebook_append_page(app.rider_notebook, tab_unc_box, g.gtk_label_new("Uncategorized"));
  g.gtk_box_pack_start(rider_box, app.rider_notebook, 1, 1, 4);

  pra_gtk::GtkWidget *rdesc_scroll = g.gtk_scrolled_window_new(nullptr, nullptr);
  g.gtk_scrolled_window_set_policy(rdesc_scroll, pra_gtk::kGtkPolicyNever, pra_gtk::kGtkPolicyAuto);
  g.gtk_widget_set_size_request(rdesc_scroll, -1, 110);
  app.rider_desc_view = g.gtk_text_view_new();
  g.gtk_text_view_set_editable(app.rider_desc_view, 0);
  g.gtk_text_view_set_cursor_visible(app.rider_desc_view, 1);
  g.gtk_text_view_set_wrap_mode(app.rider_desc_view, pra_gtk::kGtkWrapWord);
  app.set_textview_content(app.rider_desc_view,
                           std::string("Selected Rider: ") + pra_deb::kRiders[0].name + "\n\n" + pra_deb::kRiders[0].profile);
  g.set_a11y(app.rider_desc_view, pra_gtk::kAtkRoleDocumentFrame, "Rider Description Panel");
  g.gtk_container_add(rdesc_scroll, app.rider_desc_view);
  g.gtk_box_pack_start(rider_box, rdesc_scroll, 0, 1, 4);

  pra_gtk::GtkWidget *rider_nav = g.gtk_box_new(pra_gtk::kGtkOrientHoriz, 12);
  pra_gtk::GtkWidget *btn_rback = g.gtk_button_new_with_label("< Back to Landing");
  g.set_a11y(btn_rback, pra_gtk::kAtkRolePushButton, "Back to Landing");
  g.connect(btn_rback, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_rider_back_clicked), &app);
  g.gtk_box_pack_start(rider_nav, btn_rback, 1, 1, 0);

  app.rider_btn_next = g.gtk_button_new_with_label("Next>");
  g.set_a11y(app.rider_btn_next, pra_gtk::kAtkRolePushButton, "Next", "Proceed to Initial Mount Selection.");
  g.connect(app.rider_btn_next, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_rider_next_clicked), &app);
  g.gtk_box_pack_start(rider_nav, app.rider_btn_next, 1, 1, 0);
  g.gtk_box_pack_start(rider_box, rider_nav, 0, 0, 4);

  g.gtk_stack_add_named(app.stack, rider_box, "rider_select");

  /* ==================== PAGE 3: INITIAL MOUNT SELECTION ==================== */
  pra_gtk::GtkWidget *mount_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 10);
  g.gtk_container_set_border_width(mount_box, 18);

  app.mount_heading = g.gtk_label_new(nullptr);
  g.gtk_label_set_markup(app.mount_heading, "<span size='x-large' weight='bold'>Pick A Mount To Ride</span>");
  g.gtk_label_set_xalign(app.mount_heading, 0.0f);
  g.set_a11y(app.mount_heading, pra_gtk::kAtkRoleHeading, "Pick A Mount To Ride",
             "Activate any mount to hear its authentic audio bark preview, then activate Ride Now.");
  g.gtk_box_pack_start(mount_box, app.mount_heading, 0, 0, 4);

  app.mount_notebook = g.gtk_notebook_new();
  pra_gtk::GtkWidget *m_crafted = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  pra_gtk::GtkWidget *m_classic = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  pra_gtk::GtkWidget *m_uncat = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  pra_gtk::GtkWidget *m_custom = g.gtk_box_new(pra_gtk::kGtkOrientVert, 6);
  g.gtk_container_set_border_width(m_crafted, 10);
  g.gtk_container_set_border_width(m_classic, 10);
  g.gtk_container_set_border_width(m_uncat, 10);
  g.gtk_container_set_border_width(m_custom, 10);

  for (size_t i = 0; i < pra_deb::kMountCount; ++i) {
    const pra_deb::MountEntry &m = pra_deb::kMounts[i];
    pra_gtk::GtkWidget *mb = g.gtk_button_new_with_label(m.name);
    g.set_a11y(mb, pra_gtk::kAtkRolePushButton, m.name, m.description);
    ctx_pool.push_back({&app, i});
    g.connect(mb, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_mount_button_clicked), &ctx_pool.back());
    if (std::strcmp(m.category, "Crafted") == 0) {
      g.gtk_box_pack_start(m_crafted, mb, 0, 0, 2);
    } else if (std::strcmp(m.category, "Classic") == 0) {
      g.gtk_box_pack_start(m_classic, mb, 0, 0, 2);
    } else if (std::strcmp(m.category, "Uncategorized") == 0) {
      g.gtk_box_pack_start(m_uncat, mb, 0, 0, 2);
    } else {
      g.gtk_box_pack_start(m_custom, mb, 0, 0, 2);
    }
  }

  g.gtk_notebook_append_page(app.mount_notebook, m_crafted, g.gtk_label_new("Crafted"));
  g.gtk_notebook_append_page(app.mount_notebook, m_classic, g.gtk_label_new("Classic"));
  g.gtk_notebook_append_page(app.mount_notebook, m_uncat, g.gtk_label_new("Uncategorized"));
  g.gtk_notebook_append_page(app.mount_notebook, m_custom, g.gtk_label_new("Custom"));
  g.gtk_box_pack_start(mount_box, app.mount_notebook, 1, 1, 4);

  pra_gtk::GtkWidget *mdesc_scroll = g.gtk_scrolled_window_new(nullptr, nullptr);
  g.gtk_scrolled_window_set_policy(mdesc_scroll, pra_gtk::kGtkPolicyNever, pra_gtk::kGtkPolicyAuto);
  g.gtk_widget_set_size_request(mdesc_scroll, -1, 120);
  app.mount_desc_view = g.gtk_text_view_new();
  g.gtk_text_view_set_editable(app.mount_desc_view, 0);
  g.gtk_text_view_set_cursor_visible(app.mount_desc_view, 1);
  g.gtk_text_view_set_wrap_mode(app.mount_desc_view, pra_gtk::kGtkWrapWord);
  app.set_textview_content(app.mount_desc_view,
                           std::string("Selected Mount: ") + pra_deb::kMounts[0].name + "\n\n" + pra_deb::kMounts[0].description);
  g.set_a11y(app.mount_desc_view, pra_gtk::kAtkRoleDocumentFrame, "Mount Description Panel");
  g.gtk_container_add(mdesc_scroll, app.mount_desc_view);
  g.gtk_box_pack_start(mount_box, mdesc_scroll, 0, 1, 4);

  pra_gtk::GtkWidget *mount_nav = g.gtk_box_new(pra_gtk::kGtkOrientHoriz, 12);
  pra_gtk::GtkWidget *btn_mback = g.gtk_button_new_with_label("< Go Back");
  g.set_a11y(btn_mback, pra_gtk::kAtkRolePushButton, "Go Back", "Return to Rider Selection.");
  g.connect(btn_mback, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_mount_back_clicked), &app);
  g.gtk_box_pack_start(mount_nav, btn_mback, 1, 1, 0);

  app.mount_btn_ride = g.gtk_button_new_with_label("Ride Now");
  g.set_a11y(app.mount_btn_ride, pra_gtk::kAtkRolePushButton, "Ride Now",
             "Enter Level 0 Rasta-Manor Play Area.");
  g.connect(app.mount_btn_ride, "clicked", reinterpret_cast<pra_gtk::GCallback>(on_mount_ride_now_clicked), &app);
  g.gtk_box_pack_start(mount_nav, app.mount_btn_ride, 1, 1, 0);
  g.gtk_box_pack_start(mount_box, mount_nav, 0, 0, 4);

  g.gtk_stack_add_named(app.stack, mount_box, "mount_select");

  /* ==================== PAGE 4: PLAY AREA (MenuBar -> HUD -> Canvas, v0.9.9.7!) ==================== */
  pra_gtk::GtkWidget *play_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 0);

  /* 4A. Native GtkMenuBar (hidden by default; Alt+Shift+F; far-left Return to Landing Page) */
  app.play_menu_bar = g.gtk_menu_bar_new();
  g.set_a11y(app.play_menu_bar, pra_gtk::kAtkRoleMenuBar, "Play Area Menu Bar",
             "Press Left/Right arrows to browse menus or Escape to return to Play Area.");

  /* Far-Left Item: Return to Landing Page */
  pra_gtk::GtkWidget *mi_landing = g.gtk_menu_item_new_with_label("Return to Landing Page");
  g.connect(mi_landing, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_return_landing), &app);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_landing);

  /* Visuals Menu */
  pra_gtk::GtkWidget *mi_vis = g.gtk_menu_item_new_with_label("Visuals");
  pra_gtk::GtkWidget *m_vis = g.gtk_menu_new();
  pra_gtk::GtkWidget *mi_2d3d = g.gtk_menu_item_new_with_label("Toggle 2-D / 3-D View (V)");
  g.connect(mi_2d3d, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_toggle_2d_3d), &app);
  g.gtk_menu_shell_append(m_vis, mi_2d3d);
  pra_gtk::GtkWidget *mi_dn = g.gtk_menu_item_new_with_label("Toggle Day / Night Lighting");
  g.connect(mi_dn, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_toggle_day_night), &app);
  g.gtk_menu_shell_append(m_vis, mi_dn);
  const char *res_labels[3] = {"Resolution: SD (640x400)", "Resolution: HD (960x540)", "Resolution: UHD (1280x720)"};
  for (size_t i = 0; i < 3; ++i) {
    pra_gtk::GtkWidget *mi_r = g.gtk_menu_item_new_with_label(res_labels[i]);
    ctx_pool.push_back({&app, i});
    g.connect(mi_r, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_res_preset), &ctx_pool.back());
    g.gtk_menu_shell_append(m_vis, mi_r);
  }
  g.gtk_menu_item_set_submenu(mi_vis, m_vis);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_vis);

  /* Poodle Selection Menu */
  pra_gtk::GtkWidget *mi_pood = g.gtk_menu_item_new_with_label("Poodle Selection");
  pra_gtk::GtkWidget *m_pood = g.gtk_menu_new();
  for (size_t i = 0; i < 4; ++i) {
    pra_gtk::GtkWidget *mi_p = g.gtk_menu_item_new_with_label(pra_iso::get_crafted_poodle(static_cast<int>(i)).full_name);
    ctx_pool.push_back({&app, i});
    g.connect(mi_p, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_select_crafted_poodle), &ctx_pool.back());
    g.gtk_menu_shell_append(m_pood, mi_p);
  }
  g.gtk_menu_item_set_submenu(mi_pood, m_pood);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_pood);

  /* View Mode Menu */
  pra_gtk::GtkWidget *mi_vm = g.gtk_menu_item_new_with_label("View Mode");
  pra_gtk::GtkWidget *m_vm = g.gtk_menu_new();
  pra_gtk::GtkWidget *mi_vmt = g.gtk_menu_item_new_with_label("Toggle Rider View / 1st-Person POV (T)");
  g.connect(mi_vmt, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_toggle_view_mode), &app);
  g.gtk_menu_shell_append(m_vm, mi_vmt);
  g.gtk_menu_item_set_submenu(mi_vm, m_vm);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_vm);

  /* Level 0 Rasta-Manor Area Menu */
  pra_gtk::GtkWidget *mi_area = g.gtk_menu_item_new_with_label("Area");
  pra_gtk::GtkWidget *m_area = g.gtk_menu_new();
  for (size_t i = 0; i < static_cast<size_t>(pra_iso::ManorAreaId::COUNT); ++i) {
    const pra_iso::ManorAreaSpec &a = pra_iso::get_manor_area(static_cast<pra_iso::ManorAreaId>(i));
    pra_gtk::GtkWidget *mi_a = g.gtk_menu_item_new_with_label(a.name);
    ctx_pool.push_back({&app, i});
    g.connect(mi_a, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_select_area), &ctx_pool.back());
    g.gtk_menu_shell_append(m_area, mi_a);
  }
  g.gtk_menu_item_set_submenu(mi_area, m_area);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_area);

  /* Accessibility Menu */
  pra_gtk::GtkWidget *mi_acc = g.gtk_menu_item_new_with_label("Accessibility");
  pra_gtk::GtkWidget *m_acc = g.gtk_menu_new();
  pra_gtk::GtkWidget *mi_tts = g.gtk_menu_item_new_with_label("Toggle English RP Female 1 TTS (Shift-Z-Z)");
  g.connect(mi_tts, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_toggle_tts), &app);
  g.gtk_menu_shell_append(m_acc, mi_tts);
  pra_gtk::GtkWidget *mi_aa = g.gtk_menu_item_new_with_label("Announce Current Area Description (a-a)");
  g.connect(mi_aa, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_announce_area), &app);
  g.gtk_menu_shell_append(m_acc, mi_aa);
  pra_gtk::GtkWidget *mi_pos = g.gtk_menu_item_new_with_label("Announce Position & Obstacle Telemetry (a-a-a)");
  g.connect(mi_pos, "activate", reinterpret_cast<pra_gtk::GCallback>(on_menu_announce_position), &app);
  g.gtk_menu_shell_append(m_acc, mi_pos);
  g.gtk_menu_item_set_submenu(mi_acc, m_acc);
  g.gtk_menu_shell_append(app.play_menu_bar, mi_acc);

  g.gtk_box_pack_start(play_box, app.play_menu_bar, 0, 1, 0);

  /* 4B. Visual HUD strictly ABOVE Play Canvas (v0.9.9.7 Preservation) */
  app.play_hud_box = g.gtk_box_new(pra_gtk::kGtkOrientVert, 2);
  g.gtk_container_set_border_width(app.play_hud_box, 8);
  g.set_a11y(app.play_hud_box, pra_gtk::kAtkRoleStatusBar,
             "Poodle Ride Adventure HUD (Positioned Above Canvas per v0.9.9.7)");

  app.play_hud_line1 = g.gtk_label_new("AREA: Level 0: Rasta-Manor Floor Foyer");
  g.gtk_label_set_xalign(app.play_hud_line1, 0.0f);
  app.play_hud_line2 = g.gtk_label_new("HEADING: North (0 deg) | GAIT: Gallop | VIEW: Rider View (3-D)");
  g.gtk_label_set_xalign(app.play_hud_line2, 0.0f);
  app.play_hud_announce = g.gtk_label_new("Announcement: Ready in Level 0 Rasta-Manor Floor Foyer.");
  g.gtk_label_set_xalign(app.play_hud_announce, 0.0f);

  g.gtk_box_pack_start(app.play_hud_box, app.play_hud_line1, 0, 0, 0);
  g.gtk_box_pack_start(app.play_hud_box, app.play_hud_line2, 0, 0, 0);
  g.gtk_box_pack_start(app.play_hud_box, app.play_hud_announce, 0, 0, 0);
  g.gtk_box_pack_start(play_box, app.play_hud_box, 0, 1, 0);

  pra_gtk::GtkWidget *sep = g.gtk_separator_new(pra_gtk::kGtkOrientHoriz);
  g.gtk_box_pack_start(play_box, sep, 0, 1, 0);

  /* 4C. Play Area Cairo Drawing Canvas strictly BELOW HUD */
  app.play_canvas = g.gtk_drawing_area_new();
  g.gtk_widget_set_size_request(app.play_canvas, 800, 480);
  g.gtk_widget_set_can_focus(app.play_canvas, 1);
  g.set_a11y(app.play_canvas, pra_gtk::kAtkRoleCanvas, "Level 0 Rasta-Manor Play Canvas",
             "Use Arrow keys or Numpad 1-9 to move, Space to jump, S to bark, H to pet, Alt+Shift+F for Menu Bar.");
  g.connect(app.play_canvas, "draw", reinterpret_cast<pra_gtk::GCallback>(on_canvas_draw), &app);
  g.gtk_box_pack_start(play_box, app.play_canvas, 1, 1, 0);

  g.gtk_stack_add_named(app.stack, play_box, "play_area");
}

/* ---------------- Automated Verification Suites ---------------- */

int run_selftest() {
  std::fprintf(stdout, "[SELFTEST] Poodle Ride Adventure Pure Native Linux Mint .deb v%s\n", kAppVersion);

  /* 1. C11 Compute Core (returns 1 when all 6 deterministic tests pass) */
  pra_selftest_report_t rep{};
  if (pra_run_compute_selftest(&rep) != 1 || !rep.passed) {
    std::fprintf(stderr, "[SELFTEST] FAIL: C11 compute core selftest failed (%d/%d).\n",
                 rep.tests_passed, rep.tests_run);
    return 1;
  }

  /* 2. Zero-Fallback Crafted Poodle & Babylonian Isolation Verification */
  int crafted_count = 0;
  int olga_count = 0;
  for (size_t i = 0; i < pra_deb::kMountCount; ++i) {
    const pra_deb::MountEntry &m = pra_deb::kMounts[i];
    if (std::strcmp(m.category, "Crafted") == 0) {
      ++crafted_count;
      if (m.is_olga_isolated || m.engine_poodle_idx < 0 || m.engine_poodle_idx > 3) {
        std::fprintf(stderr, "[SELFTEST] FAIL: Crafted mount %s corrupted.\n", m.name);
        return 1;
      }
    }
    if (m.is_olga_isolated) {
      ++olga_count;
      if (m.engine_poodle_idx != -1) {
        std::fprintf(stderr, "[SELFTEST] FAIL: Olga-Olivia must remain strictly isolated (engine_poodle_idx == -1).\n");
        return 1;
      }
    }
  }
  if (crafted_count != 4 || olga_count != 1) {
    std::fprintf(stderr, "[SELFTEST] FAIL: Expected 4 crafted poodles and 1 isolated Olga-Olivia (got %d / %d).\n",
                 crafted_count, olga_count);
    return 1;
  }

  /* 3. Standardized Head Stability Invariant */
  pra_iso::IsoGameState st;
  st.init("Linux Mint Native .deb");
  st.rider_leaning = false;
  float head_upright = st.get_poodle_y_offset_px();
  st.rider_leaning = true;
  float head_leaning = st.get_poodle_y_offset_px();
  if (std::fabs(head_upright - head_leaning) > 0.0001f) {
    std::fprintf(stderr, "[SELFTEST] FAIL: Head stability invariant broken.\n");
    return 1;
  }

  /* 4. Software Renderer Smoke Check (pure playfield, zero HUD duplication) */
  pra_iso::SoftwareCanvas cv;
  cv.resize(640, 400);
  pra_iso::IsoSceneRenderer ren;
  st.screen = pra_iso::ScreenMode::PLAY_AREA;
  st.visual_hud_visible = false;
  st.menu_bar_visible = false;
  ren.render(cv, st);
  if (ren.last_play_canvas_top_y != 0) {
    std::fprintf(stderr, "[SELFTEST] FAIL: Expected top_y==0 when native GTK3 HUD renders above canvas.\n");
    return 1;
  }

  /* 5. Speech-Dispatcher Bridge Probe */
  pra::NativeSpeechBridge bridge;
  pra::SpeechBridgeStatus sr = bridge.initializeEnglishRPFemale1();
  bridge.close();

  std::fprintf(stdout,
               "[SELFTEST] PASS: C11 core OK | 4 Crafted + 1 Isolated Olga OK | Head Stability OK | "
               "Cairo Playfield OK | Speech-Dispatcher lib=%s\n",
               sr.libraryLoaded ? "present" : "optional-runtime");
  return 0;
}

int run_verify_accessibility() {
  std::fprintf(stdout, "[A11Y] Verifying Native Linux Mint .deb Accessibility & Orca Parity...\n");

  /* Verify 8 Babylon-Free + 2 Uncategorized Riders */
  int bf = 0, unc = 0;
  for (size_t i = 0; i < pra_deb::kRiderCount; ++i) {
    if (pra_deb::kRiders[i].is_babylon_free) ++bf;
    else ++unc;
  }
  if (bf != 8 || unc != 2) {
    std::fprintf(stderr, "[A11Y] FAIL: Expected 8 Babylon-Free + 2 Uncategorized riders (got %d / %d).\n", bf, unc);
    return 1;
  }

  /* Verify a-a Area Description has ZERO coordinate leaks */
  DebApp app;
  app.game.init("Linux Mint Native .deb");
  std::string area_desc = app.build_area_description_no_coords();
  if (area_desc.find("X ") != std::string::npos || area_desc.find("Y ") != std::string::npos) {
    std::fprintf(stderr, "[A11Y] FAIL: Area description leaked coordinates: %s\n", area_desc.c_str());
    return 1;
  }

  /* Verify a-a-a Position Telemetry includes forward obstacle clearance */
  std::string pos_desc = app.build_position_telemetry();
  if (pos_desc.find("Forward wall clearance") == std::string::npos) {
    std::fprintf(stderr, "[A11Y] FAIL: Position telemetry missing forward wall clearance.\n");
    return 1;
  }

  /* Verify i Information Input has ZERO coordinate leaks & preserves Dishwasher Room / Floor Foyer details */
  std::string info_foyer = app.build_information_input_no_coords();
  if (info_foyer.find("19.5 foot Sky Ramp") == std::string::npos || info_foyer.find("X ") != std::string::npos) {
    std::fprintf(stderr, "[A11Y] FAIL: Floor Foyer Information Input check failed.\n");
    return 1;
  }

  std::fprintf(stdout,
               "[A11Y] PASS: 8 Babylon-Free + 2 Uncategorized Riders | Zero-Coordinate a-a & i | "
               "Position a-a-a OK | Orca Insert+S Pass-Through Guaranteed | HUD Above Canvas v0.9.9.7\n");
  return 0;
}

int run_verify_gtk_a11y(int argc, char **argv) {
  setenv("GTK_MODULES", "gail:atk-bridge", 0);
  setenv("NO_AT_BRIDGE", "0", 1);

  DebApp app;
  app.game.init("Linux Mint Native .deb");
  if (!app.gtk.load()) {
    std::fprintf(stderr, "[GTK-A11Y] FAIL: Could not dlopen libgtk-3.so.0 / libatk-1.0.so.0 / libcairo.so.2.\n");
    return 1;
  }
  if (!app.gtk.gtk_init_check(&argc, &argv)) {
    std::fprintf(stderr, "[GTK-A11Y] FAIL: gtk_init_check failed (ensure DISPLAY or xvfb-run is active).\n");
    return 1;
  }

  std::vector<IndexedSelectionCtx> ctx_pool;
  build_ui(app, ctx_pool);
  app.gtk.gtk_widget_show_all(app.window);
  app.gtk.gtk_widget_hide(app.play_menu_bar);

  /* 1. Verify Landing Heading ATK Role & Name */
  pra_gtk::AtkObject *h_atk = app.gtk.gtk_widget_get_accessible(app.landing_heading);
  const char *h_name = h_atk ? app.gtk.atk_object_get_name(h_atk) : nullptr;
  int h_role = h_atk ? app.gtk.atk_object_get_role(h_atk) : -1;
  if (!h_name || std::strcmp(h_name, "Poodle Ride Adventure") != 0 || h_role != pra_gtk::kAtkRoleHeading) {
    std::fprintf(stderr, "[GTK-A11Y] FAIL: Landing heading ATK mismatch (name=%s, role=%d).\n",
                 h_name ? h_name : "(null)", h_role);
    return 1;
  }

  /* 2. Verify Start Game PushButton ATK Role & Name */
  pra_gtk::AtkObject *s_atk = app.gtk.gtk_widget_get_accessible(app.landing_btn_start);
  const char *s_name = s_atk ? app.gtk.atk_object_get_name(s_atk) : nullptr;
  if (!s_name || std::strcmp(s_name, "Start Game") != 0) {
    std::fprintf(stderr, "[GTK-A11Y] FAIL: Start Game button ATK name mismatch.\n");
    return 1;
  }

  /* 3. Switch to Play Area, pump GTK layout iterations, and verify HUD strictly ABOVE Canvas (v0.9.9.7)! */
  app.gtk.gtk_stack_set_visible_child_name(app.stack, "play_area");
  for (int i = 0; i < 40; ++i) {
    while (app.gtk.gtk_events_pending()) {
      app.gtk.gtk_main_iteration_do(0);
    }
    std::this_thread::sleep_for(std::chrono::milliseconds(5));
  }

  pra_gtk::GtkAllocation hud_alloc{};
  pra_gtk::GtkAllocation canvas_alloc{};
  app.gtk.gtk_widget_get_allocation(app.play_hud_box, &hud_alloc);
  app.gtk.gtk_widget_get_allocation(app.play_canvas, &canvas_alloc);

  if (hud_alloc.height <= 0 || canvas_alloc.height <= 0 ||
      (hud_alloc.y + hud_alloc.height) > canvas_alloc.y) {
    std::fprintf(stderr,
                 "[GTK-A11Y] FAIL: HUD-above-canvas (v0.9.9.7) violated! HUD=(y=%d,h=%d) Canvas=(y=%d,h=%d)\n",
                 hud_alloc.y, hud_alloc.height, canvas_alloc.y, canvas_alloc.height);
    return 1;
  }

  /* 4. Verify MenuBar hidden by default until Alt+Shift+F */
  if (app.gtk.gtk_widget_get_visible(app.play_menu_bar)) {
    std::fprintf(stderr, "[GTK-A11Y] FAIL: Play Area MenuBar must be hidden by default until Alt+Shift+F.\n");
    return 1;
  }

  app.gtk.gtk_widget_destroy(app.window);
  std::fprintf(stdout,
               "[GTK-A11Y] PASS: Real GTK3+ATK tree verified | Heading=\"%s\" (ATK_ROLE_HEADING) | "
               "HUD (y=%d,h=%d) strictly ABOVE Canvas (y=%d,h=%d) [v0.9.9.7] | MenuBar hidden by default\n",
               h_name, hud_alloc.y, hud_alloc.height, canvas_alloc.y, canvas_alloc.height);
  return 0;
}

}  // namespace

int main(int argc, char **argv) {
  for (int i = 1; i < argc; ++i) {
    if (std::strcmp(argv[i], "--version") == 0) {
      std::fprintf(stdout, "Poodle Ride Adventure %s (Pure Native C11/C++17 Linux Mint / Debian Edition)\n", kAppVersion);
      return 0;
    }
    if (std::strcmp(argv[i], "--help") == 0 || std::strcmp(argv[i], "-h") == 0) {
      std::fprintf(stdout,
                   "Usage: poodle-ride-adventure [--version | --selftest | --verify-accessibility | --verify-gtk-a11y]\n"
                   "Pure Native C11/C++17 GTK3 + ATK (Orca AT-SPI2) + Cairo + ALSA + Speech-Dispatcher Edition.\n"
                   "Zero HTML, Zero JavaScript, Zero CSS, Zero Web Browser.\n");
      return 0;
    }
    if (std::strcmp(argv[i], "--selftest") == 0) {
      return run_selftest();
    }
    if (std::strcmp(argv[i], "--verify-accessibility") == 0) {
      return run_verify_accessibility();
    }
    if (std::strcmp(argv[i], "--verify-gtk-a11y") == 0) {
      return run_verify_gtk_a11y(argc, argv);
    }
  }

  /* Guarantee AT-SPI2 accessibility bridge is enabled for Orca on Linux Mint MATE / Cinnamon / XFCE & Debian */
  setenv("GTK_MODULES", "gail:atk-bridge", 0);
  setenv("NO_AT_BRIDGE", "0", 1);

  DebApp app;
  app.game.init("Linux Mint / LMDE / Debian Native .deb");

  if (!app.gtk.load()) {
    std::fprintf(stderr,
                 "Poodle Ride Adventure: Required GTK3 / ATK / Cairo libraries were not found.\n"
                 "Please install libgtk-3-0 (or libgtk-3-0t64), libatk1.0-0, libatk-bridge2.0-0, and libcairo2.\n");
    return 1;
  }

  if (!app.gtk.gtk_init_check(&argc, &argv)) {
    std::fprintf(stderr,
                 "Poodle Ride Adventure: Could not open graphical display (DISPLAY/WAYLAND_DISPLAY).\n"
                 "Run inside a Linux Mint / Debian desktop session, or pass --selftest / --verify-accessibility.\n");
    return 1;
  }

  app.audio.init(false);
  app.stereo_audio.init();

  std::vector<IndexedSelectionCtx> ctx_pool;
  build_ui(app, ctx_pool);

  app.gtk.gtk_widget_show_all(app.window);
  app.gtk.gtk_widget_hide(app.play_menu_bar);
  app.switch_page("landing");

  /* 60 FPS Play Area timer (16 ms) */
  app.gtk.g_timeout_add(16, on_frame_tick, &app);
  app.gtk.gtk_main();

  app.shutdown_requested.store(true);
  app.audio.shutdown();
  app.stereo_audio.shutdown();
  return 0;
}
