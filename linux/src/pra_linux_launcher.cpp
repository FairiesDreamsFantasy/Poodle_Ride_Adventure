/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native C11/C++17 Linux Host Launcher
 * Version 0.9.9.9.2
 *
 * Standardized across ALL Linux distros (Linux Mint MATE, LMDE, Debian Live,
 * Ubuntu .deb & Live ISO, portable .AppImage, Offline HTML Linux bundles, and
 * EverDrive Linux bundles) on x86_64 and ARM64 following the proven
 * Opossum Ride Adventure Linux Mint MATE window & accessibility architecture:
 *
 * - Runs compiled C11 compute core self-tests (CRC-32, FNV-1a-64, Q16.16 Sky
 *   Ramp 19.5 ft & 60 FPS pacer, 2D kinematics, Kay-Kajiya 2D Ray-AABB,
 *   64-sample ring-buffer frame profiler) + offline payload verification.
 * - Probes real Linux hardware via pra_hardware_guard.h (/proc/cpuinfo,
 *   /proc/meminfo, sysconf) to calculate an anti-spike V8 heap ceiling
 *   (256..512 MB).
 * - Initializes native Speech-Dispatcher via dlopen("libspeechd.so.2") for
 *   English RP Female 1 (en-gb-x-rp / FEMALE1 / espeak-ng), then closes its
 *   probe handle cleanly before launching so Orca (Insert+S) never contends.
 * - Exports AT-SPI2 / Orca environment variables (ACCESSIBILITY_ENABLED=1,
 *   GTK_MODULES=gail:atk-bridge, QT_ACCESSIBILITY=1, NO_AT_BRIDGE=0,
 *   LC_CTYPE=en_GB.UTF-8) with ZERO deprecated --enable-speech-dispatcher flags.
 * - Launches Chromium/Chrome in clean non-kiosk --app mode (--start-maximized,
 *   --window-size=1920,1080, --force-renderer-accessibility) or Firefox/ESR
 *   cleanly WITHOUT --kiosk so:
 *     1. Ctrl+W immediately closes the window and returns to the desktop
 *        (Ctrl+W always preferred over Ctrl+Q).
 *     2. Orca screen reader Arrow-key Browse Mode & document navigation work
 *        immediately without needing Tab.
 *     3. Shift-Z-Z built-in English RP Female 1 TTS works reliably.
 *     4. Alt+Shift+F menu bar and Insert+S (Orca) remain 100% preserved.
 * - Preserves the ephemeral 127.0.0.1 loopback C11 compute HTTP/1.1 API server
 *   (/api/native/{health,telemetry,kinematics,raycast,shutdown}) via
 *   --serve-http or --no-browser for native bridge inspection and testing.
 */
#include "pra_compute_core.h"
#include "pra_hardware_guard.h"
#include "pra_speech_bridge.h"

#include <arpa/inet.h>
#include <atomic>
#include <cerrno>
#include <chrono>
#include <cmath>
#include <csignal>
#include <cstdio>
#include <cstdlib>
#include <cstring>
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

std::atomic<bool> g_running{true};
std::atomic<int> g_listen_fd{-1};
volatile sig_atomic_t g_child_pid = -1;

std::mutex g_ring_mutex;
pra_frame_ring_t g_frame_ring{};
pra_payload_report_t g_payload_report{};
pra_selftest_report_t g_selftest_report{};
std::string g_window_mode = "opossum-standard-app";
std::chrono::steady_clock::time_point g_start_time = std::chrono::steady_clock::now();

void stop_http_listener() {
  g_running.store(false);
  int fd = g_listen_fd.exchange(-1);
  if (fd >= 0) {
    shutdown(fd, SHUT_RDWR);
    close(fd);
  }
}

void handle_termination_signal(int sig) {
  stop_http_listener();
  if (g_child_pid > 0) {
    kill(static_cast<pid_t>(g_child_pid), sig);
  }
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

void configure_accessibility_environment() {
  setenv("ACCESSIBILITY_ENABLED", "1", 1);
  setenv("GTK_MODULES", "gail:atk-bridge", 1);
  setenv("QT_ACCESSIBILITY", "1", 1);
  setenv("NO_AT_BRIDGE", "0", 1);
  if (std::getenv("LC_CTYPE") == nullptr) {
    setenv("LC_CTYPE", "en_GB.UTF-8", 0);
  }
}

bool command_in_path(const std::string &cmd) {
  const char *path_env = std::getenv("PATH");
  if (!path_env) return false;
  std::istringstream iss(path_env);
  std::string dir;
  while (std::getline(iss, dir, ':')) {
    if (dir.empty()) continue;
    std::string full = dir + "/" + cmd;
    if (access(full.c_str(), X_OK) == 0) return true;
  }
  return false;
}

std::string find_best_linux_browser() {
  // Prefer Chromium/Chrome for native borderless --app window (Ctrl+W exit,
  // full Orca Arrow-key Browse Mode, and working WebSpeech); fallback cleanly
  // to Firefox / Firefox ESR without --kiosk.
  const std::vector<std::string> candidates = {
      "chromium",
      "chromium-browser",
      "google-chrome",
      "google-chrome-stable",
      "firefox",
      "firefox-esr",
  };
  for (const auto &c : candidates) {
    if (command_in_path(c)) return c;
  }
  return "";
}

bool is_chromium_family(const std::string &browser) {
  return browser.find("chrom") != std::string::npos;
}

void print_usage() {
  std::cout
      << "Poodle Ride Adventure — Native Linux C11/C++17 Host (v" << PRA_VERSION_STRING << ", "
      << host_arch_name() << ")\n"
      << "License: GNU General Public License v3.0 or later (GPL-3.0-or-later)\n\n"
      << "Usage:\n"
      << "  poodle-ride-adventure [--payload-dir <path>] [--verify] [--selftest]\n"
      << "                        [--serve-http] [--no-browser] [--version] [--help]\n\n"
      << "Accessibility & Controls (Standardized Across All Distros):\n"
      << "  Ctrl+W      : Cleanly exit back to desktop (preferred over Ctrl+Q)\n"
      << "  Shift-Z-Z   : Toggle built-in English RP Female 1 TTS ON/OFF\n"
      << "  Alt+Shift+F : Toggle Play Area Menu Bar (hidden by default; HUD strictly above canvas)\n"
      << "  Insert+S    : Reserved 100% for Orca screen reader (never intercepted)\n"
      << "  Arrow Keys  : Immediate Orca Browse Mode & game navigation (no Tab workaround needed)\n";
}

/* =========================================================================
 * Loopback HTTP/1.1 Server + Native C11 Compute Endpoints (--serve-http / --no-browser)
 * ========================================================================= */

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
    pra::HardwareProfile hw = pra::probeLinuxHardware();
    std::ostringstream json;
    json << std::fixed << std::setprecision(4)
         << "{"
         << "\"ok\":true,"
         << "\"version\":\"" << PRA_VERSION_STRING << "\","
         << "\"arch\":\"" << host_arch_name() << "\","
         << "\"windowMode\":\"" << json_escape(g_window_mode) << "\","
         << "\"fullscreen\":false,"
         << "\"ctrlWExit\":true,"
         << "\"cpuCores\":" << hw.cpuCores << ","
         << "\"cpuModel\":\"" << json_escape(hw.cpuModel) << "\","
         << "\"memTotalMb\":" << hw.memTotalMB << ","
         << "\"memAvailableMb\":" << hw.memAvailableMB << ","
         << "\"safeHeapCapMb\":" << hw.safeHeapCapMB << ","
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
    pra::HardwareProfile hw = pra::probeLinuxHardware();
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
         << "\"memAvailableMb\":" << hw.memAvailableMB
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

  if (path == "/api/native/shutdown" && method == "POST") {
    send_json(client_fd, "200 OK", "{\"ok\":true,\"shuttingDown\":true}", true);
    stop_http_listener();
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

int launch_supervised_browser(const std::string &browser, const std::string &target_url,
                              uint64_t safe_heap_cap_mb) {
  std::vector<std::string> args;
  args.push_back(browser);

  if (is_chromium_family(browser)) {
    // Standardized Opossum Ride Adventure non-kiosk app window:
    // - ZERO --kiosk (so Ctrl+W immediately closes back to Linux Mint MATE desktop)
    // - ZERO deprecated --enable-speech-dispatcher flag
    // - Full Orca Arrow-key Browse Mode & Shift-Z-Z WebSpeech TTS support
    args.push_back("--app=" + target_url);
    args.push_back("--force-renderer-accessibility");
    args.push_back("--autoplay-policy=no-user-gesture-required");
    args.push_back("--lang=en-GB");
    args.push_back("--js-flags=--max-old-space-size=" + std::to_string(safe_heap_cap_mb));
    args.push_back("--window-size=1920,1080");
    args.push_back("--start-maximized");
  } else {
    // Firefox / Firefox ESR: clean window without --kiosk so Ctrl+W, Orca
    // Arrow-key navigation, and Shift-Z-Z English RP Female 1 TTS work cleanly.
    args.push_back(target_url);
  }

  std::vector<char *> exec_argv;
  exec_argv.reserve(args.size() + 1);
  for (auto &a : args) {
    exec_argv.push_back(const_cast<char *>(a.c_str()));
  }
  exec_argv.push_back(nullptr);

  pid_t pid = fork();
  if (pid < 0) {
    std::cerr << "[PRA-NATIVE][ERROR] fork() failed while starting game host.\n";
    return 5;
  }
  if (pid == 0) {
    execvp(exec_argv[0], exec_argv.data());
    std::perror("[PRA-NATIVE][ERROR] execvp() failed");
    _exit(127);
  }

  g_child_pid = pid;
  int status = 0;
  while (waitpid(pid, &status, 0) < 0) {
    if (errno == EINTR) continue;
    break;
  }
  g_child_pid = -1;

  if (WIFEXITED(status)) {
    return WEXITSTATUS(status);
  }
  return 0;
}

}  // namespace

int main(int argc, char **argv) {
  bool verify_only = false;
  bool selftest_only = false;
  bool serve_http = false;
  bool no_browser = false;
  std::string cli_payload;

  for (int i = 1; i < argc; ++i) {
    std::string arg = argv[i];
    if (arg == "--version" || arg == "-v") {
      std::cout << "poodle-ride-adventure " << PRA_VERSION_STRING
                << " (" << host_arch_name() << ", native C11/C++17 host)\n";
      return 0;
    } else if (arg == "--help" || arg == "-h") {
      print_usage();
      return 0;
    } else if (arg == "--verify" || arg == "--check") {
      verify_only = true;
    } else if (arg == "--selftest") {
      selftest_only = true;
    } else if (arg == "--serve-http") {
      serve_http = true;
    } else if (arg == "--no-browser") {
      no_browser = true;
      serve_http = true;
    } else if (arg == "--payload-dir" && i + 1 < argc) {
      cli_payload = argv[++i];
    } else if (arg == "--fullscreen" || arg == "--windowed") {
      // Accepted for backwards CLI compatibility; window always opens maximized
      // non-kiosk so Ctrl+W cleanly exits back to the desktop.
    }
  }

  configure_accessibility_environment();

  pra_frame_ring_init(&g_frame_ring);
  pra_run_compute_selftest(&g_selftest_report);

  if (selftest_only) {
    std::cout << "[PRA-NATIVE][SELFTEST] Passed " << g_selftest_report.tests_passed
              << "/" << g_selftest_report.tests_run
              << " | CRC32(123456789)=0x" << std::hex << g_selftest_report.crc32_check_value
              << " | FNV1a64(foobar)=0x" << g_selftest_report.fnv1a_check_value << std::dec
              << " | RaycastT=" << g_selftest_report.raycast_hit_t
              << " | Pacer60fps=" << g_selftest_report.pacer_60fps_us << "us\n";
    if (!g_selftest_report.passed) {
      std::cerr << "[PRA-NATIVE][ERROR] Scientific C11 compute self-test failed.\n";
      return 8;
    }
    if (!verify_only) {
      return 0;
    }
  }

  if (!g_selftest_report.passed) {
    std::cerr << "[PRA-NATIVE][ERROR] Scientific C11 compute self-test failed.\n";
    return 8;
  }

  const pra::HardwareProfile hw = pra::probeLinuxHardware();

  std::string payload_dir = resolve_payload_dir(cli_payload);
  if (payload_dir.empty()) {
    std::cerr << "[PRA-NATIVE][ERROR] Unable to locate dist-offline payload directory.\n";
    return 1;
  }

  int32_t ok = pra_verify_offline_payload(payload_dir.c_str(), &g_payload_report);
  int32_t tick_us = pra_fixed_q16_pacer_tick_us(60);

  pra::NativeSpeechBridge speech_bridge;
  const pra::SpeechBridgeStatus speech_status = speech_bridge.initializeEnglishRPFemale1();

  if (verify_only) {
    std::cout << "[PRA-NATIVE][PASS] Version         : " << PRA_VERSION_STRING
              << " (" << host_arch_name() << ")\n"
              << "[PRA-NATIVE][PASS] C11 Compute     : " << g_selftest_report.tests_passed
              << "/" << g_selftest_report.tests_run << " checks (60fps=" << tick_us
              << "us, SkyRamp=" << pra_q16_to_double(PRA_SKY_RAMP_WIDTH_FT_Q16) << "ft)\n"
              << "[PRA-NATIVE][PASS] Payload Root    : " << payload_dir << "\n"
              << "[PRA-NATIVE][PASS] Integrity       : index=" << g_payload_report.has_index_html
              << " js=" << g_payload_report.has_entry_js
              << " css=" << g_payload_report.has_style_css
              << " license=" << g_payload_report.has_license
              << " | FNV-1a-64=0x" << std::hex << g_payload_report.combined_checksum
              << " | CRC-32=0x" << g_payload_report.combined_crc32 << std::dec
              << " | bytes=" << g_payload_report.total_bytes << "\n"
              << "[PRA-NATIVE][PASS] Hardware Guard  : " << hw.cpuCores << " CPU cores ("
              << hw.cpuModel << "), " << hw.memTotalMB << " MB total, "
              << hw.memAvailableMB << " MB avail -> V8 heap cap = " << hw.safeHeapCapMB << " MB\n"
              << "[PRA-NATIVE][PASS] Speech Bridge   : " << speech_status.detail << "\n"
              << "[PRA-NATIVE][PASS] Window Standard : Non-kiosk --app / browser (Ctrl+W exit, Shift-Z-Z TTS, Orca Arrow-key Browse Mode)\n"
              << "[PRA-NATIVE][PASS] Deprecated Flags: NONE (--enable-speech-dispatcher & --kiosk strictly absent)\n";
    speech_bridge.close();
    return (ok && g_selftest_report.passed) ? 0 : 2;
  }

  if (!ok) {
    speech_bridge.close();
    std::cerr << "[PRA-NATIVE][ERROR] Offline payload verification failed.\n";
    return 2;
  }

  char canonical_buf[PATH_MAX];
  if (!realpath(payload_dir.c_str(), canonical_buf)) {
    speech_bridge.close();
    std::cerr << "[PRA-NATIVE][ERROR] realpath() failed for payload directory.\n";
    return 3;
  }
  std::string canonical_root(canonical_buf);

  // Release Speech-Dispatcher probe handle cleanly before supervising game window
  // so Orca (Insert+S) and browser WebSpeech (Shift-Z-Z) never contend.
  speech_bridge.close();

  struct sigaction sa {};
  sa.sa_handler = handle_termination_signal;
  sigemptyset(&sa.sa_mask);
  sa.sa_flags = 0;
  sigaction(SIGINT, &sa, nullptr);
  sigaction(SIGTERM, &sa, nullptr);

  if (!serve_http) {
    // Default standardized Opossum Ride Adventure format:
    // Launch file://<canonical_root>/index.html directly in Chromium --app
    // (maximized, non-kiosk) or Firefox (non-kiosk) so Ctrl+W cleanly returns
    // to the desktop, Orca Arrow-key Browse Mode works immediately, and an
    // already-open browser session never breaks a local socket.
    const std::string browser = find_best_linux_browser();
    if (browser.empty()) {
      std::cerr << "[PRA-NATIVE][ERROR] No supported browser (chromium, google-chrome, firefox, firefox-esr) found in PATH.\n";
      return 4;
    }
    const std::string target_url = "file://" + canonical_root + "/index.html";
    return launch_supervised_browser(browser, target_url, hw.safeHeapCapMB);
  }

  // Optional --serve-http / --no-browser loopback C11 compute API server mode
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
  addr.sin_port = htons(0);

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
  std::cout << "[PRA-NATIVE] Version " << PRA_VERSION_STRING
            << " serving verified offline payload at " << url << "\n"
            << "[PRA-NATIVE] Hotkeys: Ctrl+W (Clean Exit) | Alt+Shift+F (Menu) | Shift-Z-Z (TTS) | Insert+S (Orca)\n"
            << std::flush;

  std::thread http_thread(run_http_accept_loop, canonical_root);

  int exit_code = 0;
  if (!no_browser) {
    const std::string browser = find_best_linux_browser();
    if (browser.empty()) {
      std::cerr << "[PRA-NATIVE][ERROR] No supported browser found in PATH.\n";
      stop_http_listener();
      exit_code = 4;
    } else {
      exit_code = launch_supervised_browser(browser, url, hw.safeHeapCapMB);
      stop_http_listener();
    }
  }

  if (http_thread.joinable()) {
    http_thread.join();
  }
  return exit_code;
}
