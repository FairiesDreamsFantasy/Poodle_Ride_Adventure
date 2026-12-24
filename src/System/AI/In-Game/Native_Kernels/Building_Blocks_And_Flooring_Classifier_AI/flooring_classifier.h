/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Building_Blocks_And_Flooring_Classifier_AI
 */

#ifndef PRA_AI_FLOOR_H
#define PRA_AI_FLOOR_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_FLOOR_MAX_ZONES             64U
#define PRA_AI_FLOOR_TEAROOM_DOOR_MIN_FT   30.0
#define PRA_AI_FLOOR_TEAROOM_DOOR_MAX_FT   40.0
#define PRA_AI_FLOOR_TEAROOM_PATH_Y        200.0
#define PRA_AI_FLOOR_TEAROOM_PATH_HALF_W   14.0

typedef enum pra_ai_floor_material {
    PRA_MAT_UNKNOWN          = 0,
    PRA_MAT_HARDWOOD_OAK     = 1,
    PRA_MAT_MARBLE_POLISHED  = 2,
    PRA_MAT_CERAMIC_TILE     = 3,
    PRA_MAT_PLUSH_CARPET     = 4,
    PRA_MAT_WOVEN_RUG        = 5,
    PRA_MAT_ELEVATOR_STEEL   = 6,
    PRA_MAT_GLASS_SKY_RAMP   = 7,
    PRA_MAT_LINOLEUM         = 8,
    PRA_MAT_SHORT_GRASS      = 9,
    PRA_MAT_PACKED_DIRT      = 10,
    PRA_MAT_GRAVEL           = 11,
    PRA_MAT_SAND             = 12,
    PRA_MAT_COBBLESTONE      = 13,
    PRA_MAT_WOOD_PORCH       = 14,
    PRA_MAT_BRIDGE_PLANK     = 15,
    PRA_MAT_SNOW             = 16,
    PRA_MAT_ICE              = 17
} pra_ai_floor_material_t;

typedef enum pra_ai_floor_biome {
    PRA_BIOME_MANOR_INDOOR   = 0,
    PRA_BIOME_BOTANICAL      = 1,
    PRA_BIOME_COASTAL        = 2,
    PRA_BIOME_HIGHLAND_STONE = 3,
    PRA_BIOME_ALPINE_WINTER  = 4,
    PRA_BIOME_FOREST_TRAIL   = 5
} pra_ai_floor_biome_t;

typedef struct pra_ai_floor_zone {
    uint32_t                zone_id;
    double                  min_x;
    double                  min_y;
    double                  max_x;
    double                  max_y;
    int32_t                 layer_priority;
    pra_ai_floor_material_t material;
    uint8_t                 is_outdoor;
} pra_ai_floor_zone_t;

typedef struct pra_ai_floor_classifier {
    pra_ai_floor_zone_t zones[PRA_AI_FLOOR_MAX_ZONES];
    size_t              zone_count;
} pra_ai_floor_classifier_t;

typedef struct pra_ai_floor_tearoom_table {
    double center_x;
    double center_y;
    double half_width;
    double half_depth;
} pra_ai_floor_tearoom_table_t;

typedef struct pra_ai_floor_dishwasher_spec {
    uint32_t unit_count;
    uint32_t insulated_pipes_connected;
    uint8_t  red_valve_present;
    uint8_t  valve_is_on;
} pra_ai_floor_dishwasher_spec_t;

void pra_ai_floor_init(pra_ai_floor_classifier_t *clf);
int  pra_ai_floor_add_zone(pra_ai_floor_classifier_t *clf, const pra_ai_floor_zone_t *zone);
pra_ai_floor_material_t pra_ai_floor_classify(const pra_ai_floor_classifier_t *clf,
                                              double x,
                                              double y,
                                              uint8_t *out_is_outdoor);

int  pra_ai_floor_audit_tearoom_door(double door_width_ft);
int  pra_ai_floor_audit_tearoom_tables(const pra_ai_floor_tearoom_table_t *tables, size_t count);
int  pra_ai_floor_audit_dishwasher_room(const pra_ai_floor_dishwasher_spec_t *spec);
pra_ai_floor_material_t pra_ai_floor_infer_biome_material(pra_ai_floor_biome_t biome,
                                                          double elevation_ft,
                                                          double moisture_01,
                                                          uint8_t on_bridge);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_FLOOR_H */
