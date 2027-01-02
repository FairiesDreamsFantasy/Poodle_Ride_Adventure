/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure C++17 Procedural Audio & English RP Female 1 Speech Engine
 *
 * - Dynamically loads libasound.so.2 (ALSA PCM 48 kHz 16-bit stereo) via dlopen()
 *   for zero-dependency procedural audio synthesis on bare-metal Live ISOs and desktops.
 * - Synthesizes mathematically accurate:
 *     * 1-2-3 gallop rhythms (400ms for Abigay/Anninne-Amelia/Dymond; 300ms for Abigail)
 *     * Unified Standardized BOW barks with exact pitch scaling, +2.5% Abigay gain (0.5125),
 *       and area-coupled acoustic echo delays (120/250ms Anninne-Amelia; 150/300ms others)
 *     * Amplified petting sounds (+4% = 1.040 for Abigay/Anninne-Amelia/Dymond; +5% = 1.050 for Abigail)
 *     * Garden North wind chimes & South Barrier below-grade subterranean running subway
 * - Serialized single-channel English RP Female 1 TTS via libspeechd.so.2 / espeak-ng
 *   with automatic cancel-before-speak (zero voice overlap) + serial/console accessibility mirror.
 */
#ifndef PRA_ISO_AUDIO_H
#define PRA_ISO_AUDIO_H

#include "pra_iso_world.h"
#include "pra_speech_bridge.h"

#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <dlfcn.h>
#include <fcntl.h>
#include <mutex>
#include <signal.h>
#include <string>
#include <sys/types.h>
#include <sys/wait.h>
#include <thread>
#include <unistd.h>
#include <vector>

namespace pra_iso {

class IsoAudioSpeechEngine {
 public:
  static constexpr int kSampleRate = 48000;

  bool init(bool enable_serial_mirror) {
    serial_mirror_ = enable_serial_mirror;
    probe_espeak();
    init_alsa();
    /* Prime Speech-Dispatcher English RP Female 1 cleanly if present */
    pra::NativeSpeechBridge bridge;
    pra::SpeechBridgeStatus sr = bridge.initializeEnglishRPFemale1();
    speechd_primed_ = sr.libraryLoaded;
    bridge.close();
    return true;
  }

  void shutdown() {
    cancel_speech();
    std::lock_guard<std::mutex> lock(alsa_mutex_);
    if (alsa_pcm_ && fn_snd_pcm_close_) {
      fn_snd_pcm_close_(alsa_pcm_);
      alsa_pcm_ = nullptr;
    }
    if (alsa_handle_) {
      dlclose(alsa_handle_);
      alsa_handle_ = nullptr;
    }
  }

  bool has_alsa() const { return alsa_pcm_ != nullptr; }
  bool has_espeak() const { return !espeak_bin_.empty(); }
  bool speechd_primed() const { return speechd_primed_; }

  /* Single-channel non-overlapping English RP Female 1 TTS */
  void speak(bool tts_enabled, const std::string &text) {
    if (!tts_enabled || text.empty()) return;

    /* Always mirror to accessibility serial/console when enabled */
    if (serial_mirror_) {
      std::fprintf(stdout, "[TTS][en-gb-x-rp+f1] %s\n", text.c_str());
      std::fflush(stdout);
    }

    if (espeak_bin_.empty()) return;

    cancel_speech();

    pid_t pid = fork();
    if (pid == 0) {
      int devnull = open("/dev/null", O_RDWR);
      if (devnull >= 0) {
        dup2(devnull, 0);
        dup2(devnull, 1);
        dup2(devnull, 2);
        close(devnull);
      }
      /* English Received Pronunciation Female 1 voice */
      execl(espeak_bin_.c_str(), espeak_bin_.c_str(),
            "-v", "en-gb-x-rp+f1",
            "-s", "168",
            "-p", "54",
            "--", text.c_str(), (char *)nullptr);
      _exit(127);
    } else if (pid > 0) {
      std::lock_guard<std::mutex> lock(speech_mutex_);
      speech_pid_ = pid;
    }
  }

  void cancel_speech() {
    std::lock_guard<std::mutex> lock(speech_mutex_);
    if (speech_pid_ > 0) {
      kill(speech_pid_, SIGTERM);
      int status = 0;
      waitpid(speech_pid_, &status, WNOHANG);
      speech_pid_ = -1;
    }
  }

  void play_gallop_beat(const CraftedPoodleSpec &poodle, int beat_index, const ManorAreaSpec &area) {
    if (!alsa_pcm_) return;
    float base_hz = area.is_outdoor ? 115.0f : 175.0f;
    float step_mul = (beat_index == 1) ? 0.92f : (beat_index == 2 ? 1.05f : 1.18f);
    float dur_sec = (poodle.gallop_ms == 300) ? 0.048f : 0.062f;
    float gain = 0.24f;
    play_async_buffer(synthesize_percussive_tap(base_hz * step_mul, dur_sec, gain));
  }

  /* Unified Standardized BOW Elegant Bark with room-coupled acoustic echo */
  void play_elegant_bark(const CraftedPoodleSpec &poodle, const ManorAreaSpec &area) {
    if (!alsa_pcm_) return;
    int total_ms = area.has_echo ? (220 + poodle.echo_delay_2_ms + 160) : 240;
    int n = (kSampleRate * total_ms) / 1000;
    std::vector<float> mono(static_cast<size_t>(n), 0.0f);

    int core_samples = (kSampleRate * 165) / 1000;
    for (int i = 0; i < core_samples && i < n; ++i) {
      float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
      float env = std::sin(3.14159265f * (t / 0.165f));
      env = env * env;
      /* Smooth BOW pitch contour (rise then warm settle) */
      float f = poodle.bow_base_hz * (1.0f + 0.18f * std::sin(3.14159265f * t / 0.11f) - 0.22f * (t / 0.165f));
      float phase = 6.2831853f * f * t;
      float wave = 0.65f * std::sin(phase) + 0.25f * std::sin(phase * 2.0f) + 0.10f * std::sin(phase * 3.0f);
      mono[static_cast<size_t>(i)] += wave * env * poodle.bark_gain;
    }

    if (area.has_echo) {
      int d1 = (kSampleRate * poodle.echo_delay_1_ms) / 1000;
      int d2 = (kSampleRate * poodle.echo_delay_2_ms) / 1000;
      for (int i = 0; i < core_samples; ++i) {
        if (i + d1 < n) mono[static_cast<size_t>(i + d1)] += mono[static_cast<size_t>(i)] * 0.28f;
        if (i + d2 < n) mono[static_cast<size_t>(i + d2)] += mono[static_cast<size_t>(i)] * 0.14f;
      }
    }
    play_async_buffer(mono);
  }

  /* Standardized Amplified Petting Sound (+4% = 1.040; +5% = 1.050 for Abigail) */
  void play_petting_sound(const CraftedPoodleSpec &poodle) {
    if (!alsa_pcm_) return;
    int n = (kSampleRate * 260) / 1000;
    std::vector<float> mono(static_cast<size_t>(n), 0.0f);
    uint32_t rng = 0x50455431U;
    float lp = 0.0f;
    for (int i = 0; i < n; ++i) {
      float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
      rng = rng * 1664525U + 1013904223U;
      float white = (static_cast<float>(static_cast<int32_t>(rng)) / 2147483648.0f);
      lp = lp * 0.90f + white * 0.10f;
      float env = std::sin(3.14159265f * t / 0.26f);
      mono[static_cast<size_t>(i)] = lp * env * 0.34f * poodle.pet_gain;
    }
    play_async_buffer(mono);
  }

  /* Garden North Wind Chimes (when in North half) & South Barrier Subway (when in South half) */
  void play_garden_ambience(float y_feet, float height_ft) {
    if (!alsa_pcm_) return;
    if (y_feet < height_ft * 0.45f) {
      /* North Wind Chimes (pentatonic metallic harmonic shimmer) */
      int n = (kSampleRate * 420) / 1000;
      std::vector<float> mono(static_cast<size_t>(n), 0.0f);
      const float notes[3] = {1046.5f, 1318.5f, 1568.0f};
      for (int i = 0; i < n; ++i) {
        float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
        float env = std::exp(-t * 6.5f);
        float s = 0.0f;
        for (int k = 0; k < 3; ++k) s += std::sin(6.2831853f * notes[k] * t);
        mono[static_cast<size_t>(i)] = s * 0.06f * env;
      }
      play_async_buffer(mono);
    } else if (y_feet > height_ft * 0.65f) {
      /* South Barrier Below-Grade Running Subterranean Subway Rumble */
      int n = (kSampleRate * 480) / 1000;
      std::vector<float> mono(static_cast<size_t>(n), 0.0f);
      uint32_t rng = 0x53554257U;
      float lp = 0.0f;
      for (int i = 0; i < n; ++i) {
        float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
        rng = rng * 1664525U + 1013904223U;
        float white = (static_cast<float>(static_cast<int32_t>(rng)) / 2147483648.0f);
        lp = lp * 0.975f + white * 0.025f;
        float rail_clack = (std::sin(6.2831853f * 54.0f * t) + 0.5f * std::sin(6.2831853f * 81.0f * t));
        float env = std::sin(3.14159265f * t / 0.48f);
        mono[static_cast<size_t>(i)] = (lp * 0.65f + rail_clack * 0.08f) * env * 0.22f;
      }
      play_async_buffer(mono);
    }
  }

 private:
  using snd_pcm_open_fn = int (*)(void **, const char *, int, int);
  using snd_pcm_set_params_fn = int (*)(void *, int, int, unsigned int, unsigned int, int, unsigned int);
  using snd_pcm_writei_fn = long (*)(void *, const void *, unsigned long);
  using snd_pcm_prepare_fn = int (*)(void *);
  using snd_pcm_close_fn = int (*)(void *);

  void *alsa_handle_ = nullptr;
  void *alsa_pcm_ = nullptr;
  snd_pcm_open_fn fn_snd_pcm_open_ = nullptr;
  snd_pcm_set_params_fn fn_snd_pcm_set_params_ = nullptr;
  snd_pcm_writei_fn fn_snd_pcm_writei_ = nullptr;
  snd_pcm_prepare_fn fn_snd_pcm_prepare_ = nullptr;
  snd_pcm_close_fn fn_snd_pcm_close_ = nullptr;

  std::mutex alsa_mutex_;
  std::mutex speech_mutex_;
  pid_t speech_pid_ = -1;
  std::string espeak_bin_;
  bool serial_mirror_ = false;
  bool speechd_primed_ = false;

  void probe_espeak() {
    const char *candidates[] = {"/usr/bin/espeak-ng", "/bin/espeak-ng", "/usr/bin/espeak", nullptr};
    for (int i = 0; candidates[i]; ++i) {
      if (access(candidates[i], X_OK) == 0) {
        espeak_bin_ = candidates[i];
        return;
      }
    }
  }

  void init_alsa() {
    alsa_handle_ = dlopen("libasound.so.2", RTLD_LAZY);
    if (!alsa_handle_) return;
    fn_snd_pcm_open_ = reinterpret_cast<snd_pcm_open_fn>(dlsym(alsa_handle_, "snd_pcm_open"));
    fn_snd_pcm_set_params_ = reinterpret_cast<snd_pcm_set_params_fn>(dlsym(alsa_handle_, "snd_pcm_set_params"));
    fn_snd_pcm_writei_ = reinterpret_cast<snd_pcm_writei_fn>(dlsym(alsa_handle_, "snd_pcm_writei"));
    fn_snd_pcm_prepare_ = reinterpret_cast<snd_pcm_prepare_fn>(dlsym(alsa_handle_, "snd_pcm_prepare"));
    fn_snd_pcm_close_ = reinterpret_cast<snd_pcm_close_fn>(dlsym(alsa_handle_, "snd_pcm_close"));

    if (!fn_snd_pcm_open_ || !fn_snd_pcm_set_params_ || !fn_snd_pcm_writei_ || !fn_snd_pcm_close_) {
      dlclose(alsa_handle_);
      alsa_handle_ = nullptr;
      return;
    }

    /* SND_PCM_STREAM_PLAYBACK = 0, SND_PCM_FORMAT_S16_LE = 2, SND_PCM_ACCESS_RW_INTERLEAVED = 3 */
    const char *devices[] = {"default", "plughw:0,0", "hw:0,0", nullptr};
    for (int i = 0; devices[i]; ++i) {
      if (fn_snd_pcm_open_(&alsa_pcm_, devices[i], 0, 0) == 0) {
        if (fn_snd_pcm_set_params_(alsa_pcm_, 2, 3, 2, static_cast<unsigned int>(kSampleRate), 1, 50000) == 0) {
          return;
        }
        fn_snd_pcm_close_(alsa_pcm_);
        alsa_pcm_ = nullptr;
      }
    }
  }

  std::vector<float> synthesize_percussive_tap(float freq_hz, float dur_sec, float gain) {
    int n = static_cast<int>(kSampleRate * dur_sec);
    std::vector<float> mono(static_cast<size_t>(n), 0.0f);
    for (int i = 0; i < n; ++i) {
      float t = static_cast<float>(i) / static_cast<float>(kSampleRate);
      float env = std::exp(-t * 42.0f);
      mono[static_cast<size_t>(i)] = std::sin(6.2831853f * freq_hz * t) * env * gain;
    }
    return mono;
  }

  void play_async_buffer(std::vector<float> mono) {
    if (!alsa_pcm_ || mono.empty()) return;
    std::thread([this, buf = std::move(mono)]() {
      std::vector<int16_t> stereo(buf.size() * 2);
      for (size_t i = 0; i < buf.size(); ++i) {
        /* Transparent -1.5 dB headroom limiter */
        float s = buf[i];
        if (s > 0.84f) s = 0.84f;
        if (s < -0.84f) s = -0.84f;
        int16_t sample = static_cast<int16_t>(s * 32767.0f);
        stereo[i * 2] = sample;
        stereo[i * 2 + 1] = sample;
      }
      std::lock_guard<std::mutex> lock(alsa_mutex_);
      if (!alsa_pcm_ || !fn_snd_pcm_writei_) return;
      long written = fn_snd_pcm_writei_(alsa_pcm_, stereo.data(), static_cast<unsigned long>(buf.size()));
      if (written < 0 && fn_snd_pcm_prepare_) {
        fn_snd_pcm_prepare_(alsa_pcm_);
        fn_snd_pcm_writei_(alsa_pcm_, stereo.data(), static_cast<unsigned long>(buf.size()));
      }
    }).detach();
  }
};

}  // namespace pra_iso

#endif /* PRA_ISO_AUDIO_H */
