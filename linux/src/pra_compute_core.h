/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C11 Compute, Physics & Payload Integrity Core
 * Version 0.9.9.9.3
 * Targets Linux Mint (MATE/LMDE), Debian Live, Ubuntu, AppImage, and EverDrive.
 */
#ifndef PRA_COMPUTE_CORE_H
#define PRA_COMPUTE_CORE_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VERSION_STRING "0.9.9.9.3"
#define PRA_Q16_SHIFT 16
#define PRA_Q16_ONE (1 << PRA_Q16_SHIFT)
#define PRA_SKY_RAMP_WIDTH_FT_Q16 ((int32_t)(19.5 * 65536.0))
#define PRA_GALLOP_STANDARD_A_MS 400
#define PRA_GALLOP_STANDARD_AA_MS 300
#define PRA_FRAME_RING_CAPACITY 64

typedef struct {
  uint64_t fnv1a_64;
  uint32_t crc32;
  uint64_t byte_length;
  int32_t ok;
} pra_file_digest_t;

typedef struct {
  int32_t has_index_html;
  int32_t has_entry_js;
  int32_t has_style_css;
  int32_t has_license;
  uint64_t combined_checksum;
  uint32_t combined_crc32;
  uint64_t total_bytes;
} pra_payload_report_t;

typedef struct {
  double x;
  double y;
  double heading_deg;
  double speed_ft_s;
  double distance_traveled_ft;
  double elapsed_ms;
  int32_t gallop_beat_index; /* 1-2-3 gallop cadence: 0, 1, or 2 */
} pra_kinematics_state_t;

typedef struct {
  double min_x;
  double min_y;
  double max_x;
  double max_y;
} pra_aabb_2d_t;

typedef struct {
  int32_t hit;
  double t_near;
  double t_far;
  double hit_x;
  double hit_y;
} pra_ray_hit_2d_t;

typedef struct {
  double distance;
  double bearing_deg;
  int32_t octant; /* 0=N, 1=NE, 2=E, 3=SE, 4=S, 5=SW, 6=W, 7=NW */
} pra_spatial_vector_t;

typedef struct {
  double samples_us[PRA_FRAME_RING_CAPACITY];
  uint32_t head;
  uint32_t count;
  uint64_t total_frames;
} pra_frame_ring_t;

typedef struct {
  uint32_t sample_count;
  uint64_t total_frames;
  double avg_us;
  double min_us;
  double max_us;
  double jitter_us;
  double estimated_fps;
} pra_frame_stats_t;

typedef struct {
  int32_t passed;
  int32_t tests_run;
  int32_t tests_passed;
  uint32_t crc32_check_value;
  uint64_t fnv1a_check_value;
  double raycast_hit_t;
  int32_t pacer_60fps_us;
} pra_selftest_report_t;

/* Hashing & Integrity (FNV-1a-64 + IEEE 802.3 CRC-32) */
uint64_t pra_fnv1a64_update(uint64_t hash, const uint8_t *data, size_t len);
uint32_t pra_crc32_update(uint32_t crc, const uint8_t *data, size_t len);
uint32_t pra_crc32_ieee8023(const uint8_t *data, size_t len);
pra_file_digest_t pra_hash_file_fnv1a64(const char *filepath);
int32_t pra_verify_offline_payload(const char *payload_dir, pra_payload_report_t *out_report);

/* Fixed-Point Timing & Pacing */
int32_t pra_fixed_q16_pacer_tick_us(int32_t target_fps);
int32_t pra_double_to_q16(double value);
double pra_q16_to_double(int32_t q16_value);

/* 2D Kinematics & Spatial Geometry */
void pra_step_kinematics_2d(
    pra_kinematics_state_t *state,
    double dt_sec,
    double angular_vel_deg_s,
    int32_t gallop_period_ms,
    const pra_aabb_2d_t *world_bounds);
pra_ray_hit_2d_t pra_raycast_aabb_2d(
    double ox,
    double oy,
    double dx,
    double dy,
    const pra_aabb_2d_t *box);
pra_spatial_vector_t pra_spatial_distance_bearing(
    double x1,
    double y1,
    double x2,
    double y2);
const char *pra_cardinal_name(int32_t octant);

/* Ring-Buffer Frame Profiler */
void pra_frame_ring_init(pra_frame_ring_t *ring);
void pra_frame_ring_push(pra_frame_ring_t *ring, double frame_us);
pra_frame_stats_t pra_frame_ring_stats(const pra_frame_ring_t *ring);

/* Deterministic Self-Test Suite */
int32_t pra_run_compute_selftest(pra_selftest_report_t *out_report);

#ifdef __cplusplus
}
#endif

#endif /* PRA_COMPUTE_CORE_H */
