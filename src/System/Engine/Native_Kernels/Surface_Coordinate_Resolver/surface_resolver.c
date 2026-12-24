/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (C11)
 */
#include "surface_resolver.h"
#include <math.h>
#include <string.h>

static const double kSurfaceFrictionMu[PRA_SURFACE_MATERIAL_COUNT] = {
    0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
    0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
    0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
    0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82
};

static const double kSurfaceRestitution[PRA_SURFACE_MATERIAL_COUNT] = {
    0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
    0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
    0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
    0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36
};

double pra_surface_friction_mu(pra_surface_material_t material) {
    int idx = (int)material;
    if (idx < 0 || idx >= PRA_SURFACE_MATERIAL_COUNT) return 0.65;
    return kSurfaceFrictionMu[idx];
}

double pra_surface_restitution_e(pra_surface_material_t material) {
    int idx = (int)material;
    if (idx < 0 || idx >= PRA_SURFACE_MATERIAL_COUNT) return 0.30;
    return kSurfaceRestitution[idx];
}

int pra_surface_is_wet(pra_surface_material_t material) {
    return (material == PRA_SURF_WET_TILE || material == PRA_SURF_WET_MUD ||
            material == PRA_SURF_SHALLOW_WATER || material == PRA_SURF_PUDDLE ||
            material == PRA_SURF_ICE) ? 1 : 0;
}

void pra_surface_map_init(pra_surface_map_t *map) {
    if (!map) return;
    memset(map, 0, sizeof(*map));
    for (int i = 0; i < 16; ++i) {
        map->default_area_material[i] = PRA_SURF_HARDWOOD;
        map->default_area_indoor[i] = 1;
    }
    /* Standard architectural area defaults matching Poodle Ride Adventure blueprints */
    map->default_area_material[0] = PRA_SURF_POLISHED_MARBLE; /* Rasta-Manor Foyer */
    map->default_area_material[1] = PRA_SURF_HARDWOOD;        /* Porter-Manor Foyer */
    map->default_area_material[2] = PRA_SURF_HARDWOOD;        /* Tea Room */
    map->default_area_material[3] = PRA_SURF_PORCELAIN_TILE;  /* Dishwasher Room */
    map->default_area_material[4] = PRA_SURF_PACKED_DIRT;     /* Rugged Play Field */
    map->default_area_indoor[4] = 0;
    map->default_area_material[5] = PRA_SURF_SHORT_GRASS;     /* Simulated Garden */
    map->default_area_indoor[5] = 0;
    map->default_area_material[6] = PRA_SURF_LIMESTONE;       /* Wanda's Warp House */
    map->default_area_material[7] = PRA_SURF_PLUSH_CARPET;    /* StoryBook Decision Zone */
    map->default_area_material[8] = PRA_SURF_SHORT_GRASS;     /* StoryBook Course */
    map->default_area_indoor[8] = 0;
    map->default_area_material[9] = PRA_SURF_COBBLESTONE;     /* Pixel Garden Gallop */
    map->default_area_indoor[9] = 0;
}

void pra_surface_map_set_area_default(pra_surface_map_t *map, int32_t area_id,
                                      pra_surface_material_t material, int32_t indoor_flag) {
    if (!map || area_id < 0 || area_id >= 16) return;
    map->default_area_material[area_id] = material;
    map->default_area_indoor[area_id] = indoor_flag ? 1 : 0;
}

int pra_surface_map_add_rect(pra_surface_map_t *map, int32_t area_id, int32_t priority,
                             pra_surface_material_t material, int32_t indoor_flag,
                             double min_x, double min_y, double max_x, double max_y) {
    if (!map || map->zone_count >= PRA_SURFACE_MAX_ZONES) return -1;
    if (min_x > max_x) { double t = min_x; min_x = max_x; max_x = t; }
    if (min_y > max_y) { double t = min_y; min_y = max_y; max_y = t; }
    pra_surface_zone_t *z = &map->zones[map->zone_count++];
    z->area_id = area_id;
    z->priority = priority;
    z->shape = PRA_SHAPE_RECT;
    z->material = material;
    z->x0 = min_x; z->y0 = min_y; z->x1 = max_x; z->y1 = max_y;
    z->indoor_flag = indoor_flag ? 1 : 0;
    return (int)(map->zone_count - 1);
}

int pra_surface_map_add_circle(pra_surface_map_t *map, int32_t area_id, int32_t priority,
                               pra_surface_material_t material, int32_t indoor_flag,
                               double cx, double cy, double radius) {
    if (!map || map->zone_count >= PRA_SURFACE_MAX_ZONES || radius <= 0.0) return -1;
    pra_surface_zone_t *z = &map->zones[map->zone_count++];
    z->area_id = area_id;
    z->priority = priority;
    z->shape = PRA_SHAPE_CIRCLE;
    z->material = material;
    z->x0 = cx; z->y0 = cy; z->x1 = radius; z->y1 = 0.0;
    z->indoor_flag = indoor_flag ? 1 : 0;
    return (int)(map->zone_count - 1);
}

static int zone_contains(const pra_surface_zone_t *z, double x, double y, double *out_edge_dist) {
    if (z->shape == PRA_SHAPE_RECT) {
        if (x < z->x0 || x > z->x1 || y < z->y0 || y > z->y1) return 0;
        double dl = x - z->x0;
        double dr = z->x1 - x;
        double db = y - z->y0;
        double dt = z->y1 - y;
        double m = dl;
        if (dr < m) m = dr;
        if (db < m) m = db;
        if (dt < m) m = dt;
        *out_edge_dist = m;
        return 1;
    } else {
        double dx = x - z->x0;
        double dy = y - z->y0;
        double dist = sqrt(dx * dx + dy * dy);
        if (dist > z->x1) return 0;
        *out_edge_dist = z->x1 - dist;
        return 1;
    }
}

pra_surface_query_result_t pra_surface_map_resolve(const pra_surface_map_t *map,
                                                   int32_t area_id, double x_ft, double y_ft) {
    pra_surface_query_result_t res;
    memset(&res, 0, sizeof(res));
    res.matched_zone_index = -1;
    res.edge_distance_ft = 1000.0;

    if (!map) {
        res.material = PRA_SURF_HARDWOOD;
        res.indoor_flag = 1;
        res.friction_mu = pra_surface_friction_mu(res.material);
        res.restitution_e = pra_surface_restitution_e(res.material);
        return res;
    }

    int32_t safe_area = (area_id >= 0 && area_id < 16) ? area_id : 0;
    res.material = map->default_area_material[safe_area];
    res.indoor_flag = map->default_area_indoor[safe_area];

    if (isfinite(x_ft) && isfinite(y_ft)) {
        int32_t best_prio = INT32_MIN;
        for (size_t i = 0; i < map->zone_count; ++i) {
            const pra_surface_zone_t *z = &map->zones[i];
            if (z->area_id != area_id) continue;
            if (z->priority < best_prio) continue;
            double ed = 0.0;
            if (zone_contains(z, x_ft, y_ft, &ed)) {
                best_prio = z->priority;
                res.material = z->material;
                res.indoor_flag = z->indoor_flag;
                res.matched_zone_index = (int32_t)i;
                res.edge_distance_ft = ed;
            }
        }
    }

    res.friction_mu = pra_surface_friction_mu(res.material);
    res.restitution_e = pra_surface_restitution_e(res.material);
    return res;
}
