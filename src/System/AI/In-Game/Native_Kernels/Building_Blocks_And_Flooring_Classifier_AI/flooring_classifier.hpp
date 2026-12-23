// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (C++20 Header)

#ifndef PRA_AI_FLOOR_HPP
#define PRA_AI_FLOOR_HPP

#include <cstdint>
#include <vector>

namespace pra::ai::flooring {

enum class FloorMaterial : std::uint8_t {
    Unknown = 0, HardwoodOak = 1, MarblePolished = 2, CeramicTile = 3,
    PlushCarpet = 4, WovenRug = 5, ElevatorSteel = 6, GlassSkyRamp = 7,
    Linoleum = 8, ShortGrass = 9, PackedDirt = 10, Gravel = 11,
    Sand = 12, Cobblestone = 13, WoodPorch = 14, BridgePlank = 15,
    Snow = 16, Ice = 17
};

enum class BiomeKind : std::uint8_t {
    ManorIndoor = 0, Botanical = 1, Coastal = 2,
    HighlandStone = 3, AlpineWinter = 4, ForestTrail = 5
};

struct FloorZone {
    std::uint32_t zone_id{0};
    double min_x{0.0};
    double min_y{0.0};
    double max_x{0.0};
    double max_y{0.0};
    std::int32_t layer_priority{0};
    FloorMaterial material{FloorMaterial::Unknown};
    bool is_outdoor{false};
};

struct FloorClassification {
    FloorMaterial material{FloorMaterial::Unknown};
    bool is_outdoor{false};
};

struct TeaRoomTable {
    double center_x{0.0};
    double center_y{0.0};
    double half_width{4.0};
    double half_depth{4.0};
};

struct DishwasherRoomSpec {
    std::uint32_t unit_count{0};
    std::uint32_t insulated_pipes_connected{0};
    bool red_valve_present{false};
    bool valve_is_on{false};
};

class FlooringClassifier {
public:
    static constexpr double kTeaRoomDoorMinFt = 30.0;
    static constexpr double kTeaRoomDoorMaxFt = 40.0;
    static constexpr double kTeaRoomPathY = 200.0;
    static constexpr double kTeaRoomPathHalfW = 14.0;

    bool add_zone(const FloorZone& zone);
    [[nodiscard]] FloorClassification classify(double x, double y) const noexcept;

    [[nodiscard]] static bool audit_tearoom_door(double door_width_ft) noexcept;
    [[nodiscard]] static bool audit_tearoom_tables(const std::vector<TeaRoomTable>& tables) noexcept;
    [[nodiscard]] static bool audit_dishwasher_room(const DishwasherRoomSpec& spec) noexcept;
    [[nodiscard]] static FloorMaterial infer_biome_material(BiomeKind biome,
                                                            double elevation_ft,
                                                            double moisture_01,
                                                            bool on_bridge) noexcept;

private:
    std::vector<FloorZone> zones_;
};

} // namespace pra::ai::flooring

#endif // PRA_AI_FLOOR_HPP
