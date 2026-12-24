/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (C++20 Header)
 */
#ifndef PRA_AI_MANOR_FACILITY_HPP
#define PRA_AI_MANOR_FACILITY_HPP

#include <cstdint>

namespace pra::ai::manor {

enum class ElevatorState : std::uint8_t {
    IdleClosed = 0,
    Opening = 1,
    OpenHold = 2,
    Closing = 3,
    Moving = 4
};

enum class ManorZone : std::uint8_t {
    Foyer = 0,
    SkyRamp = 1,
    DishwasherRoom = 2,
    TeaRoom = 3,
    RuggedPlayField = 4,
    SimulatedGarden = 5,
    LobbyElevator = 6
};

struct PlumbingConfig {
    bool red_valve_on{true};
    double supply_temp_c{60.0};
    double ambient_temp_c{21.0};
    double pipe_length_ft{24.0};
    double insulation_r_value{4.0};
    std::uint32_t active_dishwashers{3u};
    double supply_pressure_psi{55.0};
};

struct PlumbingReport {
    bool valve_renders_on{false};
    double delivered_temp_c{21.0};
    double thermal_loss_c{0.0};
    double flow_per_unit_gpm{0.0};
    double total_flow_gpm{0.0};
    bool pressure_safe{true};
    bool thermal_efficient{false};
};

struct ManorIntegrity {
    bool starting_level_is_zero{false};
    bool sky_ramp_exact_width{false};
    bool elevator_in_ne_quadrant{false};
    bool dishwasher_valve_on{false};
    bool all_protected_crafts_valid{false};
};

class RastaManorFacilityAI {
public:
    static constexpr int kStartLevelId = 0;
    static constexpr double kSkyRampWidthFt = 19.5;
    static constexpr int kMinFloor = 0;
    static constexpr int kMaxFloor = 5;
    static constexpr double kFloorHeightFt = 14.0;

    explicit RastaManorFacilityAI(int initial_floor = 0) noexcept;

    bool call_elevator(int requested_floor) noexcept;
    void step_elevator(double dt_sec) noexcept;

    [[nodiscard]] ElevatorState state() const noexcept { return state_; }
    [[nodiscard]] int current_floor() const noexcept { return current_floor_; }
    [[nodiscard]] int target_floor() const noexcept { return target_floor_; }
    [[nodiscard]] double altitude_ft() const noexcept { return altitude_ft_; }
    [[nodiscard]] double door_open_ratio() const noexcept { return door_open_ratio_; }
    [[nodiscard]] bool emit_floor_beep() const noexcept { return emit_floor_beep_; }
    [[nodiscard]] double beep_freq_hz() const noexcept { return beep_freq_hz_; }
    [[nodiscard]] double motor_hum_gain() const noexcept { return motor_hum_gain_; }
    [[nodiscard]] double motor_hum_freq_hz() const noexcept { return motor_hum_freq_hz_; }

    [[nodiscard]] static bool is_ne_corner(double x_ft, double y_ft, double lobby_w_ft, double lobby_h_ft) noexcept;
    [[nodiscard]] static PlumbingReport evaluate_dishwasher_pipes(const PlumbingConfig& cfg) noexcept;
    [[nodiscard]] static bool zone_is_outdoor(ManorZone zone) noexcept;
    [[nodiscard]] static ManorIntegrity audit_level0(
        int configured_start_level,
        double sky_ramp_width_ft,
        double elevator_x_ft,
        double elevator_y_ft,
        double lobby_w_ft,
        double lobby_h_ft,
        bool dishwasher_red_valve_on
    ) noexcept;

private:
    ElevatorState state_{ElevatorState::IdleClosed};
    int current_floor_{0};
    int target_floor_{0};
    double altitude_ft_{0.0};
    double velocity_ft_s_{0.0};
    double door_open_ratio_{0.0};
    double hold_timer_sec_{0.0};
    bool emit_floor_beep_{false};
    double beep_freq_hz_{880.0};
    double motor_hum_gain_{0.0};
    double motor_hum_freq_hz_{60.0};
};

}  // namespace pra::ai::manor

#endif  // PRA_AI_MANOR_FACILITY_HPP
