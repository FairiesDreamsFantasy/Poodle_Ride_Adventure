/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Building_Blocks_And_Flooring_Classifier_AI
 */

#include "flooring_classifier.h"

#include <math.h>
#include <string.h>

void pra_ai_floor_init(pra_ai_floor_classifier_t *clf) {
    if (clf == NULL) {
        return;
    }
    memset(clf, 0, sizeof(*clf));
}

int pra_ai_floor_add_zone(pra_ai_floor_classifier_t *clf, const pra_ai_floor_zone_t *zone) {
    if (clf == NULL || zone == NULL || clf->zone_count >= PRA_AI_FLOOR_MAX_ZONES) {
        return -1;
    }
    if (zone->max_x < zone->min_x || zone->max_y < zone->min_y) {
        return -2;
    }
    clf->zones[clf->zone_count] = *zone;
    clf->zone_count += 1U;
    return 0;
}

pra_ai_floor_material_t pra_ai_floor_classify(const pra_ai_floor_classifier_t *clf,
                                              double x,
                                              double y,
                                              uint8_t *out_is_outdoor) {
    if (out_is_outdoor != NULL) {
        *out_is_outdoor = 0U;
    }
    if (clf == NULL || clf->zone_count == 0U) {
        return PRA_MAT_UNKNOWN;
    }

    int found = 0;
    int32_t best_prio = INT32_MIN;
    pra_ai_floor_material_t best_mat = PRA_MAT_UNKNOWN;
    uint8_t best_outdoor = 0U;

    for (size_t i = 0U; i < clf->zone_count; ++i) {
        const pra_ai_floor_zone_t *z = &clf->zones[i];
        if (x >= z->min_x && x <= z->max_x && y >= z->min_y && y <= z->max_y) {
            if (!found || z->layer_priority >= best_prio) {
                found = 1;
                best_prio = z->layer_priority;
                best_mat = z->material;
                best_outdoor = z->is_outdoor;
            }
        }
    }

    if (out_is_outdoor != NULL) {
        *out_is_outdoor = best_outdoor;
    }
    return best_mat;
}

int pra_ai_floor_audit_tearoom_door(double door_width_ft) {
    return (door_width_ft >= PRA_AI_FLOOR_TEAROOM_DOOR_MIN_FT &&
            door_width_ft <= PRA_AI_FLOOR_TEAROOM_DOOR_MAX_FT)
               ? 1
               : 0;
}

int pra_ai_floor_audit_tearoom_tables(const pra_ai_floor_tearoom_table_t *tables, size_t count) {
    if (tables == NULL && count > 0U) {
        return 0;
    }
    double path_min_y = PRA_AI_FLOOR_TEAROOM_PATH_Y - PRA_AI_FLOOR_TEAROOM_PATH_HALF_W;
    double path_max_y = PRA_AI_FLOOR_TEAROOM_PATH_Y + PRA_AI_FLOOR_TEAROOM_PATH_HALF_W;

    for (size_t i = 0U; i < count; ++i) {
        double t_min_y = tables[i].center_y - fabs(tables[i].half_depth);
        double t_max_y = tables[i].center_y + fabs(tables[i].half_depth);
        /* Fail if any table overlaps the protected Y=200 travel path */
        if (t_max_y > path_min_y && t_min_y < path_max_y) {
            return 0;
        }
    }
    return 1;
}

int pra_ai_floor_audit_dishwasher_room(const pra_ai_floor_dishwasher_spec_t *spec) {
    if (spec == NULL) {
        return 0;
    }
    if (spec->unit_count == 0U) {
        return 0;
    }
    if (spec->insulated_pipes_connected < spec->unit_count) {
        return 0;
    }
    if (spec->red_valve_present == 0U || spec->valve_is_on == 0U) {
        return 0;
    }
    return 1;
}

pra_ai_floor_material_t pra_ai_floor_infer_biome_material(pra_ai_floor_biome_t biome,
                                                          double elevation_ft,
                                                          double moisture_01,
                                                          uint8_t on_bridge) {
    if (on_bridge != 0U) {
        return PRA_MAT_BRIDGE_PLANK;
    }
    switch (biome) {
        case PRA_BIOME_MANOR_INDOOR:
            return (elevation_ft >= 12.0) ? PRA_MAT_MARBLE_POLISHED : PRA_MAT_HARDWOOD_OAK;
        case PRA_BIOME_BOTANICAL:
            return (moisture_01 > 0.65) ? PRA_MAT_PACKED_DIRT : PRA_MAT_SHORT_GRASS;
        case PRA_BIOME_COASTAL:
            return (elevation_ft < 6.0) ? PRA_MAT_SAND : PRA_MAT_COBBLESTONE;
        case PRA_BIOME_HIGHLAND_STONE:
            return (elevation_ft > 30.0) ? PRA_MAT_COBBLESTONE : PRA_MAT_GRAVEL;
        case PRA_BIOME_ALPINE_WINTER:
            return (moisture_01 > 0.72) ? PRA_MAT_ICE : PRA_MAT_SNOW;
        case PRA_BIOME_FOREST_TRAIL:
            return (moisture_01 > 0.55) ? PRA_MAT_PACKED_DIRT : PRA_MAT_GRAVEL;
        default:
            return PRA_MAT_UNKNOWN;
    }
}
