/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_UTILITY_ACOUSTICS_HPP
#define PRA_PDL_UTILITY_ACOUSTICS_HPP

#include "utility_acoustics.h"
#include <array>

namespace pra::poodles::utility {

struct ElevatorAcousticSnapshot {
    double aperture_ft;
    double left_leaf_offset_ft;
    double right_leaf_offset_ft;
    double beep_freq_hz;
    double beep_gain;
    double hum_base_hz;
    double hum_harmonic_hz;
    double hum_gain;
    double cabin_floor_load_n;
    bool steel_doors_locked;
    bool level0_origin_preserved;
};

struct DishwasherAcousticSnapshot {
    double effective_water_temp_c;
    double pipe_heat_loss_w;
    double wash_rumble_hz;
    double wash_spl_db;
    bool hot_water_badge_on;
    double poodle_ear_attenuation;
    bool north_wall_clearance_safe;
    bool sky_ramp_width_preserved;
};

class RastaManorUtilitySolver final {
public:
    static constexpr double kSkyRampWidthFt = PRA_PDL_UTIL_SKY_RAMP_WIDTH_FT;
    static constexpr double kMaxDoorApertureFt = PRA_PDL_UTIL_MAX_DOORS_APERTURE_FT;

    static ElevatorAcousticSnapshot evaluateElevator(
        PraPdlElevatorPhase phase,
        int currentFloor,
        int targetFloor,
        double doorProgress01,
        double motionProgress01,
        double poodleMassKg,
        double distanceFromNeFt
    ) noexcept;

    static DishwasherAcousticSnapshot evaluateDishwasherPipes(
        PraPdlHotWaterValveState valve,
        double insulationK,
        double ambientTempC,
        double supplyTempC,
        double flowRateLpm,
        int activeWashersNorthWall,
        double distanceToNorthWallFt
    ) noexcept;

    static bool verifyLevel0Invariants(
        int startingLevelId,
        double skyRampWidthFt,
        PraPdlHotWaterValveState defaultValve
    ) noexcept;

    static std::array<double, 4> synthesizeCabinHarmonics(
        const ElevatorAcousticSnapshot& frame
    ) noexcept;
};

} // namespace pra::poodles::utility

#endif // PRA_PDL_UTILITY_ACOUSTICS_HPP
