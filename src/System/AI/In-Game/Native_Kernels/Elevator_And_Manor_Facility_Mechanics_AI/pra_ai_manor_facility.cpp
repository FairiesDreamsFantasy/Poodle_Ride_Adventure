/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (C++20)
 */
#include "pra_ai_manor_facility.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::manor {

RastaManorFacilityAI::RastaManorFacilityAI(int initial_floor) noexcept {
    current_floor_ = std::clamp(initial_floor, kMinFloor, kMaxFloor);
    target_floor_ = current_floor_;
    altitude_ft_ = static_cast<double>(current_floor_) * kFloorHeightFt;
    beep_freq_hz_ = 880.0 + 55.0 * static_cast<double>(current_floor_);
}

bool RastaManorFacilityAI::call_elevator(int requested_floor) noexcept {
    if (requested_floor < kMinFloor || requested_floor > kMaxFloor) {
        return false;
    }
    target_floor_ = requested_floor;
    if (current_floor_ == requested_floor &&
        (state_ == ElevatorState::IdleClosed || state_ == ElevatorState::Closing)) {
        state_ = ElevatorState::Opening;
    } else if (current_floor_ != requested_floor) {
        if (state_ == ElevatorState::OpenHold || state_ == ElevatorState::Opening) {
            state_ = ElevatorState::Closing;
        } else if (state_ == ElevatorState::IdleClosed) {
            state_ = ElevatorState::Moving;
        }
    }
    return true;
}

void RastaManorFacilityAI::step_elevator(double dt_sec) noexcept {
    if (dt_sec <= 0.0) return;
    constexpr double kDoorSpeed = 0.85;
    constexpr double kHoldDuration = 3.5;
    constexpr double kMaxSpeed = 10.5;
    constexpr double kAccel = 14.0;
    emit_floor_beep_ = false;

    switch (state_) {
        case ElevatorState::IdleClosed:
            velocity_ft_s_ = 0.0;
            motor_hum_gain_ = 0.0;
            if (target_floor_ != current_floor_) state_ = ElevatorState::Moving;
            break;

        case ElevatorState::Opening:
            velocity_ft_s_ = 0.0;
            motor_hum_gain_ = 0.08;
            motor_hum_freq_hz_ = 92.0;
            door_open_ratio_ += kDoorSpeed * dt_sec;
            if (door_open_ratio_ >= 1.0) {
                door_open_ratio_ = 1.0;
                hold_timer_sec_ = kHoldDuration;
                state_ = ElevatorState::OpenHold;
                motor_hum_gain_ = 0.0;
            }
            break;

        case ElevatorState::OpenHold:
            velocity_ft_s_ = 0.0;
            motor_hum_gain_ = 0.0;
            hold_timer_sec_ -= dt_sec;
            if (hold_timer_sec_ <= 0.0 || target_floor_ != current_floor_) {
                hold_timer_sec_ = 0.0;
                state_ = ElevatorState::Closing;
            }
            break;

        case ElevatorState::Closing:
            velocity_ft_s_ = 0.0;
            motor_hum_gain_ = 0.08;
            motor_hum_freq_hz_ = 86.0;
            door_open_ratio_ -= kDoorSpeed * dt_sec;
            if (door_open_ratio_ <= 0.0) {
                door_open_ratio_ = 0.0;
                motor_hum_gain_ = 0.0;
                state_ = (target_floor_ != current_floor_) ? ElevatorState::Moving : ElevatorState::IdleClosed;
            }
            break;

        case ElevatorState::Moving: {
            const double target_alt = static_cast<double>(target_floor_) * kFloorHeightFt;
            const double delta = target_alt - altitude_ft_;
            const double dist = std::abs(delta);
            const double dir = (delta >= 0.0) ? 1.0 : -1.0;

            double speed = std::abs(velocity_ft_s_);
            const double brake_dist = (speed * speed) / (2.0 * kAccel);
            if (dist <= brake_dist + 0.25) {
                speed = std::max(1.2, speed - kAccel * dt_sec);
            } else {
                speed = std::min(kMaxSpeed, speed + kAccel * dt_sec);
            }

            const double step_ft = speed * dt_sec;
            const int prev_floor = static_cast<int>(std::llround(altitude_ft_ / kFloorHeightFt));
            if (step_ft >= dist) {
                altitude_ft_ = target_alt;
                velocity_ft_s_ = 0.0;
                current_floor_ = target_floor_;
                emit_floor_beep_ = true;
                beep_freq_hz_ = 880.0 + 55.0 * static_cast<double>(current_floor_);
                motor_hum_gain_ = 0.0;
                state_ = ElevatorState::Opening;
            } else {
                altitude_ft_ += dir * step_ft;
                velocity_ft_s_ = dir * speed;
                const int new_floor = static_cast<int>(std::llround(altitude_ft_ / kFloorHeightFt));
                if (new_floor != prev_floor) {
                    current_floor_ = std::clamp(new_floor, kMinFloor, kMaxFloor);
                    emit_floor_beep_ = true;
                    beep_freq_hz_ = 740.0 + 45.0 * static_cast<double>(current_floor_);
                }
                motor_hum_gain_ = 0.14 + 0.12 * (speed / kMaxSpeed);
                motor_hum_freq_hz_ = 58.0 + 24.0 * (speed / kMaxSpeed);
            }
            break;
        }
    }
}

bool RastaManorFacilityAI::is_ne_corner(double x_ft, double y_ft, double lobby_w_ft, double lobby_h_ft) noexcept {
    if (lobby_w_ft <= 0.0 || lobby_h_ft <= 0.0) return false;
    return x_ft >= 0.65 * lobby_w_ft && x_ft <= lobby_w_ft && y_ft >= 0.0 && y_ft <= 0.35 * lobby_h_ft;
}

PlumbingReport RastaManorFacilityAI::evaluate_dishwasher_pipes(const PlumbingConfig& cfg) noexcept {
    PlumbingReport rep{};
    rep.valve_renders_on = cfg.red_valve_on;
    const std::uint32_t units = std::min(cfg.active_dishwashers, 8u);
    if (!cfg.red_valve_on) {
        rep.delivered_temp_c = cfg.ambient_temp_c;
        rep.pressure_safe = true;
        return rep;
    }
    const double r_val = std::max(0.5, cfg.insulation_r_value);
    const double len_ft = std::max(0.0, cfg.pipe_length_ft);
    const double pressure = std::max(0.0, cfg.supply_pressure_psi);
    const double delivered = cfg.ambient_temp_c + (cfg.supply_temp_c - cfg.ambient_temp_c) * std::exp(-(0.028 / r_val) * len_ft);
    rep.delivered_temp_c = delivered;
    rep.thermal_loss_c = cfg.supply_temp_c - delivered;

    const double base_gpm = 2.4 * std::sqrt(pressure / 50.0);
    if (units > 0u) {
        rep.flow_per_unit_gpm = std::min(2.2, (base_gpm * 1.85) / (0.85 + static_cast<double>(units)));
        rep.total_flow_gpm = rep.flow_per_unit_gpm * static_cast<double>(units);
    }
    rep.pressure_safe = (pressure >= 35.0 && pressure <= 80.0);
    rep.thermal_efficient = (rep.thermal_loss_c <= 4.5 && delivered >= 52.0);
    return rep;
}

bool RastaManorFacilityAI::zone_is_outdoor(ManorZone zone) noexcept {
    return zone == ManorZone::RuggedPlayField || zone == ManorZone::SimulatedGarden;
}

ManorIntegrity RastaManorFacilityAI::audit_level0(
    int configured_start_level,
    double sky_ramp_width_ft,
    double elevator_x_ft,
    double elevator_y_ft,
    double lobby_w_ft,
    double lobby_h_ft,
    bool dishwasher_red_valve_on
) noexcept {
    ManorIntegrity res{};
    res.starting_level_is_zero = (configured_start_level == kStartLevelId);
    res.sky_ramp_exact_width = (std::abs(sky_ramp_width_ft - kSkyRampWidthFt) <= 1e-6);
    res.elevator_in_ne_quadrant = is_ne_corner(elevator_x_ft, elevator_y_ft, lobby_w_ft, lobby_h_ft);
    res.dishwasher_valve_on = dishwasher_red_valve_on;
    res.all_protected_crafts_valid =
        res.starting_level_is_zero && res.sky_ramp_exact_width &&
        res.elevator_in_ne_quadrant && res.dishwasher_valve_on;
    return res;
}

}  // namespace pra::ai::manor
