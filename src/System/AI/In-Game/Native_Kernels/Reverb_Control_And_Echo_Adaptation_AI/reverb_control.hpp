// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (C++20 Header)

#ifndef PRA_AI_REVERB_HPP
#define PRA_AI_REVERB_HPP

#include <cstdint>

namespace pra::ai::reverb {

enum class ZoneClass : std::uint8_t {
    EnclosedRoom = 0,
    GrandFoyer = 1,
    PorchOpen = 2,
    ArchwayPortal = 3,
    OutdoorGarden = 4,
    MeditationHall = 5,
    CavernStone = 6
};

enum class CraftedPoodleEcho : std::uint8_t {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3
};

struct RoomGeometry {
    double length_ft{40.0};
    double width_ft{32.0};
    double height_ft{14.0};
    double floor_alpha{0.18};
    double wall_alpha{0.14};
    double ceiling_alpha{0.20};
    double humidity_pct{50.0};
    double open_aperture_ratio{0.05};
    ZoneClass zone_class{ZoneClass::EnclosedRoom};
};

struct ReverbSolution {
    bool dry_bypass{false};
    double volume_m3{0.0};
    double surface_area_m2{0.0};
    double mean_alpha{0.0};
    double rt60_sec{0.0};
    double predelay_ms{0.0};
    double wet_gain{0.0};
    double damping_hz{12000.0};
    double schroeder_hz{0.0};
    double critical_dist_m{1e6};
};

struct BarkEchoPlan {
    bool echo_active{false};
    double primary_delay_ms{150.0};
    double secondary_delay_ms{300.0};
    double primary_gain{0.0};
    double secondary_gain{0.0};
    double feedback_limit{0.0};
};

class ReverbAdaptationEngine {
public:
    static constexpr double kFtToMeters = 0.3048;
    static constexpr double kSpeedOfSoundMs = 343.2;
    static constexpr double kEyringConstant = 0.161;

    [[nodiscard]] static double air_attenuation_m(double humidity_pct) noexcept;
    [[nodiscard]] static bool is_dry_bypass(const RoomGeometry& geom) noexcept;
    [[nodiscard]] static ReverbSolution solve_cavity(const RoomGeometry& geom) noexcept;
    [[nodiscard]] static BarkEchoPlan compute_bark_echo(CraftedPoodleEcho poodle, const ReverbSolution& sol) noexcept;
};

} // namespace pra::ai::reverb

#endif // PRA_AI_REVERB_HPP
