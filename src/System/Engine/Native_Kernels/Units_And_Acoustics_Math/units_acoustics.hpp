/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (C++20 Header)
 */
#pragma once

namespace pra::engine::units {

inline constexpr double kFtToMeters = 0.3048;
inline constexpr double kLbToKg = 0.45359237;
inline constexpr double kKelvinOffset = 273.15;
inline constexpr double kStdAtmPa = 101325.0;

struct RoomGeometry {
    double lengthFt = 0.0, widthFt = 0.0, heightFt = 0.0;
    double volumeM3 = 0.0, surfaceAreaM2 = 0.0, meanFreePathM = 0.0;
    double axialModeXHz = 0.0, axialModeYHz = 0.0, axialModeZHz = 0.0;
    double schroederFreqHz = 0.0;
};

[[nodiscard]] double ftToM(double ft) noexcept;
[[nodiscard]] double mToFt(double m) noexcept;
[[nodiscard]] double lbToKg(double lb) noexcept;
[[nodiscard]] double fToC(double tempF) noexcept;
[[nodiscard]] double cToF(double tempC) noexcept;
[[nodiscard]] double speedOfSoundMps(double tempC, double relHumidity0To1 = 0.45) noexcept;
[[nodiscard]] double airDensityKgM3(double tempC, double pressurePa = kStdAtmPa) noexcept;
[[nodiscard]] double hzToMidi(double hz) noexcept;
[[nodiscard]] double midiToHz(double midi) noexcept;
[[nodiscard]] double normalizeDegrees360(double deg) noexcept;
[[nodiscard]] double shortestAngleDeltaDeg(double fromDeg, double toDeg) noexcept;
[[nodiscard]] int bearingTo8WayIndex(double degCwFromNorth) noexcept;
[[nodiscard]] RoomGeometry computeRoomGeometry(double lengthFt, double widthFt, double heightFt,
                                               double tempC, double rt60Sec) noexcept;

} // namespace pra::engine::units
