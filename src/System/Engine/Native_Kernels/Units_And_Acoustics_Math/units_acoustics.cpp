/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (C++20)
 */
#include "units_acoustics.hpp"
#include <algorithm>
#include <cmath>

namespace pra::engine::units {

namespace { double safe(double v) noexcept { return std::isfinite(v) ? v : 0.0; } }

double ftToM(double ft) noexcept { return safe(ft) * kFtToMeters; }
double mToFt(double m) noexcept { return safe(m) / kFtToMeters; }
double lbToKg(double lb) noexcept { return safe(lb) * kLbToKg; }
double fToC(double tempF) noexcept { return (safe(tempF) - 32.0) * (5.0 / 9.0); }
double cToF(double tempC) noexcept { return safe(tempC) * (9.0 / 5.0) + 32.0; }

double speedOfSoundMps(double tempC, double relHumidity0To1) noexcept {
    const double tc = std::clamp(safe(tempC), -40.0, 60.0);
    const double rh = std::clamp(safe(relHumidity0To1), 0.0, 1.0);
    const double cDry = 331.3 * std::sqrt(1.0 + tc / kKelvinOffset);
    const double pSat = 610.94 * std::exp((17.625 * tc) / (tc + 243.04));
    return cDry * (1.0 + 0.16 * (rh * pSat / kStdAtmPa));
}

double airDensityKgM3(double tempC, double pressurePa) noexcept {
    const double tk = std::clamp(safe(tempC) + kKelvinOffset, 200.0, 350.0);
    const double p = (std::isfinite(pressurePa) && pressurePa > 10000.0) ? pressurePa : kStdAtmPa;
    return p / (287.058 * tk);
}

double hzToMidi(double hz) noexcept {
    return (std::isfinite(hz) && hz > 0.0) ? (69.0 + 12.0 * std::log2(hz / 440.0)) : 0.0;
}

double midiToHz(double midi) noexcept {
    return 440.0 * std::pow(2.0, (std::clamp(safe(midi), 0.0, 140.0) - 69.0) / 12.0);
}

double normalizeDegrees360(double deg) noexcept {
    double d = std::fmod(safe(deg), 360.0);
    if (d < 0.0) d += 360.0;
    return d;
}

double shortestAngleDeltaDeg(double fromDeg, double toDeg) noexcept {
    double diff = std::fmod(safe(toDeg) - safe(fromDeg) + 540.0, 360.0) - 180.0;
    return (diff < -180.0) ? (diff + 360.0) : diff;
}

int bearingTo8WayIndex(double degCwFromNorth) noexcept {
    return static_cast<int>(std::floor((normalizeDegrees360(degCwFromNorth) + 22.5) / 45.0)) & 7;
}

RoomGeometry computeRoomGeometry(double lengthFt, double widthFt, double heightFt,
                                 double tempC, double rt60Sec) noexcept {
    const double lf = std::clamp(safe(lengthFt), 1.0, 5000.0);
    const double wf = std::clamp(safe(widthFt), 1.0, 5000.0);
    const double hf = std::clamp(safe(heightFt), 1.0, 500.0);
    const double lm = ftToM(lf), wm = ftToM(wf), hm = ftToM(hf);
    const double vol = lm * wm * hm;
    const double area = 2.0 * (lm * wm + lm * hm + wm * hm);
    const double c = speedOfSoundMps(tempC, 0.45);
    const double rt = std::clamp(safe(rt60Sec), 0.05, 15.0);
    return RoomGeometry{
        lf, wf, hf, vol, area, (4.0 * vol) / area,
        c / (2.0 * lm), c / (2.0 * wm), c / (2.0 * hm), 2000.0 * std::sqrt(rt / vol)
    };
}

} // namespace pra::engine::units
