// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (C++20 Header)

#ifndef PRA_AI_LAND_HPP
#define PRA_AI_LAND_HPP

#include <array>
#include <cstdint>
#include <optional>

namespace pra::ai::landing {

enum class SurfaceId : std::uint8_t {
    HardwoodOak = 0, HardwoodCedar = 1, MarblePolished = 2, TravertineStone = 3,
    CeramicTile = 4, PorcelainGlazed = 5, PlushCarpet = 6, WovenRug = 7,
    ConcreteSmooth = 8, ConcreteBrushed = 9, SlateDry = 10, SlateWet = 11,
    SteelDeck = 12, ElevatorSteel = 13, GlassSkyRamp = 14, LinoleumKitchen = 15,
    ShortGrass = 16, TallMeadowGrass = 17, PackedDirt = 18, LooseSoil = 19,
    FineGravel = 20, CoarseGravel = 21, DrySand = 22, WetSand = 23,
    Cobblestone = 24, BrickPaver = 25, WoodPorchHollow = 26, WoodBridgePlank = 27,
    AutumnLeaves = 28, PowderSnow = 29, IceSheet = 30, GardenMulch = 31
};

struct SurfaceSpec {
    SurfaceId id;
    double impedance_mrayl;
    double restitution;
    double friction_mu;
    double granular_factor;
    double hollow_q;
    double modal_freq_hz;
    bool is_outdoor;
};

struct LandingInput {
    SurfaceId surface{SurfaceId::HardwoodOak};
    double vertical_speed_fps{12.0};
    double horizontal_speed_fps{0.0};
    double poodle_mass_lb{52.0};
    double rider_mass_lb{68.0};
    bool is_running_jump{false};
    bool is_babylonian_character{false};
    bool gameplay_paused_or_exiting{false};
};

struct LandingProfile {
    bool allowed{false};
    bool cancelled{false};
    double forelimb_gain{0.0};
    double hindlimb_gain{0.0};
    double hindlimb_delay_ms{0.0};
    double braking_shear_gain{0.0};
    double granular_scatter_gain{0.0};
    std::uint32_t granular_burst_count{0};
    double micro_skid_gain{0.0};
    double micro_skid_ms{0.0};
    double modal_center_hz{0.0};
    double modal_q{1.0};
    double lowpass_cutoff_hz{1000.0};
};

class LandingAcousticsEngine {
public:
    static constexpr double kForeLoadShare = 0.62;
    static constexpr double kHindLoadShare = 0.38;
    static constexpr std::size_t kSurfaceCount = 32U;

    [[nodiscard]] static std::optional<SurfaceSpec> get_surface(SurfaceId id) noexcept;
    [[nodiscard]] static double reflection_coeff(double z_paw_mrayl, double z_surface_mrayl) noexcept;
    [[nodiscard]] static LandingProfile synthesize(const LandingInput& input) noexcept;
    static void cancel_if_paused(LandingProfile& profile, bool paused_or_exiting) noexcept;
};

} // namespace pra::ai::landing

#endif // PRA_AI_LAND_HPP
