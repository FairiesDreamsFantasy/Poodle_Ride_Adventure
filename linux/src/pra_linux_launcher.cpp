/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C++17 Linux Host Launcher
 *
 * Designed for Linux Mint (MATE Edition) and Linux Mint Debian Edition (LMDE)
 * (.deb and portable .AppImage distributions on x86_64 and arm64).
 *
 * Computer Science Guarantees:
 * - Zero external runtime library dependencies beyond POSIX + libc + pthread.
 * - Strict canonical realpath() sandbox preventing directory traversal.
 * - Ephemeral 127.0.0.1 loopback HTTP/1.1 static host for full Web Audio,
 *   SpeechSynthesis, Canvas screenshots, and keyboard focus (Alt+Shift+F / Shift-Z-Z).
 * - Preserves AT-SPI2 / Orca / speech-dispatcher accessibility environment variables.
 */
#include "pra_compute_core.h"

#include <arpa/inet.h>
#include <atomic>
#include <csignal>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <limits.h>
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
int g_listen_fd = -1;

void handle_signal(int) {
  g_running.store(false);
  if (g_listen_fd >= 0) {
    shutdown(g_listen_fd, SHUT_RDWR);
    close(g_listen_fd);
    g_listen_fd = -1;
  }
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
      exe_dir + "/dist-offline",
      exe_dir + "/../share/poodle-ride-adventure",
      exe_dir + "/../share/poodle-ride-adventure/dist-offline",
      "/opt/poodle-ride-adventure",
      "/usr/share/poodle-ride-adventure",
      "/usr/share/poodle-ride-adventure/dist-offline",
      "./dist-offline",
      ".",
  };

  for (const auto &c : candidates) {
    if (dir_exists(c) && file_exists(c + "/index.html")) {
      return c;
    }
  }
  return "";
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

void send_all(int fd, const char *data, size_t len) {
  size_t sent = 0;
  while (sent < len) {
    ssize_t n = send(fd, data + sent, len - sent, MSG_NOSIGNAL);
    if (n <= 0) break;
    sent += static_cast<size_t>(n);
  }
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

  if (method != "GET" && method != "HEAD") {
    const char *resp = "HTTP/1.1 405 Method Not Allowed\r\nConnection: close\r\nContent-Length: 0\r\n\r\n";
    send_all(client_fd, resp, std::strlen(resp));
    close(client_fd);
    return;
  }

  size_t qpos = raw_target.find('?');
  std::string rel_path = url_decode(qpos == std::string::npos ? raw_target : raw_target.substr(0, qpos));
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

pid_t launch_browser(const std::string &url) {
  // Ensure AT-SPI2 / Orca onboard screen reader compatibility on Linux Mint MATE & LMDE
  setenv("ACCESSIBILITY_ENABLED", "1", 0);
  setenv("GTK_MODULES", "gail:atk-bridge", 0);
  setenv("QT_ACCESSIBILITY", "1", 0);

  const std::vector<std::string> browsers = {
      "firefox",
      "firefox-esr",
      "chromium",
      "chromium-browser",
      "google-chrome",
      "brave-browser",
      "xdg-open",
  };

  for (const auto &b : browsers) {
    if (!command_in_path(b)) continue;
    pid_t pid = fork();
    if (pid == 0) {
      if (b == "chromium" || b == "chromium-browser" || b == "google-chrome" || b == "brave-browser") {
        std::string app_flag = "--app=" + url;
        execlp(b.c_str(),
               b.c_str(),
               app_flag.c_str(),
               "--force-renderer-accessibility",
               "--autoplay-policy=no-user-gesture-required",
               "--lang=en-GB",
               "--js-flags=--max-old-space-size=512",
               "--window-size=1920,1080",
               "--start-maximized",
               nullptr);
      } else if (b == "firefox" || b == "firefox-esr") {
        execlp(b.c_str(), b.c_str(), "--new-window", url.c_str(), nullptr);
      } else {
        execlp(b.c_str(), b.c_str(), url.c_str(), nullptr);
      }
      _exit(127);
    }
    if (pid > 0) return pid;
  }
  return -1;
}

}  // namespace

int main(int argc, char **argv) {
  bool verify_only = false;
  bool no_browser = false;
  std::string cli_payload;

  for (int i = 1; i < argc; ++i) {
    std::string arg = argv[i];
    if (arg == "--verify") {
      verify_only = true;
    } else if (arg == "--no-browser") {
      no_browser = true;
    } else if (arg == "--payload-dir" && i + 1 < argc) {
      cli_payload = argv[++i];
    }
  }

  std::string payload_dir = resolve_payload_dir(cli_payload);
  if (payload_dir.empty()) {
    std::cerr << "[PRA Linux Host] Unable to locate dist-offline payload directory.\n";
    return 1;
  }

  pra_payload_report_t report{};
  int32_t ok = pra_verify_offline_payload(payload_dir.c_str(), &report);
  int32_t tick_us = pra_fixed_q16_pacer_tick_us(60);

  if (verify_only) {
    std::cout << "[PRA Linux Host] Payload directory: " << payload_dir << "\n"
              << "[PRA Linux Host] index.html=" << report.has_index_html
              << " entry_js=" << report.has_entry_js
              << " style_css=" << report.has_style_css
              << " license=" << report.has_license << "\n"
              << "[PRA Linux Host] Combined FNV-1a-64 checksum: 0x" << std::hex
              << report.combined_checksum << std::dec << "\n"
              << "[PRA Linux Host] 60fps pacer tick: " << tick_us << " us\n";
    return ok ? 0 : 2;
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

  g_listen_fd = socket(AF_INET, SOCK_STREAM, 0);
  if (g_listen_fd < 0) {
    std::perror("socket");
    return 4;
  }

  int opt = 1;
  setsockopt(g_listen_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

  sockaddr_in addr{};
  addr.sin_family = AF_INET;
  addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  addr.sin_port = htons(0);  // Ephemeral port

  if (bind(g_listen_fd, reinterpret_cast<sockaddr *>(&addr), sizeof(addr)) < 0) {
    std::perror("bind");
    close(g_listen_fd);
    return 5;
  }

  socklen_t addr_len = sizeof(addr);
  if (getsockname(g_listen_fd, reinterpret_cast<sockaddr *>(&addr), &addr_len) < 0) {
    std::perror("getsockname");
    close(g_listen_fd);
    return 6;
  }

  uint16_t port = ntohs(addr.sin_port);
  if (listen(g_listen_fd, 32) < 0) {
    std::perror("listen");
    close(g_listen_fd);
    return 7;
  }

  std::string url = "http://127.0.0.1:" + std::to_string(port) + "/";
  std::cout << "[PRA Linux Host] Serving offline payload at " << url << "\n";
  std::cout << "[PRA Linux Host] Hotkeys: Alt+Shift+F (Menu) | Shift-Z-Z (TTS / Onboard Screen Reader)\n";

  pid_t browser_pid = -1;
  if (!no_browser) {
    browser_pid = launch_browser(url);
  }

  while (g_running.load()) {
    sockaddr_in client_addr{};
    socklen_t clen = sizeof(client_addr);
    int client_fd = accept(g_listen_fd, reinterpret_cast<sockaddr *>(&client_addr), &clen);
    if (client_fd < 0) {
      if (!g_running.load()) break;
      continue;
    }
    std::thread(serve_client, client_fd, canonical_root).detach();
  }

  if (browser_pid > 0) {
    int status = 0;
    waitpid(browser_pid, &status, WNOHANG);
  }
  return 0;
}
