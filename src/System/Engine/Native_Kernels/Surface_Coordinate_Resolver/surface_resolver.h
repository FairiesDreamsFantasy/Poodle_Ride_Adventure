/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_SURFACE_COORDINATE_RESOLVER_H
#define PRA_ENGINE_SURFACE_COORDINATE_RESOLVER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SURFACE_MAX_ZONES 128
#define PRA_SURFACE_MATERIAL_COUNT 32

typedef enum pra_surface_material {
    PRA_SURF_HARDWOOD = 0,
    PRA_SURF_POLISHED_MARBLE = 1,
    PRA_SURF_PORCELAIN_TILE = 2,
    PRA_SURF_PLUSH_CARPET = 3,
    PRA_SURF_AREA_RUG = 4,
    PRA_SURF_LIMESTONE = 5,
    PRA_SURF_WET_TILE = 6,
    PRA_SURF_STEEL_GRATE = 7,
    PRA_SURF_CONCRETE = 8,
    PRA_SURF_DAMP_EARTH = 9,
    PRA_SURF_SHORT_GRASS = 10,
    PRA_SURF_TALL_MEADOW = 11,
    PRA_SURF_GRAVEL = 12,
    PRA_SURF_WET_MUD = 13,
    PRA_SURF_PACKED_DIRT = 14,
    PRA_SURF_FINE_SAND = 15,
    PRA_SURF_COBBLESTONE = 16,
    PRA_SURF_ASPHALT = 17,
    PRA_SURF_TIMBER_DECK = 18,
    PRA_SURF_WOODEN_BRIDGE = 19,
    PRA_SURF_BRICK_PAVER = 20,
    PRA_SURF_SLATE = 21,
    PRA_SURF_SNOW = 22,
    PRA_SURF_ICE = 23,
    PRA_SURF_SHALLOW_WATER = 24,
    PRA_SURF_PUDDLE = 25,
    PRA_SURF_STONE_STEPS = 26,
    PRA_SURF_RUBBER_MAT = 27,
    PRA_SURF_MOSS = 28,
    PRA_SURF_STRAW = 29,
    PRA_SURF_CLAY = 30,
    PRA_SURF_SYNTHETIC_TURF = 31
} pra_surface_material_t;

typedef enum pra_zone_shape {
    PRA_SHAPE_RECT = 0,
    PRA_SHAPE_CIRCLE = 1
} pra_zone_shape_t;

typedef struct pra_surface_zone {
    int32_t area_id;
    int32_t priority;
    pra_zone_shape_t shape;
    pra_surface_material_t material;
    double x0;     /* Rect: min_x; Circle: center_x */
    double y0;     /* Rect: min_y; Circle: center_y */
    double x1;     /* Rect: max_x; Circle: radius */
    double y1;     /* Rect: max_y; Circle: unused */
    int32_t indoor_flag;
} pra_surface_zone_t;

typedef struct pra_surface_query_result {
    pra_surface_material_t material;
    int32_t indoor_flag;
    int32_t matched_zone_index;
    double edge_distance_ft;
    double friction_mu;
    double restitution_e;
} pra_surface_query_result_t;

typedef struct pra_surface_map {
    pra_surface_zone_t zones[PRA_SURFACE_MAX_ZONES];
    size_t zone_count;
    pra_surface_material_t default_area_material[16];
    int32_t default_area_indoor[16];
} pra_surface_map_t;

void pra_surface_map_init(pra_surface_map_t *map);
void pra_surface_map_set_area_default(pra_surface_map_t *map, int32_t area_id,
                                      pra_surface_material_t material, int32_t indoor_flag);
int pra_surface_map_add_rect(pra_surface_map_t *map, int32_t area_id, int32_t priority,
                             pra_surface_material_t material, int32_t indoor_flag,
                             double min_x, double min_y, double max_x, double max_y);
int pra_surface_map_add_circle(pra_surface_map_t *map, int32_t area_id, int32_t priority,
                               pra_surface_material_t material, int32_t indoor_flag,
                               double cx, double cy, double radius);

pra_surface_query_result_t pra_surface_map_resolve(const pra_surface_map_t *map,
                                                   int32_t area_id, double x_ft, double y_ft);

double pra_surface_friction_mu(pra_surface_material_t material);
double pra_surface_restitution_e(pra_surface_material_t material);
int pra_surface_is_wet(pra_surface_material_t material);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_SURFACE_COORDINATE_RESOLVER_H */
