/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C++17 Fullscreen Linux Game Host
 * Version 0.9.9.9.2
 *
 * Targets Linux Mint (MATE / LMDE), Debian Live, Ubuntu (.deb & Live ISO),
 * portable .AppImage, Offline HTML Linux bundles, and EverDrive Linux packages
 * on both x86_64 and ARM64.
 *
 * Computer Science Architecture:
 * - True Native Full-Screen Game Window via POSIX dlopen() onto GTK3 +
 *   WebKitGTK (4.1 or 4.0) with zero compile-time header coupling so x86_64 and
 *   ARM64 cross-compilation remain clean and self-contained.
 * - Automatic full-screen kiosk fallback (Firefox / Chromium / Chrome) when
 *   WebKitGTK is absent on minimal systems.
 * - Hardware-accelerated WebGL + WebAudio + SpeechSynthesis + AT-SPI2 / Orca
 *   accessibility preservation (Alt+Shift+F menu, Shift-Z-Z TTS, F11 fullscreen).
 * - Strict canonical realpath() sandbox on an ephemeral 127.0.0.1 loopback
 *   HTTP/1.1 server exposing live C11 compute endpoints (/api/native/health, etc.).
 */
#include "pra_compute_core.h"

#include <arpa/inet.h>
#include <atomic>
#include <chrono>
#include <cmath>
#include <csignal>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <dlfcn.h>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <limits.h>
#include <mutex>
#include <netinet/in.h>
#include <sstream>
#include <string>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <thread>
#include <unistd.h>
#include <vector>

namespace {

constexpr unsigned int PRA_GDK_KEY_F11 = 0xFFC8U;

std::atomic<bool> g_running{true};
std::atomic<bool> g_fullscreen{true};
std::atomic<int> g_listen_fd{-1};

std::mutex g_ring_mutex;
pra_frame_ring_t g_frame_ring{};
pra_payload_report_t g_payload_report{};
pra_selftest_report_t g_selftest_report{};
std::string g_window_mode = "headless";
std::chrono::steady_clock::time_point g_start_time = std::chrono::steady_clock::now();

void stop_http_listener() {
  g_running.store(false);
  int fd = g_listen_fd.exchange(-1);
  if (fd >= 0) {
    shutdown(fd, SHUT_RDWR);
    close(fd);
  }
}

void handle_signal(int) {
  stop_http_listener();
}

const char *host_arch_name() {
#if defined(__aarch64__) || defined(_M_ARM64)
  return "arm64";
#elif defined(__x86_64__) || defined(_M_X64)
  return "x86_64";
#else
  return "linux";
#endif
}

bool dir_exists(const std::string &path) {
  struct stat st {};
  return stat(path.c_str(), &st) == 0 && S_ISDIR(st.st_mode);
}

bool file_exists(const std::string &path) {
  struct stat st {};
  return stat(path.c_str(), &st) == 0 && S_ISREG(st.st_mode);
}

std::string get_executable_dir() {
  char buf[PATH_MAX];
  ssize_t len = readlink("/proc/self/exe", buf, sizeof(buf) - 1);
  if (len <= 0) return ".";
  buf[len] = '\0';
  std::string full(buf);
  size_t slash = full.find_last_of('/');
  return (slash == std::string::npos) ? "." : full.substr(0, slash);
}

std::string resolve_payload_dir(const std::string &cli_override) {
  if (!cli_override.empty() && dir_exists(cli_override) &&
      file_exists(cli_override + "/index.html")) {
    return cli_override;
  }

  const char *appdir = std::getenv("APPDIR");
  if (appdir && *appdir) {
    const std::vector<std::string> appdir_candidates = {
        std::string(appdir) + "/usr/share/poodle-ride-adventure",
        std::string(appdir) + "/usr/share/poodle-ride-adventure/dist-offline",
    };
    for (const auto &c : appdir_candidates) {
      if (dir_exists(c) && file_exists(c + "/index.html")) return c;
    }
  }

  std::string exe_dir = get_executable_dir();
  const std::vector<std::string> candidates = {
      exe_dir + "/..",
      exe_dir + "/../web_offline",
      exe_dir + "/dist-offline",
      exe_dir + "/web_offline",
      exe_dir + "/../share/poodle-ride-adventure",
      exe_dir + "/../share/poodle-ride-adventure/dist-offline",
      "/opt/poodle-ride-adventure",
      "/usr/share/poodle-ride-adventure",
      "/usr/share/poodle-ride-adventure/dist-offline",
      "./dist-offline",
      "./web_offline",
      ".",
  };

  for (const auto &c : candidates) {
    if (dir_exists(c) && file_exists(c + "/index.html")) {
      return c;
    }
  }
  return "";
}

std::string find_app_icon(const std::string &canonical_root) {
  std::string exe_dir = get_executable_dir();
  const std::vector<std::string> candidates = {
      canonical_root + "/icon.png",
      canonical_root + "/Assets/icon.png",
      exe_dir + "/../share/icons/hicolor/256x256/apps/poodle-ride-adventure.png",
      "/usr/share/icons/hicolor/256x256/apps/poodle-ride-adventure.png",
      "/usr/share/pixmaps/poodle-ride-adventure.png",
  };
  for (const auto &c : candidates) {
    if (file_exists(c)) return c;
  }
  return "";
}

std::string json_escape(const std::string &in) {
  std::string out;
  out.reserve(in.size() + 8);
  for (char c : in) {
    if (c == '\\') out += "\\\\";
    else if (c == '"') out += "\\\"";
    else if (c == '\n') out += "\\n";
    else if (c == '\r') out += "\\r";
    else if (c == '\t') out += "\\t";
    else if (static_cast<unsigned char>(c) >= 0x20) out.push_back(c);
  }
  return out;
}

struct LinuxHardwareInfo {
  long cpu_cores = 1;
  std::string cpu_model = "Unknown Linux CPU";
  uint64_t mem_total_mb = 0;
  uint64_t mem_available_mb = 0;
};

LinuxHardwareInfo read_linux_hardware_info() {
  LinuxHardwareInfo info;
  long ncpu = sysconf(_SC_NPROCESSORS_ONLN);
  if (ncpu > 0) info.cpu_cores = ncpu;

  {
    std::ifstream cpu("/proc/cpuinfo");
    std::string line;
    while (std::getline(cpu, line)) {
      if (line.rfind("model name", 0) == 0 || line.rfind("Model", 0) == 0 ||
          line.rfind("Hardware", 0) == 0) {
        size_t colon = line.find(':');
        if (colon != std::string::npos) {
          std::string val = line.substr(colon + 1);
          size_t first = val.find_first_not_of(" \t");
          if (first != std::string::npos) {
            info.cpu_model = val.substr(first);
            break;
          }
        }
      }
    }
  }

  {
    std::ifstream mem("/proc/meminfo");
    std::string line;
    while (std::getline(mem, line)) {
      if (line.rfind("MemTotal:", 0) == 0) {
        std::istringstream iss(line.substr(9));
        uint64_t kb = 0;
        if (iss >> kb) info.mem_total_mb = kb / 1024ULL;
      } else if (line.rfind("MemAvailable:", 0) == 0) {
        std::istringstream iss(line.substr(13));
        uint64_t kb = 0;
        if (iss >> kb) info.mem_available_mb = kb / 1024ULL;
      }
    }
  }
  return info;
}

/* =========================================================================
 * POSIX dlopen() GTK3 + WebKitGTK Native Fullscreen Game Window Host
 * ========================================================================= */

template <typename Fn>
bool load_sym(void *handle, const char *name, Fn &out) {
  if (!handle) return false;
  void *sym = dlsym(handle, name);
  if (!sym) return false;
  std::memcpy(&out, &sym, sizeof(out));
  return true;
}

struct NativeGtkWebKitHost {
  void *lib_glib = nullptr;
  void *lib_gobject = nullptr;
  void *lib_gdk = nullptr;
  void *lib_gtk = nullptr;
  void *lib_webkit = nullptr;
  std::string webkit_soname;

  using GtkInitCheckFn = int (*)(int *, char ***);
  using GtkWindowNewFn = void *(*)(int);
  using GtkWindowSetTitleFn = void (*)(void *, const char *);
  using GtkWindowSetDefaultSizeFn = void (*)(void *, int, int);
  using GtkWindowFullscreenFn = void (*)(void *);
  using GtkWindowUnfullscreenFn = void (*)(void *);
  using GtkWindowSetIconFromFileFn = int (*)(void *, const char *, void **);
  using GtkContainerAddFn = void (*)(void *, void *);
  using GtkWidgetShowAllFn = void (*)(void *);
  using GtkWidgetDestroyFn = void (*)(void *);
  using GtkMainFn = void (*)(void);
  using GtkMainQuitFn = void (*)(void);
  using GdkEventGetKeyvalFn = int (*)(const void *, unsigned int *);
  using GSignalConnectDataFn = unsigned long (*)(void *, const char *, void (*)(void), void *, void (*)(void *, void *), int);
  using GIdleAddFn = unsigned int (*)(int (*)(void *), void *);

  using WebkitWebViewNewFn = void *(*)(void);
  using WebkitWebViewLoadUriFn = void (*)(void *, const char *);
  using WebkitWebViewGetSettingsFn = void *(*)(void *);
  using WebkitSettingsSetBoolFn = void (*)(void *, int);
  using WebkitSettingsSetIntFn = void (*)(void *, int);

  GtkInitCheckFn gtk_init_check = nullptr;
  GtkWindowNewFn gtk_window_new = nullptr;
  GtkWindowSetTitleFn gtk_window_set_title = nullptr;
  GtkWindowSetDefaultSizeFn gtk_window_set_default_size = nullptr;
  GtkWindowFullscreenFn gtk_window_fullscreen = nullptr;
  GtkWindowUnfullscreenFn gtk_window_unfullscreen = nullptr;
  GtkWindowSetIconFromFileFn gtk_window_set_icon_from_file = nullptr;
  GtkContainerAddFn gtk_container_add = nullptr;
  GtkWidgetShowAllFn gtk_widget_show_all = nullptr;
  GtkWidgetDestroyFn gtk_widget_destroy = nullptr;
  GtkMainFn gtk_main = nullptr;
  GtkMainQuitFn gtk_main_quit = nullptr;
  GdkEventGetKeyvalFn gdk_event_get_keyval = nullptr;
  GSignalConnectDataFn g_signal_connect_data = nullptr;
  GIdleAddFn g_idle_add = nullptr;

  WebkitWebViewNewFn webkit_web_view_new = nullptr;
  WebkitWebViewLoadUriFn webkit_web_view_load_uri = nullptr;
  WebkitWebViewGetSettingsFn webkit_web_view_get_settings = nullptr;
  WebkitSettingsSetBoolFn webkit_settings_set_enable_javascript = nullptr;
  WebkitSettingsSetBoolFn webkit_settings_set_enable_webaudio = nullptr;
  WebkitSettingsSetBoolFn webkit_settings_set_enable_webgl = nullptr;
  WebkitSettingsSetBoolFn webkit_settings_set_media_playback_requires_user_gesture = nullptr;
  WebkitSettingsSetBoolFn webkit_settings_set_enable_smooth_scrolling = nullptr;
  WebkitSettingsSetIntFn webkit_settings_set_hardware_acceleration_policy = nullptr;

  void *window = nullptr;
  std::atomic<bool> active{false};

  bool load() {
    lib_glib = dlopen("libglib-2.0.so.0", RTLD_LAZY | RTLD_GLOBAL);
    lib_gobject = dlopen("libgobject-2.0.so.0", RTLD_LAZY | RTLD_GLOBAL);
    lib_gdk = dlopen("libgdk-3.so.0", RTLD_LAZY | RTLD_GLOBAL);
    lib_gtk = dlopen("libgtk-3.so.0", RTLD_LAZY | RTLD_GLOBAL);

    lib_webkit = dlopen("libwebkit2gtk-4.1.so.0", RTLD_LAZY | RTLD_GLOBAL);
    if (lib_webkit) {
      webkit_soname = "libwebkit2gtk-4.1.so.0";
    } else {
      lib_webkit = dlopen("libwebkit2gtk-4.0.so.37", RTLD_LAZY | RTLD_GLOBAL);
      if (lib_webkit) webkit_soname = "libwebkit2gtk-4.0.so.37";
    }

    if (!lib_glib || !lib_gobject || !lib_gdk || !lib_gtk || !lib_webkit) {
      return false;
    }

    bool ok = true;
    ok &= load_sym(lib_gtk, "gtk_init_check", gtk_init_check);
    ok &= load_sym(lib_gtk, "gtk_window_new", gtk_window_new);
    ok &= load_sym(lib_gtk, "gtk_window_set_title", gtk_window_set_title);
    ok &= load_sym(lib_gtk, "gtk_window_set_default_size", gtk_window_set_default_size);
    ok &= load_sym(lib_gtk, "gtk_window_fullscreen", gtk_window_fullscreen);
    ok &= load_sym(lib_gtk, "gtk_window_unfullscreen", gtk_window_unfullscreen);
    ok &= load_sym(lib_gtk, "gtk_container_add", gtk_container_add);
    ok &= load_sym(lib_gtk, "gtk_widget_show_all", gtk_widget_show_all);
    ok &= load_sym(lib_gtk, "gtk_widget_destroy", gtk_widget_destroy);
    ok &= load_sym(lib_gtk, "gtk_main", gtk_main);
    ok &= load_sym(lib_gtk, "gtk_main_quit", gtk_main_quit);
    ok &= load_sym(lib_gdk, "gdk_event_get_keyval", gdk_event_get_keyval);
    ok &= load_sym(lib_gobject, "g_signal_connect_data", g_signal_connect_data);
    ok &= load_sym(lib_glib, "g_idle_add", g_idle_add);
    ok &= load_sym(lib_webkit, "webkit_web_view_new", webkit_web_view_new);
    ok &= load_sym(lib_webkit, "webkit_web_view_load_uri", webkit_web_view_load_uri);
    ok &= load_sym(lib_webkit, "webkit_web_view_get_settings", webkit_web_view_get_settings);

    // Optional enhancements
    load_sym(lib_gtk, "gtk_window_set_icon_from_file", gtk_window_set_icon_from_file);
    load_sym(lib_webkit, "webkit_settings_set_enable_javascript", webkit_settings_set_enable_javascript);
    load_sym(lib_webkit, "webkit_settings_set_enable_webaudio", webkit_settings_set_enable_webaudio);
    load_sym(lib_webkit, "webkit_settings_set_enable_webgl", webkit_settings_set_enable_webgl);
    load_sym(lib_webkit, "webkit_settings_set_media_playback_requires_user_gesture",
             webkit_settings_set_media_playback_requires_user_gesture);
    load_sym(lib_webkit, "webkit_settings_set_enable_smooth_scrolling",
             webkit_settings_set_enable_smooth_scrolling);
    load_sym(lib_webkit, "webkit_settings_set_hardware_acceleration_policy",
             webkit_settings_set_hardware_acceleration_policy);

    return ok;
  }

  void apply_fullscreen_state(bool fs) {
    if (!window) return;
    g_fullscreen.store(fs);
    if (fs) {
      gtk_window_fullscreen(window);
    } else {
      gtk_window_unfullscreen(window);
    }
  }
};

NativeGtkWebKitHost g_gtk_host;

extern "C" {

void pra_on_gtk_destroy(void *, void *) {
  g_gtk_host.active.store(false);
  g_gtk_host.window = nullptr;
  stop_http_listener();
  if (g_gtk_host.gtk_main_quit) {
    g_gtk_host.gtk_main_quit();
  }
}

int pra_on_gtk_key_press(void *, void *event, void *) {
  if (!g_gtk_host.gdk_event_get_keyval || !event) return 0;
  unsigned int keyval = 0;
  if (g_gtk_host.gdk_event_get_keyval(event, &keyval) && keyval == PRA_GDK_KEY_F11) {
    g_gtk_host.apply_fullscreen_state(!g_fullscreen.load());
    return 1;  // Handled by native host
  }
  return 0;
}

int pra_idle_apply_fullscreen(void *) {
  if (g_gtk_host.active.load() && g_gtk_host.window) {
    g_gtk_host.apply_fullscreen_state(g_fullscreen.load());
  }
  return 0;  // G_SOURCE_REMOVE
}

int pra_idle_shutdown_window(void *) {
  if (g_gtk_host.active.load() && g_gtk_host.window && g_gtk_host.gtk_widget_destroy) {
    g_gtk_host.gtk_widget_destroy(g_gtk_host.window);
  }
  return 0;  // G_SOURCE_REMOVE
}

}  // extern "C"

void dispatch_fullscreen_change(bool new_state) {
  g_fullscreen.store(new_state);
  if (g_gtk_host.active.load() && g_gtk_host.g_idle_add) {
    g_gtk_host.g_idle_add(&pra_idle_apply_fullscreen, nullptr);
  }
}

void dispatch_native_shutdown() {
  stop_http_listener();
  if (g_gtk_host.active.load() && g_gtk_host.g_idle_add) {
    g_gtk_host.g_idle_add(&pra_idle_shutdown_window, nullptr);
  }
}

/* =========================================================================
 * Loopback HTTP/1.1 Server + Native C11 Compute Endpoints
 * ========================================================================= */

std::string mime_type_for(const std::string &path) {
  auto ends_with = [&](const char *suffix) {
    size_t slen = std::strlen(suffix);
    return path.size() >= slen && path.compare(path.size() - slen, slen, suffix) == 0;
  };
  if (ends_with(".html") || ends_with(".htm")) return "text/html; charset=utf-8";
  if (ends_with(".js") || ends_with(".mjs")) return "application/javascript; charset=utf-8";
  if (ends_with(".css")) return "text/css; charset=utf-8";
  if (ends_with(".json")) return "application/json; charset=utf-8";
  if (ends_with(".wasm")) return "application/wasm";
  if (ends_with(".png")) return "image/png";
  if (ends_with(".jpg") || ends_with(".jpeg")) return "image/jpeg";
  if (ends_with(".svg")) return "image/svg+xml";
  if (ends_with(".ico")) return "image/x-icon";
  if (ends_with(".webp")) return "image/webp";
  if (ends_with(".woff2")) return "font/woff2";
  if (ends_with(".woff")) return "font/woff";
  if (ends_with(".ttf")) return "font/ttf";
  if (ends_with(".txt")) return "text/plain; charset=utf-8";
  return "application/octet-stream";
}

std::string url_decode(const std::string &in) {
  std::string out;
  out.reserve(in.size());
  for (size_t i = 0; i < in.size(); ++i) {
    if (in[i] == '%' && i + 2 < in.size()) {
      char hex[3] = {in[i + 1], in[i + 2], '\0'};
      char *end = nullptr;
      long val = std::strtol(hex, &end, 16);
      if (end && *end == '\0') {
        out.push_back(static_cast<char>(val));
        i += 2;
        continue;
      }
    }
    out.push_back(in[i]);
  }
  return out;
}

double query_param_double(const std::string &query, const std::string &key, double def_val) {
  std::string needle = key + "=";
  size_t pos = 0;
  while (pos < query.size()) {
    size_t amp = query.find('&', pos);
    std::string pair = (amp == std::string::npos) ? query.substr(pos) : query.substr(pos, amp - pos);
    if (pair.rfind(needle, 0) == 0) {
      std::string val = pair.substr(needle.size());
      char *end = nullptr;
      double parsed = std::strtod(val.c_str(), &end);
      if (end && end != val.c_str() && std::isfinite(parsed)) {
        return parsed;
      }
    }
    if (amp == std::string::npos) break;
    pos = amp + 1;
  }
  return def_val;
}

void send_all(int fd, const char *data, size_t len) {
  size_t sent = 0;
  while (sent < len) {
    ssize_t n = send(fd, data + sent, len - sent, MSG_NOSIGNAL);
    if (n <= 0) break;
    sent += static_cast<size_t>(n);
  }
}

void send_json(int fd, const std::string &status, const std::string &json_body, bool send_body) {
  std::ostringstream hdr;
  hdr << "HTTP/1.1 " << status << "\r\n"
      << "Content-Type: application/json; charset=utf-8\r\n"
      << "Content-Length: " << json_body.size() << "\r\n"
      << "X-Content-Type-Options: nosniff\r\n"
      << "Cache-Control: no-store\r\n"
      << "Connection: close\r\n\r\n";
  std::string h = hdr.str();
  send_all(fd, h.data(), h.size());
  if (send_body && !json_body.empty()) {
    send_all(fd, json_body.data(), json_body.size());
  }
}

bool handle_native_api(int client_fd, const std::string &method, const std::string &path,
                       const std::string &query) {
  if (path.rfind("/api/native/", 0) != 0) return false;
  bool send_body = (method != "HEAD");

  if (path == "/api/native/health" && (method == "GET" || method == "HEAD")) {
    LinuxHardwareInfo hw = read_linux_hardware_info();
    std::ostringstream json;
    json << std::fixed << std::setprecision(4)
         << "{"
         << "\"ok\":true,"
         << "\"version\":\"" << PRA_VERSION_STRING << "\","
         << "\"arch\":\"" << host_arch_name() << "\","
         << "\"windowMode\":\"" << json_escape(g_window_mode) << "\","
         << "\"fullscreen\":" << (g_fullscreen.load() ? "true" : "false") << ","
         << "\"cpuCores\":" << hw.cpu_cores << ","
         << "\"cpuModel\":\"" << json_escape(hw.cpu_model) << "\","
         << "\"memTotalMb\":" << hw.mem_total_mb << ","
         << "\"memAvailableMb\":" << hw.mem_available_mb << ","
         << "\"pacer60fpsUs\":" << pra_fixed_q16_pacer_tick_us(60) << ","
         << "\"skyRampWidthFt\":" << pra_q16_to_double(PRA_SKY_RAMP_WIDTH_FT_Q16) << ","
         << "\"payloadBytes\":" << g_payload_report.total_bytes << ","
         << "\"payloadFnv1a64\":\"0x" << std::hex << g_payload_report.combined_checksum << std::dec << "\","
         << "\"payloadCrc32\":\"0x" << std::hex << g_payload_report.combined_crc32 << std::dec << "\","
         << "\"selftestPassed\":" << (g_selftest_report.passed ? "true" : "false") << ","
         << "\"selftestCount\":" << g_selftest_report.tests_passed
         << "}";
    send_json(client_fd, "200 OK", json.str(), send_body);
    return true;
  }

  if (path == "/api/native/telemetry" && (method == "GET" || method == "HEAD")) {
    double sample_us = query_param_double(query, "frame_us", -1.0);
    pra_frame_stats_t stats{};
    {
      std::lock_guard<std::mutex> lock(g_ring_mutex);
      if (sample_us > 0.0 && sample_us < 1000000.0) {
        pra_frame_ring_push(&g_frame_ring, sample_us);
      }
      stats = pra_frame_ring_stats(&g_frame_ring);
    }
    LinuxHardwareInfo hw = read_linux_hardware_info();
    auto uptime_ms = std::chrono::duration_cast<std::chrono::milliseconds>(
                         std::chrono::steady_clock::now() - g_start_time)
                         .count();
    std::ostringstream json;
    json << std::fixed << std::setprecision(2)
         << "{"
         << "\"uptimeMs\":" << uptime_ms << ","
         << "\"sampleCount\":" << stats.sample_count << ","
         << "\"totalFrames\":" << stats.total_frames << ","
         << "\"avgUs\":" << stats.avg_us << ","
         << "\"minUs\":" << stats.min_us << ","
         << "\"maxUs\":" << stats.max_us << ","
         << "\"jitterUs\":" << stats.jitter_us << ","
         << "\"estimatedFps\":" << stats.estimated_fps << ","
         << "\"memAvailableMb\":" << hw.mem_available_mb
         << "}";
    send_json(client_fd, "200 OK", json.str(), send_body);
    return true;
  }

  if (path == "/api/native/kinematics" && (method == "GET" || method == "HEAD")) {
    pra_kinematics_state_t st{};
    st.x = query_param_double(query, "x", 0.0);
    st.y = query_param_double(query, "y", 0.0);
    st.heading_deg = query_param_double(query, "heading", 0.0);
    st.speed_ft_s = query_param_double(query, "speed", 0.0);
    st.elapsed_ms = query_param_double(query, "elapsed_ms", 0.0);
    double dt = query_param_double(query, "dt", 1.0 / 60.0);
    double angvel = query_param_double(query, "angvel", 0.0);
    int32_t gait_ms = static_cast<int32_t>(query_param_double(query, "gait_ms", PRA_GALLOP_STANDARD_A_MS));
    pra_step_kinematics_2d(&st, dt, angvel, gait_ms, nullptr);

    std::ostringstream json;
    json << std::fixed << std::setprecision(6)
         << "{"
         << "\"x\":" << st.x << ","
         << "\"y\":" << st.y << ","
         << "\"headingDeg\":" << st.heading_deg << ","
         << "\"distanceTraveledFt\":" << st.distance_traveled_ft << ","
         << "\"gallopBeatIndex\":" << st.gallop_beat_index
         << "}";
    send_json(client_fd, "200 OK", json.str(), send_body);
    return true;
  }

  if (path == "/api/native/raycast" && (method == "GET" || method == "HEAD")) {
    pra_aabb_2d_t box{};
    box.min_x = query_param_double(query, "minx", 0.0);
    box.min_y = query_param_double(query, "miny", 0.0);
    box.max_x = query_param_double(query, "maxx", 1.0);
    box.max_y = query_param_double(query, "maxy", 1.0);
    double ox = query_param_double(query, "ox", 0.0);
    double oy = query_param_double(query, "oy", 0.0);
    double dx = query_param_double(query, "dx", 1.0);
    double dy = query_param_double(query, "dy", 0.0);
    pra_ray_hit_2d_t hit = pra_raycast_aabb_2d(ox, oy, dx, dy, &box);

    std::ostringstream json;
    json << std::fixed << std::setprecision(6)
         << "{"
         << "\"hit\":" << (hit.hit ? "true" : "false") << ","
         << "\"tNear\":" << hit.t_near << ","
         << "\"tFar\":" << hit.t_far << ","
         << "\"hitX\":" << hit.hit_x << ","
         << "\"hitY\":" << hit.hit_y
         << "}";
    send_json(client_fd, "200 OK", json.str(), send_body);
    return true;
  }

  if (path == "/api/native/fullscreen" && method == "POST") {
    double state_arg = query_param_double(query, "state", -1.0);
    bool target_fs = (state_arg < 0.0) ? !g_fullscreen.load() : (state_arg > 0.5);
    dispatch_fullscreen_change(target_fs);
    std::ostringstream json;
    json << "{\"ok\":true,\"fullscreen\":" << (target_fs ? "true" : "false") << "}";
    send_json(client_fd, "200 OK", json.str(), true);
    return true;
  }

  if (path == "/api/native/shutdown" && method == "POST") {
    send_json(client_fd, "200 OK", "{\"ok\":true,\"shuttingDown\":true}", true);
    dispatch_native_shutdown();
    return true;
  }

  send_json(client_fd, "404 Not Found", "{\"ok\":false,\"error\":\"unknown native endpoint\"}", send_body);
  return true;
}

void serve_client(int client_fd, const std::string &canonical_root) {
  char req_buf[8192];
  ssize_t n = recv(client_fd, req_buf, sizeof(req_buf) - 1, 0);
  if (n <= 0) {
    close(client_fd);
    return;
  }
  req_buf[n] = '\0';

  std::istringstream iss(req_buf);
  std::string method, raw_target;
  iss >> method >> raw_target;

  size_t qpos = raw_target.find('?');
  std::string rel_path = url_decode(qpos == std::string::npos ? raw_target : raw_target.substr(0, qpos));
  std::string query = (qpos == std::string::npos) ? "" : raw_target.substr(qpos + 1);

  if (handle_native_api(client_fd, method, rel_path, query)) {
    close(client_fd);
    return;
  }

  if (method != "GET" && method != "HEAD") {
    const char *resp = "HTTP/1.1 405 Method Not Allowed\r\nConnection: close\r\nContent-Length: 0\r\n\r\n";
    send_all(client_fd, resp, std::strlen(resp));
    close(client_fd);
    return;
  }

  if (rel_path.empty() || rel_path == "/") {
    rel_path = "/index.html";
  }

  std::string candidate = canonical_root + rel_path;
  char resolved_buf[PATH_MAX];
  if (!realpath(candidate.c_str(), resolved_buf)) {
    const char *resp = "HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 9\r\n\r\nNot Found";
    send_all(client_fd, resp, std::strlen(resp));
    close(client_fd);
    return;
  }

  std::string resolved(resolved_buf);
  if (resolved.compare(0, canonical_root.size(), canonical_root) != 0) {
    const char *resp = "HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 9\r\n\r\nForbidden";
    send_all(client_fd, resp, std::strlen(resp));
    close(client_fd);
    return;
  }

  std::ifstream file(resolved, std::ios::binary | std::ios::ate);
  if (!file) {
    const char *resp = "HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 9\r\n\r\nNot Found";
    send_all(client_fd, resp, std::strlen(resp));
    close(client_fd);
    return;
  }

  std::streamsize size = file.tellg();
  file.seekg(0, std::ios::beg);
  std::vector<char> body(static_cast<size_t>(size));
  if (size > 0 && !file.read(body.data(), size)) {
    close(client_fd);
    return;
  }

  std::ostringstream hdr;
  hdr << "HTTP/1.1 200 OK\r\n"
      << "Content-Type: " << mime_type_for(resolved) << "\r\n"
      << "Content-Length: " << size << "\r\n"
      << "X-Content-Type-Options: nosniff\r\n"
      << "Cache-Control: no-cache\r\n"
      << "Connection: close\r\n\r\n";
  std::string hdr_str = hdr.str();
  send_all(client_fd, hdr_str.data(), hdr_str.size());
  if (method == "GET" && !body.empty()) {
    send_all(client_fd, body.data(), body.size());
  }
  close(client_fd);
}

bool command_in_path(const std::string &cmd) {
  const char *path_env = std::getenv("PATH");
  if (!path_env) return false;
  std::istringstream iss(path_env);
  std::string dir;
  while (std::getline(iss, dir, ':')) {
    std::string full = dir + "/" + cmd;
    if (access(full.c_str(), X_OK) == 0) return true;
  }
  return false;
}

void configure_accessibility_env() {
  setenv("ACCESSIBILITY_ENABLED", "1", 0);
  setenv("GTK_MODULES", "gail:atk-bridge", 0);
  setenv("QT_ACCESSIBILITY", "1", 0);
}

pid_t launch_browser_fallback(const std::string &url, bool fullscreen_mode) {
  configure_accessibility_env();

  const std::vector<std::string> browsers = {
      "chromium",
      "chromium-browser",
      "google-chrome",
      "brave-browser",
      "firefox",
      "firefox-esr",
      "xdg-open",
  };

  for (const auto &b : browsers) {
    if (!command_in_path(b)) continue;
    pid_t pid = fork();
    if (pid == 0) {
      if (b == "chromium" || b == "chromium-browser" || b == "google-chrome" || b == "brave-browser") {
        std::string app_flag = "--app=" + url;
        if (fullscreen_mode) {
          execlp(b.c_str(),
                 b.c_str(),
                 app_flag.c_str(),
                 "--kiosk",
                 "--start-fullscreen",
                 "--force-renderer-accessibility",
                 "--autoplay-policy=no-user-gesture-required",
                 "--lang=en-GB",
                 "--js-flags=--max-old-space-size=512",
                 nullptr);
        } else {
          execlp(b.c_str(),
                 b.c_str(),
                 app_flag.c_str(),
                 "--force-renderer-accessibility",
                 "--autoplay-policy=no-user-gesture-required",
                 "--lang=en-GB",
                 "--js-flags=--max-old-space-size=512",
                 "--window-size=1280,720",
                 nullptr);
        }
      } else if (b == "firefox" || b == "firefox-esr") {
        if (fullscreen_mode) {
          execlp(b.c_str(), b.c_str(), "--kiosk", url.c_str(), nullptr);
        } else {
          execlp(b.c_str(), b.c_str(), "--new-window", url.c_str(), nullptr);
        }
      } else {
        execlp(b.c_str(), b.c_str(), url.c_str(), nullptr);
      }
      _exit(127);
    }
    if (pid > 0) return pid;
  }
  return -1;
}

void run_http_accept_loop(const std::string &canonical_root) {
  while (g_running.load()) {
    int lfd = g_listen_fd.load();
    if (lfd < 0) break;
    sockaddr_in client_addr{};
    socklen_t clen = sizeof(client_addr);
    int client_fd = accept(lfd, reinterpret_cast<sockaddr *>(&client_addr), &clen);
    if (client_fd < 0) {
      if (!g_running.load()) break;
      continue;
    }
    std::thread(serve_client, client_fd, canonical_root).detach();
  }
}

bool try_run_native_gtk_webkit(const std::string &url, const std::string &canonical_root) {
  const char *display = std::getenv("DISPLAY");
  const char *wayland = std::getenv("WAYLAND_DISPLAY");
  if ((!display || !*display) && (!wayland || !*wayland)) {
    return false;
  }

  configure_accessibility_env();
  if (!g_gtk_host.load()) {
    return false;
  }

  int fake_argc = 0;
  char *fake_argv_arr[1] = {nullptr};
  char **fake_argv = fake_argv_arr;
  if (!g_gtk_host.gtk_init_check(&fake_argc, &fake_argv)) {
    return false;
  }

  void *window = g_gtk_host.gtk_window_new(0);  // GTK_WINDOW_TOPLEVEL
  if (!window) return false;

  void *webview = g_gtk_host.webkit_web_view_new();
  if (!webview) {
    g_gtk_host.gtk_widget_destroy(window);
    return false;
  }

  g_gtk_host.window = window;
  g_gtk_host.active.store(true);
  g_window_mode = "webkitgtk-native (" + g_gtk_host.webkit_soname + ")";

  g_gtk_host.gtk_window_set_title(window, "Poodle Ride Adventure");
  g_gtk_host.gtk_window_set_default_size(window, 1280, 720);

  if (g_gtk_host.gtk_window_set_icon_from_file) {
    std::string icon = find_app_icon(canonical_root);
    if (!icon.empty()) {
      g_gtk_host.gtk_window_set_icon_from_file(window, icon.c_str(), nullptr);
    }
  }

  void *settings = g_gtk_host.webkit_web_view_get_settings(webview);
  if (settings) {
    if (g_gtk_host.webkit_settings_set_enable_javascript)
      g_gtk_host.webkit_settings_set_enable_javascript(settings, 1);
    if (g_gtk_host.webkit_settings_set_enable_webaudio)
      g_gtk_host.webkit_settings_set_enable_webaudio(settings, 1);
    if (g_gtk_host.webkit_settings_set_enable_webgl)
      g_gtk_host.webkit_settings_set_enable_webgl(settings, 1);
    if (g_gtk_host.webkit_settings_set_media_playback_requires_user_gesture)
      g_gtk_host.webkit_settings_set_media_playback_requires_user_gesture(settings, 0);
    if (g_gtk_host.webkit_settings_set_enable_smooth_scrolling)
      g_gtk_host.webkit_settings_set_enable_smooth_scrolling(settings, 1);
    if (g_gtk_host.webkit_settings_set_hardware_acceleration_policy)
      g_gtk_host.webkit_settings_set_hardware_acceleration_policy(settings, 1);
  }

  g_gtk_host.gtk_container_add(window, webview);
  g_gtk_host.g_signal_connect_data(
      window, "destroy", reinterpret_cast<void (*)(void)>(&pra_on_gtk_destroy), nullptr, nullptr, 0);
  g_gtk_host.g_signal_connect_data(
      window, "key-press-event", reinterpret_cast<void (*)(void)>(&pra_on_gtk_key_press), nullptr, nullptr, 0);

  g_gtk_host.webkit_web_view_load_uri(webview, url.c_str());
  g_gtk_host.gtk_widget_show_all(window);

  if (g_fullscreen.load()) {
    g_gtk_host.gtk_window_fullscreen(window);
  }

  std::cout << "[PRA Linux Host] Native GTK3 + " << g_gtk_host.webkit_soname
            << " game window active (" << (g_fullscreen.load() ? "FULLSCREEN" : "WINDOWED")
            << ", press F11 to toggle).\n";

  g_gtk_host.gtk_main();
  g_gtk_host.active.store(false);
  g_gtk_host.window = nullptr;
  return true;
}

}  // namespace

int main(int argc, char **argv) {
  bool verify_only = false;
  bool selftest_only = false;
  bool no_browser = false;
  std::string cli_payload;

  for (int i = 1; i < argc; ++i) {
    std::string arg = argv[i];
    if (arg == "--verify") {
      verify_only = true;
    } else if (arg == "--selftest") {
      selftest_only = true;
    } else if (arg == "--no-browser") {
      no_browser = true;
    } else if (arg == "--fullscreen") {
      g_fullscreen.store(true);
    } else if (arg == "--windowed") {
      g_fullscreen.store(false);
    } else if (arg == "--version") {
      std::cout << "Poodle Ride Adventure Native Linux Host " << PRA_VERSION_STRING
                << " (" << host_arch_name() << ")\n";
      return 0;
    } else if (arg == "--payload-dir" && i + 1 < argc) {
      cli_payload = argv[++i];
    }
  }

  pra_frame_ring_init(&g_frame_ring);
  pra_run_compute_selftest(&g_selftest_report);

  if (selftest_only) {
    std::cout << "[PRA C11 Selftest] Passed " << g_selftest_report.tests_passed
              << "/" << g_selftest_report.tests_run
              << " | CRC32(123456789)=0x" << std::hex << g_selftest_report.crc32_check_value
              << " | FNV1a64(foobar)=0x" << g_selftest_report.fnv1a_check_value << std::dec
              << " | RaycastT=" << g_selftest_report.raycast_hit_t
              << " | Pacer60fps=" << g_selftest_report.pacer_60fps_us << "us\n";
    if (!g_selftest_report.passed) {
      std::cerr << "[PRA C11 Selftest] FAILED scientific compute verification.\n";
      return 8;
    }
    if (!verify_only) {
      return 0;
    }
  }

  std::string payload_dir = resolve_payload_dir(cli_payload);
  if (payload_dir.empty()) {
    std::cerr << "[PRA Linux Host] Unable to locate dist-offline payload directory.\n";
    return 1;
  }

  int32_t ok = pra_verify_offline_payload(payload_dir.c_str(), &g_payload_report);
  int32_t tick_us = pra_fixed_q16_pacer_tick_us(60);

  if (verify_only) {
    LinuxHardwareInfo hw = read_linux_hardware_info();
    std::cout << "[PRA Linux Host] Version: " << PRA_VERSION_STRING << " (" << host_arch_name() << ")\n"
              << "[PRA Linux Host] Payload directory: " << payload_dir << "\n"
              << "[PRA Linux Host] index.html=" << g_payload_report.has_index_html
              << " entry_js=" << g_payload_report.has_entry_js
              << " style_css=" << g_payload_report.has_style_css
              << " license=" << g_payload_report.has_license << "\n"
              << "[PRA Linux Host] Combined FNV-1a-64: 0x" << std::hex
              << g_payload_report.combined_checksum
              << " | Combined IEEE CRC-32: 0x" << g_payload_report.combined_crc32
              << std::dec << " | Core bytes: " << g_payload_report.total_bytes << "\n"
              << "[PRA Linux Host] 60fps pacer tick: " << tick_us << " us"
              << " | Host CPUs: " << hw.cpu_cores << " | RAM: " << hw.mem_total_mb << " MB\n";
    return (ok && g_selftest_report.passed) ? 0 : 2;
  }

  if (!ok) {
    std::cerr << "[PRA Linux Host] Offline payload verification failed.\n";
    return 2;
  }

  char canonical_buf[PATH_MAX];
  if (!realpath(payload_dir.c_str(), canonical_buf)) {
    std::cerr << "[PRA Linux Host] realpath failed for payload directory.\n";
    return 3;
  }
  std::string canonical_root(canonical_buf);

  std::signal(SIGINT, handle_signal);
  std::signal(SIGTERM, handle_signal);

  int listen_fd = socket(AF_INET, SOCK_STREAM, 0);
  if (listen_fd < 0) {
    std::perror("socket");
    return 4;
  }

  int opt = 1;
  setsockopt(listen_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

  sockaddr_in addr{};
  addr.sin_family = AF_INET;
  addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  addr.sin_port = htons(0);  // Ephemeral port

  if (bind(listen_fd, reinterpret_cast<sockaddr *>(&addr), sizeof(addr)) < 0) {
    std::perror("bind");
    close(listen_fd);
    return 5;
  }

  socklen_t addr_len = sizeof(addr);
  if (getsockname(listen_fd, reinterpret_cast<sockaddr *>(&addr), &addr_len) < 0) {
    std::perror("getsockname");
    close(listen_fd);
    return 6;
  }

  uint16_t port = ntohs(addr.sin_port);
  if (listen(listen_fd, 64) < 0) {
    std::perror("listen");
    close(listen_fd);
    return 7;
  }
  g_listen_fd.store(listen_fd);

  std::string url = "http://127.0.0.1:" + std::to_string(port) + "/";
  std::cout << "[PRA Linux Host] Version " << PRA_VERSION_STRING
            << " serving verified offline payload at " << url << "\n"
            << "[PRA Linux Host] Hotkeys: F11 (Fullscreen) | Alt+Shift+F (Menu) | Shift-Z-Z (TTS / Orca)\n"
            << std::flush;

  std::thread http_thread(run_http_accept_loop, canonical_root);

  if (!no_browser) {
    bool ran_native_window = try_run_native_gtk_webkit(url, canonical_root);
    if (!ran_native_window) {
      g_window_mode = g_fullscreen.load() ? "browser-kiosk-fullscreen" : "browser-windowed";
      std::cout << "[PRA Linux Host] WebKitGTK not active on this host; launching "
                << g_window_mode << " fallback.\n";
      pid_t browser_pid = launch_browser_fallback(url, g_fullscreen.load());
      if (browser_pid > 0) {
        while (g_running.load()) {
          int status = 0;
          pid_t done = waitpid(browser_pid, &status, WNOHANG);
          if (done == browser_pid) break;
          usleep(200000);
        }
        stop_http_listener();
      }
    } else {
      stop_http_listener();
    }
  }

  if (http_thread.joinable()) {
    http_thread.join();
  }
  return 0;
}
