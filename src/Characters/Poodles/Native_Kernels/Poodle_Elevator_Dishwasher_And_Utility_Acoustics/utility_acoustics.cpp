/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "utility_acoustics.hpp"

#include <cmath>

namespace pra::poodles::utility {

ElevatorAcousticSnapshot RastaManorUtilitySolver::evaluateElevator(
    PraPdlElevatorPhase phase,
    int currentFloor,
    int targetFloor,
    double doorProgress01,
    double motionProgress01,
    double poodleMassKg,
    double distanceFromNeFt
) noexcept {
    PraPdlElevatorAcousticParams params{
        phase,
        currentFloor,
        targetFloor,
        doorProgress01,
        motionProgress01,
        poodleMassKg,
        distanceFromNeFt
    };
    PraPdlElevatorAcousticFrame raw = pra_pdl_util_eval_elevator(&params);
    return ElevatorAcousticSnapshot{
        raw.aperture_ft,
        raw.left_leaf_offset_ft,
        raw.right_leaf_offset_ft,
        raw.beep_freq_hz,
        raw.beep_gain,
        raw.hum_base_hz,
        raw.hum_harmonic_hz,
        raw.hum_gain,
        raw.cabin_floor_load_n,
        raw.steel_doors_locked,
        raw.level0_origin_preserved
    };
}

DishwasherAcousticSnapshot RastaManorUtilitySolver::evaluateDishwasherPipes(
    PraPdlHotWaterValveState valve,
    double insulationK,
    double ambientTempC,
    double supplyTempC,
    double flowRateLpm,
    int activeWashersNorthWall,
    double distanceToNorthWallFt
) noexcept {
    PraPdlDishwasherPipeState state{
        valve,
        insulationK,
        ambientTempC,
        supplyTempC,
        flowRateLpm,
        activeWashersNorthWall,
        distanceToNorthWallFt
    };
    PraPdlDishwasherAcousticOutput raw = pra_pdl_util_eval_dishwasher_pipes(&state);
    return DishwasherAcousticSnapshot{
        raw.effective_water_temp_c,
        raw.pipe_heat_loss_w,
        raw.wash_rumble_hz,
        raw.wash_spl_db,
        raw.valve_badge_on_flag >= 0.5,
        raw.poodle_ear_attenuation,
        raw.north_wall_clearance_safe,
        raw.sky_ramp_width_preserved
    };
}

bool RastaManorUtilitySolver::verifyLevel0Invariants(
    int startingLevelId,
    double skyRampWidthFt,
    PraPdlHotWaterValveState defaultValve
) noexcept {
    return pra_pdl_util_verify_level0_invariants(startingLevelId, skyRampWidthFt, defaultValve);
}

std::array<double, 4> RastaManorUtilitySolver::synthesizeCabinHarmonics(
    const ElevatorAcousticSnapshot& frame
) noexcept {
    double f0 = frame.hum_base_hz;
    double g0 = frame.hum_gain;
    return {
        f0 * 1.0,
        g0 * 1.0,
        f0 * 2.0,
        g0 * 0.45
    };
}

} // namespace pra::poodles::utility
