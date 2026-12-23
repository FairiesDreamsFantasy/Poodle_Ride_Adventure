/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_COLLISION_AND_SPATIAL_HASH_H
#define PRA_ENGINE_COLLISION_AND_SPATIAL_HASH_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_COLLISION_MAX_OBSTACLES 256
#define PRA_SPATIAL_HASH_BUCKETS 128
#define PRA_SPATIAL_CELL_SIZE_FT 16.0
#define PRA_TEAROOM_DOOR_MIN_FT 30.0
#define PRA_TEAROOM_DOOR_MAX_FT 40.0
#define PRA_TEAROOM_CORRIDOR_Y_FT 200.0

typedef struct pra_vec2 {
    double x;
    double y;
} pra_vec2_t;

typedef struct pra_aabb {
    double min_x;
    double min_y;
    double max_x;
    double max_y;
    uint32_t id;
    uint32_t flags;
} pra_aabb_t;

typedef struct pra_obb {
    double cx;
    double cy;
    double half_w;
    double half_h;
    double angle_rad;
} pra_obb_t;

typedef struct pra_contact {
    int32_t hit;
    double penetration;
    double nx;
    double ny;
    double mtv_x;
    double mtv_y;
    double toi;
} pra_contact_t;

typedef struct pra_spatial_bucket {
    uint16_t indices[32];
    uint16_t count;
} pra_spatial_bucket_t;

typedef struct pra_spatial_hash {
    double cell_size_ft;
    pra_aabb_t obstacles[PRA_COLLISION_MAX_OBSTACLES];
    size_t obstacle_count;
    pra_spatial_bucket_t buckets[PRA_SPATIAL_HASH_BUCKETS];
} pra_spatial_hash_t;

typedef struct pra_tearoom_audit {
    int32_t east_door_valid;
    int32_t south_door_valid;
    int32_t y200_path_clear;
    int32_t blocking_obstacle_id;
} pra_tearoom_audit_t;

pra_contact_t pra_circle_vs_aabb(double cx, double cy, double radius, const pra_aabb_t *box);
pra_contact_t pra_circle_vs_obb(double cx, double cy, double radius, const pra_obb_t *obb);
pra_contact_t pra_swept_circle_vs_segment(double cx, double cy, double vx, double vy, double radius,
                                          double ax, double ay, double bx, double by);

void pra_spatial_hash_init(pra_spatial_hash_t *grid, double cell_size_ft);
int pra_spatial_hash_insert(pra_spatial_hash_t *grid, const pra_aabb_t *box);
size_t pra_spatial_hash_query(const pra_spatial_hash_t *grid, double min_x, double min_y,
                              double max_x, double max_y, uint16_t *out_indices, size_t max_out);

pra_vec2_t pra_resolve_wall_slide(const pra_spatial_hash_t *grid, double start_x, double start_y,
                                  double delta_x, double delta_y, double radius, int32_t max_iters);

pra_tearoom_audit_t pra_audit_tearoom_clearance(const pra_aabb_t *tables, size_t table_count,
                                                double east_door_width_ft, double south_door_width_ft,
                                                double rider_radius_ft);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_COLLISION_AND_SPATIAL_HASH_H */
