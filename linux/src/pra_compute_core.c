/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C11 Compute, Physics & Payload Integrity Core
 * Version 0.9.9.9.3
 */
#include "pra_compute_core.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

#ifndef PRA_PI
#define PRA_PI 3.14159265358979323846
#endif

static const uint64_t PRA_FNV_OFFSET_BASIS = 14695981039346656037ULL;
static const uint64_t PRA_FNV_PRIME = 1099511628211ULL;
static const uint32_t PRA_CRC32_POLY_REFLECTED = 0xEDB88320U;

uint64_t pra_fnv1a64_update(uint64_t hash, const uint8_t *data, size_t len) {
  if (!data) return hash;
  for (size_t i = 0; i < len; ++i) {
    hash ^= (uint64_t)data[i];
    hash *= PRA_FNV_PRIME;
  }
  return hash;
}

uint32_t pra_crc32_update(uint32_t crc, const uint8_t *data, size_t len) {
  if (!data) return crc;
  uint32_t c = crc ^ 0xFFFFFFFFU;
  for (size_t i = 0; i < len; ++i) {
    c ^= (uint32_t)data[i];
    for (int bit = 0; bit < 8; ++bit) {
      uint32_t mask = (uint32_t)(-(int32_t)(c & 1U));
      c = (c >> 1) ^ (PRA_CRC32_POLY_REFLECTED & mask);
    }
  }
  return c ^ 0xFFFFFFFFU;
}

uint32_t pra_crc32_ieee8023(const uint8_t *data, size_t len) {
  return pra_crc32_update(0U, data, len);
}

pra_file_digest_t pra_hash_file_fnv1a64(const char *filepath) {
  pra_file_digest_t result;
  result.fnv1a_64 = PRA_FNV_OFFSET_BASIS;
  result.crc32 = 0U;
  result.byte_length = 0;
  result.ok = 0;

  if (!filepath) return result;
  FILE *fp = fopen(filepath, "rb");
  if (!fp) return result;

  uint8_t buffer[16384];
  size_t nread = 0;
  while ((nread = fread(buffer, 1, sizeof(buffer), fp)) > 0) {
    result.fnv1a_64 = pra_fnv1a64_update(result.fnv1a_64, buffer, nread);
    result.crc32 = pra_crc32_update(result.crc32, buffer, nread);
    result.byte_length += (uint64_t)nread;
  }

  if (ferror(fp)) {
    fclose(fp);
    return result;
  }

  fclose(fp);
  result.ok = (result.byte_length > 0) ? 1 : 0;
  return result;
}

static int32_t join_and_hash(const char *dir, const char *rel, pra_file_digest_t *out) {
  char full[4096];
  int written = snprintf(full, sizeof(full), "%s/%s", dir, rel);
  if (written <= 0 || (size_t)written >= sizeof(full)) {
    memset(out, 0, sizeof(*out));
    return 0;
  }
  *out = pra_hash_file_fnv1a64(full);
  return out->ok;
}

int32_t pra_verify_offline_payload(const char *payload_dir, pra_payload_report_t *out_report) {
  if (!payload_dir || !out_report) return 0;
  memset(out_report, 0, sizeof(*out_report));

  pra_file_digest_t d_html, d_js, d_css, d_lic;
  out_report->has_index_html = join_and_hash(payload_dir, "index.html", &d_html);
  out_report->has_entry_js = join_and_hash(payload_dir, "Assets/JS/index.js", &d_js);
  out_report->has_style_css = join_and_hash(payload_dir, "Assets/CSS/Game_Style.css", &d_css);
  out_report->has_license = join_and_hash(payload_dir, "LICENSE", &d_lic);

  uint64_t parts[4] = { d_html.fnv1a_64, d_js.fnv1a_64, d_css.fnv1a_64, d_lic.fnv1a_64 };
  uint32_t crc_parts[4] = { d_html.crc32, d_js.crc32, d_css.crc32, d_lic.crc32 };

  out_report->combined_checksum =
      pra_fnv1a64_update(PRA_FNV_OFFSET_BASIS, (const uint8_t *)parts, sizeof(parts));
  out_report->combined_crc32 =
      pra_crc32_ieee8023((const uint8_t *)crc_parts, sizeof(crc_parts));
  out_report->total_bytes =
      d_html.byte_length + d_js.byte_length + d_css.byte_length + d_lic.byte_length;

  return (out_report->has_index_html && out_report->has_entry_js && out_report->has_style_css) ? 1 : 0;
}

int32_t pra_fixed_q16_pacer_tick_us(int32_t target_fps) {
  if (target_fps <= 0) return 16667;
  return (int32_t)((1000000LL + (target_fps / 2)) / target_fps);
}

int32_t pra_double_to_q16(double value) {
  double scaled = value * 65536.0;
  if (scaled >= 2147483647.0) return 2147483647;
  if (scaled <= -2147483648.0) return (-2147483647 - 1);
  return (int32_t)llround(scaled);
}

double pra_q16_to_double(int32_t q16_value) {
  return (double)q16_value / 65536.0;
}

void pra_step_kinematics_2d(
    pra_kinematics_state_t *state,
    double dt_sec,
    double angular_vel_deg_s,
    int32_t gallop_period_ms,
    const pra_aabb_2d_t *world_bounds) {
  if (!state || dt_sec <= 0.0) return;

  double heading = fmod(state->heading_deg + (angular_vel_deg_s * dt_sec), 360.0);
  if (heading < 0.0) heading += 360.0;
  state->heading_deg = heading;

  /* Compass convention: 0 deg = North (+Y or -Y? Standard Cartesian heading where 0=North/+Y, 90=East/+X) */
  double rad = heading * (PRA_PI / 180.0);
  double dx = sin(rad) * state->speed_ft_s * dt_sec;
  double dy = cos(rad) * state->speed_ft_s * dt_sec;

  double prev_x = state->x;
  double prev_y = state->y;
  double next_x = prev_x + dx;
  double next_y = prev_y + dy;

  if (world_bounds) {
    if (next_x < world_bounds->min_x) next_x = world_bounds->min_x;
    if (next_x > world_bounds->max_x) next_x = world_bounds->max_x;
    if (next_y < world_bounds->min_y) next_y = world_bounds->min_y;
    if (next_y > world_bounds->max_y) next_y = world_bounds->max_y;
  }

  state->x = next_x;
  state->y = next_y;

  double step_x = next_x - prev_x;
  double step_y = next_y - prev_y;
  state->distance_traveled_ft += hypot(step_x, step_y);
  state->elapsed_ms += dt_sec * 1000.0;

  int32_t period = (gallop_period_ms > 0) ? gallop_period_ms : PRA_GALLOP_STANDARD_A_MS;
  double sub_beat_ms = (double)period / 3.0;
  if (sub_beat_ms > 0.0) {
    int64_t beat_total = (int64_t)floor(state->elapsed_ms / sub_beat_ms);
    state->gallop_beat_index = (int32_t)(beat_total % 3);
    if (state->gallop_beat_index < 0) state->gallop_beat_index += 3;
  }
}

pra_ray_hit_2d_t pra_raycast_aabb_2d(
    double ox,
    double oy,
    double dx,
    double dy,
    const pra_aabb_2d_t *box) {
  pra_ray_hit_2d_t res;
  memset(&res, 0, sizeof(res));
  if (!box) return res;

  double tmin = -1e30;
  double tmax = 1e30;

  if (fabs(dx) < 1e-12) {
    if (ox < box->min_x || ox > box->max_x) return res;
  } else {
    double inv_dx = 1.0 / dx;
    double tx1 = (box->min_x - ox) * inv_dx;
    double tx2 = (box->max_x - ox) * inv_dx;
    if (tx1 > tx2) {
      double tmp = tx1;
      tx1 = tx2;
      tx2 = tmp;
    }
    if (tx1 > tmin) tmin = tx1;
    if (tx2 < tmax) tmax = tx2;
    if (tmin > tmax) return res;
  }

  if (fabs(dy) < 1e-12) {
    if (oy < box->min_y || oy > box->max_y) return res;
  } else {
    double inv_dy = 1.0 / dy;
    double ty1 = (box->min_y - oy) * inv_dy;
    double ty2 = (box->max_y - oy) * inv_dy;
    if (ty1 > ty2) {
      double tmp = ty1;
      ty1 = ty2;
      ty2 = tmp;
    }
    if (ty1 > tmin) tmin = ty1;
    if (ty2 < tmax) tmax = ty2;
    if (tmin > tmax) return res;
  }

  if (tmax < 0.0) return res;

  double hit_t = (tmin >= 0.0) ? tmin : tmax;
  res.hit = 1;
  res.t_near = hit_t;
  res.t_far = tmax;
  res.hit_x = ox + (dx * hit_t);
  res.hit_y = oy + (dy * hit_t);
  return res;
}

pra_spatial_vector_t pra_spatial_distance_bearing(
    double x1,
    double y1,
    double x2,
    double y2) {
  pra_spatial_vector_t vec;
  double dx = x2 - x1;
  double dy = y2 - y1;
  vec.distance = hypot(dx, dy);
  double deg = atan2(dx, dy) * (180.0 / PRA_PI);
  if (deg < 0.0) deg += 360.0;
  vec.bearing_deg = deg;
  vec.octant = ((int32_t)floor((deg + 22.5) / 45.0)) & 7;
  return vec;
}

const char *pra_cardinal_name(int32_t octant) {
  static const char *const kNames[8] = {
      "North", "Northeast", "East", "Southeast",
      "South", "Southwest", "West", "Northwest"
  };
  return kNames[octant & 7];
}

void pra_frame_ring_init(pra_frame_ring_t *ring) {
  if (!ring) return;
  memset(ring, 0, sizeof(*ring));
}

void pra_frame_ring_push(pra_frame_ring_t *ring, double frame_us) {
  if (!ring || frame_us < 0.0) return;
  ring->samples_us[ring->head] = frame_us;
  ring->head = (ring->head + 1U) % PRA_FRAME_RING_CAPACITY;
  if (ring->count < PRA_FRAME_RING_CAPACITY) {
    ring->count += 1U;
  }
  ring->total_frames += 1ULL;
}

pra_frame_stats_t pra_frame_ring_stats(const pra_frame_ring_t *ring) {
  pra_frame_stats_t stats;
  memset(&stats, 0, sizeof(stats));
  if (!ring || ring->count == 0U) return stats;

  double sum = 0.0;
  double min_v = ring->samples_us[0];
  double max_v = ring->samples_us[0];

  for (uint32_t i = 0; i < ring->count; ++i) {
    double v = ring->samples_us[i];
    sum += v;
    if (v < min_v) min_v = v;
    if (v > max_v) max_v = v;
  }

  double avg = sum / (double)ring->count;
  double var_sum = 0.0;
  for (uint32_t i = 0; i < ring->count; ++i) {
    double diff = ring->samples_us[i] - avg;
    var_sum += diff * diff;
  }

  stats.sample_count = ring->count;
  stats.total_frames = ring->total_frames;
  stats.avg_us = avg;
  stats.min_us = min_v;
  stats.max_us = max_v;
  stats.jitter_us = sqrt(var_sum / (double)ring->count);
  stats.estimated_fps = (avg > 1e-6) ? (1000000.0 / avg) : 0.0;
  return stats;
}

int32_t pra_run_compute_selftest(pra_selftest_report_t *out_report) {
  pra_selftest_report_t rep;
  memset(&rep, 0, sizeof(rep));

  /* Test 1: IEEE 802.3 CRC-32 canonical check vector "123456789" == 0xCBF43926 */
  const uint8_t crc_vec[9] = { '1', '2', '3', '4', '5', '6', '7', '8', '9' };
  rep.crc32_check_value = pra_crc32_ieee8023(crc_vec, sizeof(crc_vec));
  rep.tests_run++;
  if (rep.crc32_check_value == 0xCBF43926U) rep.tests_passed++;

  /* Test 2: IETF FNV-1a-64 canonical vector "foobar" == 0x85944171f73967e8 */
  const uint8_t fnv_vec[6] = { 'f', 'o', 'o', 'b', 'a', 'r' };
  rep.fnv1a_check_value = pra_fnv1a64_update(PRA_FNV_OFFSET_BASIS, fnv_vec, sizeof(fnv_vec));
  rep.tests_run++;
  if (rep.fnv1a_check_value == 0x85944171F73967E8ULL) rep.tests_passed++;

  /* Test 3: Fixed-point 60 FPS pacer == 16667 us & Sky Ramp 19.5 ft Q16.16 precision */
  rep.pacer_60fps_us = pra_fixed_q16_pacer_tick_us(60);
  double ramp_ft = pra_q16_to_double(PRA_SKY_RAMP_WIDTH_FT_Q16);
  rep.tests_run++;
  if (rep.pacer_60fps_us == 16667 && fabs(ramp_ft - 19.5) < 1e-6) rep.tests_passed++;

  /* Test 4: Kay-Kajiya 2D Ray-AABB intersection */
  pra_aabb_2d_t box = { 10.0, -5.0, 20.0, 5.0 };
  pra_ray_hit_2d_t hit = pra_raycast_aabb_2d(0.0, 0.0, 1.0, 0.0, &box);
  rep.raycast_hit_t = hit.t_near;
  rep.tests_run++;
  if (hit.hit == 1 && fabs(hit.t_near - 10.0) < 1e-6 && fabs(hit.hit_x - 10.0) < 1e-6) {
    rep.tests_passed++;
  }

  /* Test 5: 2D Kinematics step + 400ms 1-2-3 gallop beat cadence + bounds clamp */
  pra_kinematics_state_t kin;
  memset(&kin, 0, sizeof(kin));
  kin.heading_deg = 90.0; /* East (+X) */
  kin.speed_ft_s = 12.0;
  pra_aabb_2d_t arena = { -100.0, -100.0, 100.0, 100.0 };
  pra_step_kinematics_2d(&kin, 0.2, 0.0, PRA_GALLOP_STANDARD_A_MS, &arena);
  rep.tests_run++;
  if (fabs(kin.x - 2.4) < 1e-6 && fabs(kin.y) < 1e-6 && kin.gallop_beat_index == 1) {
    rep.tests_passed++;
  }

  /* Test 6: Spatial bearing & circular ring-buffer frame profiler */
  pra_spatial_vector_t sv = pra_spatial_distance_bearing(0.0, 0.0, 3.0, 4.0);
  pra_frame_ring_t ring;
  pra_frame_ring_init(&ring);
  pra_frame_ring_push(&ring, 16000.0);
  pra_frame_ring_push(&ring, 17000.0);
  pra_frame_stats_t st = pra_frame_ring_stats(&ring);
  rep.tests_run++;
  if (fabs(sv.distance - 5.0) < 1e-6 && sv.octant == 1 &&
      st.sample_count == 2U && fabs(st.avg_us - 16500.0) < 1e-6) {
    rep.tests_passed++;
  }

  rep.passed = (rep.tests_run == rep.tests_passed) ? 1 : 0;
  if (out_report) *out_report = rep;
  return rep.passed;
}
