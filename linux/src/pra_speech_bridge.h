/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native Speech-Dispatcher C ABI Bridge (dlopen)
 * Version 0.9.9.9.3
 *
 * Dynamically loads libspeechd.so.2 at runtime (zero compile-time dev header
 * coupling so x86_64 and ARM64 cross-compilation stay 100% self-contained).
 * Primes Speech-Dispatcher with espeak-ng and Poodle Ride Adventure's canonical
 * English RP Female 1 voice (en-gb-x-rp / FEMALE1), then closes its probe handle
 * cleanly before launching the game window so Orca (Insert+S) and Shift-Z-Z TTS
 * operate with zero contention or deprecated browser flags.
 */
#ifndef PRA_SPEECH_BRIDGE_H
#define PRA_SPEECH_BRIDGE_H

#include <cstring>
#include <dlfcn.h>
#include <string>

namespace pra {

enum PraSpdConnectionMode : int {
  PRA_SPD_MODE_SINGLE = 0,
  PRA_SPD_MODE_THREADED = 1
};

// Standard speech-dispatcher SPDVoiceType enum values from <speech-dispatcher/spd_types.h>
enum PraSpdVoiceType : int {
  PRA_SPD_MALE1 = 1,
  PRA_SPD_MALE2 = 2,
  PRA_SPD_MALE3 = 3,
  PRA_SPD_FEMALE1 = 4,
  PRA_SPD_FEMALE2 = 5,
  PRA_SPD_FEMALE3 = 6,
  PRA_SPD_CHILD_MALE = 7,
  PRA_SPD_CHILD_FEMALE = 8
};

struct SpeechBridgeStatus {
  bool libraryLoaded = false;
  bool daemonConnected = false;
  std::string voiceConfigured = "none";
  std::string detail = "libspeechd.so.2 not probed";
};

class NativeSpeechBridge {
 public:
  NativeSpeechBridge() = default;
  ~NativeSpeechBridge() { close(); }

  NativeSpeechBridge(const NativeSpeechBridge &) = delete;
  NativeSpeechBridge &operator=(const NativeSpeechBridge &) = delete;

  SpeechBridgeStatus initializeEnglishRPFemale1() {
    SpeechBridgeStatus status;

    libHandle_ = dlopen("libspeechd.so.2", RTLD_LAZY);
    if (!libHandle_) {
      libHandle_ = dlopen("libspeechd.so", RTLD_LAZY);
    }
    if (!libHandle_) {
      status.libraryLoaded = false;
      status.daemonConnected = false;
      status.detail =
          "libspeechd.so.2 not present (graceful fallback to browser WebSpeech + Orca AT-SPI2)";
      return status;
    }

    status.libraryLoaded = true;

    using SpdOpenFn = void *(*)(const char *, const char *, const char *, int);
    using SpdCloseFn = void (*)(void *);
    using SpdSetStrFn = int (*)(void *, const char *);
    using SpdSetVoiceTypeFn = int (*)(void *, int);

    SpdOpenFn fnOpen = loadSym<SpdOpenFn>("spd_open");
    fnClose_ = loadSym<SpdCloseFn>("spd_close");
    SpdSetStrFn fnSetModule = loadSym<SpdSetStrFn>("spd_set_output_module");
    SpdSetStrFn fnSetLang = loadSym<SpdSetStrFn>("spd_set_language");
    SpdSetStrFn fnSetSynthVoice = loadSym<SpdSetStrFn>("spd_set_synthesis_voice");
    SpdSetVoiceTypeFn fnSetVoiceType = loadSym<SpdSetVoiceTypeFn>("spd_set_voice_type");

    if (!fnOpen || !fnClose_) {
      status.detail = "libspeechd loaded but spd_open/spd_close symbols unavailable";
      return status;
    }

    conn_ = fnOpen("poodle-ride-adventure", "main", nullptr, PRA_SPD_MODE_THREADED);
    if (!conn_) {
      conn_ = fnOpen("poodle-ride-adventure", "main", nullptr, PRA_SPD_MODE_SINGLE);
    }
    if (!conn_) {
      status.daemonConnected = false;
      status.detail =
          "libspeechd.so.2 loaded (speech-dispatcher daemon inactive in current environment; WebSpeech + Orca ready)";
      return status;
    }

    status.daemonConnected = true;

    if (fnSetModule) {
      fnSetModule(conn_, "espeak-ng");
    }

    bool langOk = false;
    if (fnSetLang) {
      if (fnSetLang(conn_, "en-gb-x-rp") == 0) {
        langOk = true;
      } else if (fnSetLang(conn_, "en-GB") == 0) {
        langOk = true;
      }
    }

    // Prioritize Poodle Ride Adventure's canonical English RP Female 1 voice.
    bool voiceOk = false;
    if (fnSetSynthVoice) {
      if (fnSetSynthVoice(conn_, "en-gb-x-rp+f1") == 0) {
        status.voiceConfigured = "en-gb-x-rp+f1";
        voiceOk = true;
      } else if (fnSetSynthVoice(conn_, "English (Received Pronunciation)+f1") == 0) {
        status.voiceConfigured = "English (Received Pronunciation)+f1";
        voiceOk = true;
      }
    }

    if (!voiceOk && fnSetVoiceType) {
      if (fnSetVoiceType(conn_, PRA_SPD_FEMALE1) == 0) {
        status.voiceConfigured = "FEMALE1";
        voiceOk = true;
      }
    }

    status.detail = std::string("libspeechd.so.2 connected (module=espeak-ng, lang=") +
                    (langOk ? "en-gb-x-rp" : "default") + ", voice=" +
                    (voiceOk ? status.voiceConfigured : "default") +
                    "; Orca Insert+S preserved)";
    return status;
  }

  void close() {
    if (conn_ && fnClose_) {
      fnClose_(conn_);
      conn_ = nullptr;
    }
    if (libHandle_) {
      dlclose(libHandle_);
      libHandle_ = nullptr;
    }
    fnClose_ = nullptr;
  }

 private:
  template <typename Fn>
  Fn loadSym(const char *name) {
    if (!libHandle_) return nullptr;
    void *sym = dlsym(libHandle_, name);
    if (!sym) return nullptr;
    Fn out = nullptr;
    std::memcpy(&out, &sym, sizeof(out));
    return out;
  }

  void *libHandle_ = nullptr;
  void *conn_ = nullptr;
  void (*fnClose_)(void *) = nullptr;
};

}  // namespace pra

#endif  // PRA_SPEECH_BRIDGE_H
