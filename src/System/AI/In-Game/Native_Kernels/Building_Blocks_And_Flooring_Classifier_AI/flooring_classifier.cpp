// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (C++20 Implementation)

#include "flooring_classifier.hpp"

#include <cmath>
#include <limits>

namespace pra::ai::flooring {

bool FlooringClassifier::add_zone(const FloorZone& zone) {
    if (zone.max_x < zone.min_x || zone.max_y < zone.min_y) {
        return false;
    }
    zones_.push_back(zone);
    return true;
}

FloorClassification FlooringClassifier::classify(double x, double y) const noexcept {
    FloorClassification out{};
    bool found = false;
    std::int32_t best_prio = std::numeric_limits<std::int32_t>::min();

    for (const auto& z : zones_) {
        if (x >= z.min_x && x <= z.max_x && y >= z.min_y && y <= z.max_y) {
            if (!found || z.layer_priority >= best_prio) {
                found = true;
                best_prio = z.layer_priority;
                out.material = z.material;
                out.is_outdoor = z.is_outdoor;
            }
        }
    }
    return out;
}

bool FlooringClassifier::audit_tearoom_door(double door_width_ft) noexcept {
    return door_width_ft >= kTeaRoomDoorMinFt && door_width_ft <= kTeaRoomDoorMaxFt;
}

bool FlooringClassifier::audit_tearoom_tables(const std::vector<TeaRoomTable>& tables) noexcept {
    const double path_min_y = kTeaRoomPathY - kTeaRoomPathHalfW;
    const double path_max_y = kTeaRoomPathY + kTeaRoomPathHalfW;
    for (const auto& t : tables) {
        const double t_min_y = t.center_y - std::fabs(t.half_depth);
        const double t_max_y = t.center_y + std::fabs(t.half_depth);
        if (t_max_y > path_min_y && t_min_y < path_max_y) {
            return false;
        }
    }
    return true;
}

bool FlooringClassifier::audit_dishwasher_room(const DishwasherRoomSpec& spec) noexcept {
    return spec.unit_count > 0U
        && spec.insulated_pipes_connected >= spec.unit_count
        && spec.red_valve_present
        && spec.valve_is_on;
}

FloorMaterial FlooringClassifier::infer_biome_material(BiomeKind biome,
                                                       double elevation_ft,
                                                       double moisture_01,
                                                       bool on_bridge) noexcept {
    if (on_bridge) {
        return FloorMaterial::BridgePlank;
    }
    switch (biome) {
        case BiomeKind::ManorIndoor:
            return elevation_ft >= 12.0 ? FloorMaterial::MarblePolished : FloorMaterial::HardwoodOak;
        case BiomeKind::Botanical:
            return moisture_01 > 0.65 ? FloorMaterial::PackedDirt : FloorMaterial::ShortGrass;
        case BiomeKind::Coastal:
            return elevation_ft < 6.0 ? FloorMaterial::Sand : FloorMaterial::Cobblestone;
        case BiomeKind::HighlandStone:
            return elevation_ft > 30.0 ? FloorMaterial::Cobblestone : FloorMaterial::Gravel;
        case BiomeKind::AlpineWinter:
            return moisture_01 > 0.72 ? FloorMaterial::Ice : FloorMaterial::Snow;
        case BiomeKind::ForestTrail:
            return moisture_01 > 0.55 ? FloorMaterial::PackedDirt : FloorMaterial::Gravel;
    }
    return FloorMaterial::Unknown;
}

} // namespace pra::ai::flooring
