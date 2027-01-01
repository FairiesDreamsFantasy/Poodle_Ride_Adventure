/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native Linux Hardware Anti-Spike RAM Guard
 * Version 0.9.9.9.3
 *
 * Probes real Linux /proc/cpuinfo, /proc/meminfo, and sysconf(_SC_NPROCESSORS_ONLN)
 * to compute a deterministic V8 heap ceiling (256..512 MB) for Chromium-family
 * app windows without starving low-RAM Linux Mint MATE, LMDE, Debian, or
 * Raspberry Pi systems.
 */
#ifndef PRA_HARDWARE_GUARD_H
#define PRA_HARDWARE_GUARD_H

#include <cstdint>
#include <fstream>
#include <sstream>
#include <string>
#include <unistd.h>

namespace pra {

struct HardwareProfile {
  long cpuCores = 1;
  std::string cpuModel = "Unknown Linux CPU";
  uint64_t memTotalKB = 0;
  uint64_t memAvailableKB = 0;
  uint64_t memTotalMB = 0;
  uint64_t memAvailableMB = 0;
  uint64_t safeHeapCapMB = 384;
};

inline HardwareProfile probeLinuxHardware() {
  HardwareProfile hw;

  long ncpu = sysconf(_SC_NPROCESSORS_ONLN);
  if (ncpu > 0) {
    hw.cpuCores = ncpu;
  }

  {
    std::ifstream cpu("/proc/cpuinfo");
    std::string line;
    while (std::getline(cpu, line)) {
      if (line.rfind("model name", 0) == 0 ||
          line.rfind("Model", 0) == 0 ||
          line.rfind("Hardware", 0) == 0) {
        size_t colon = line.find(':');
        if (colon != std::string::npos) {
          std::string val = line.substr(colon + 1);
          size_t first = val.find_first_not_of(" \t");
          if (first != std::string::npos) {
            hw.cpuModel = val.substr(first);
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
        if (iss >> kb) hw.memTotalKB = kb;
      } else if (line.rfind("MemAvailable:", 0) == 0) {
        std::istringstream iss(line.substr(13));
        uint64_t kb = 0;
        if (iss >> kb) hw.memAvailableKB = kb;
      }
    }
  }

  hw.memTotalMB = hw.memTotalKB / 1024ULL;
  hw.memAvailableMB = hw.memAvailableKB / 1024ULL;

  // Compute safe anti-spike V8 heap cap: ~25% of available RAM, clamped to [256, 512] MB.
  uint64_t basisMB = (hw.memAvailableMB > 0) ? hw.memAvailableMB : hw.memTotalMB;
  if (basisMB > 0) {
    uint64_t quarter = basisMB / 4ULL;
    if (quarter < 256ULL) {
      hw.safeHeapCapMB = 256ULL;
    } else if (quarter > 512ULL) {
      hw.safeHeapCapMB = 512ULL;
    } else {
      hw.safeHeapCapMB = quarter;
    }
  } else {
    hw.safeHeapCapMB = 384ULL;
  }

  return hw;
}

}  // namespace pra

#endif  // PRA_HARDWARE_GUARD_H
