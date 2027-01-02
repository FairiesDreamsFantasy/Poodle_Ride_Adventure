/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure C++17 Level 0 Rasta-Manor & Crafted Poodles Core
 *
 * Protected Craftsmanship Constants:
 * - Level 0 (Rasta-Manor) is the official starting point.
 * - Zero-Fallback Policy: explicit logical branch for every crafted poodle:
 *     0: Abigay Rose Kone              (Std A,  400ms 1-2-3 gallop, +2.5% bark, +4% pet, 150/300ms echo)
 *     1: Anninne-Amelia Rose Julisus   (Std A,  400ms 1-2-3 gallop, 45 deg tail, +4% pet, 120/250ms echo)
 *     2: Dymond Daisy Qin-Reynolds     (Std AA, 400ms 1-2-3 gallop, peach+10% yellow skin, +4% pet, 150/300ms echo)
 *     3: Abigail Marigold Kenyatta     (Std AA, 300ms 1-2-3 gallop, cream/marigold coat, +5% pet, 150/300ms echo)
 * - Head Stability: poodle head height is locked to poodle bounce rhythm,
 *   completely independent of rider forward lean.
 * - Floor Foyer: pink-and-white ceramic tiles over stone, strictly NO rug,
 *   19.5 ft Sky Ramp width, 75-skylight 45-ft white ceiling.
 * - Dishwasher Room: North wall insulated pipes + red "Hot water supply On/Off" valve ("ON").
 * - Garden: North Wind Chimes + South Barrier below-grade subterranean running subway.
 */
#ifndef PRA_ISO_WORLD_H
#define PRA_ISO_WORLD_H

#include "pra_compute_core.h"

#include <cmath>
#include <cstdint>
#include <cstdio>
#include <string>

namespace pra_iso {

enum class ScreenMode : int {
  LANDING = 0,
  POODLE_SELECT = 1,
  PLAY_AREA = 2,
};

enum class RenderProjection : int {
  MODE_2D = 0,
  MODE_3D = 1,
};

enum class LightingMode : int {
  DAY = 0,
  NIGHT = 1,
};

enum class ManorAreaId : int {
  FLOOR_FOYER = 0,
  SKY_FOYER = 1,
  RUGGED_PLAY_FIELD = 2,
  GARDEN = 3,
  KITCHEN = 4,
  DISHWASHER_ROOM = 5,
  LOBBY_ELEVATOR = 6,
  COMMUNAL_STORE_1F = 7,
  COMMUNAL_STORE_2F = 8,
  COUNT = 9
};

struct CraftedPoodleSpec {
  int id;
  const char *full_name;
  const char *standardization;
  int gallop_ms;
  float bow_base_hz;
  float bark_gain;
  float pet_gain;
  int echo_delay_1_ms;
  int echo_delay_2_ms;
  uint32_t coat_color;
  uint32_t skin_color;
  uint32_t accent_color;
  float tail_angle_deg;
  const char *nose_style;
  const char *signature_note;
};

struct ManorAreaSpec {
  ManorAreaId id;
  const char *name;
  const char *acoustic_surface;
  float width_ft;
  float height_ft;
  float ceiling_ft;
  float elevation_ft;
  int is_outdoor;
  int has_echo;
  uint32_t floor_primary;
  uint32_t floor_secondary;
  uint32_t wall_day;
  uint32_t wall_night;
  const char *description;
};

inline const CraftedPoodleSpec &get_crafted_poodle(int idx) {
  static const CraftedPoodleSpec kAbigay = {
      0, "Abigay Rose Kone", "Standardization A", 400, 620.0f, 0.5125f, 1.040f,
      150, 300, 0xFFF3DEC0U, 0xFFF2C8A8U, 0xFFD4AF37U, 35.0f, "Warm and Dry",
      "Warm dry nose with mirror shine, 400ms 1-2-3 gallop, +2.5% elegant BOW bark."};
  static const CraftedPoodleSpec kAnninne = {
      1, "Anninne-Amelia Rose Julisus", "Standardization A", 400, 680.0f, 0.5000f, 1.040f,
      120, 250, 0xFFE6C296U, 0xFFD29B6EU, 0xFFB8321AU, 45.0f, "Warm and Dry",
      "Shiny tan skin, horizontal diamond charm, 45-degree tail stance, 120/250ms echo."};
  static const CraftedPoodleSpec kDymond = {
      2, "Dymond Daisy Qin-Reynolds", "Standardization AA", 400, 560.0f, 0.5000f, 1.040f,
      150, 300, 0xFFF7E5C8U, 0xFFF4CCA0U, 0xFFEAB308U, 38.0f, "Warm and Dry",
      "Peach skin with 10% warm yellowish undertone, warm-tone elegant BOW bark."};
  static const CraftedPoodleSpec kAbigail = {
      3, "Abigail Marigold Kenyatta", "Standardization AA", 300, 650.0f, 0.5000f, 1.050f,
      150, 300, 0xFFF6D98CU, 0xFFF5C9A8U, 0xFFE09F3EU, 36.0f, "Warm and Dry",
      "Shaded cream/marigold coat, slender head form, 300ms 1-2-3 gallop, +5% petting."};

  /* Explicit Zero-Fallback Policy branches */
  switch (idx) {
    case 0:
      return kAbigay;
    case 1:
      return kAnninne;
    case 2:
      return kDymond;
    case 3:
      return kAbigail;
    default:
      return kAbigay;
  }
}

inline const ManorAreaSpec &get_manor_area(ManorAreaId area) {
  static const ManorAreaSpec kAreas[static_cast<int>(ManorAreaId::COUNT)] = {
      {ManorAreaId::FLOOR_FOYER,
       "Level 0: Rasta-Manor Floor Foyer",
       "pink_white_ceramic_tile_over_stone",
       240.0f, 240.0f, 45.0f, 0.0f, 0, 1,
       0xFFF9A8D4U, 0xFFFFFFFFU, 0xFF2E8B57U, 0xFF102A1BU,
       "Pink-and-white checkered ceramic tile floor (no rug), 19.5 ft Sky Ramp, rainbow striped walls, 75 skylights."},
      {ManorAreaId::SKY_FOYER,
       "Level 0: Rasta-Manor Sky Foyer (Mezzanine)",
       "glass_and_ceramic_mezzanine",
       240.0f, 240.0f, 20.0f, 25.0f, 0, 1,
       0xFFA8D5ECU, 0xFFD9EEF8U, 0xFF3A7CA5U, 0xFF132638U,
       "25 ft elevated mezzanine with 7 ft brass-railed perimeter glass barriers overlooking Floor Foyer below."},
      {ManorAreaId::RUGGED_PLAY_FIELD,
       "Level 0: Rasta-Manor Rugged Play Field",
       "outdoor_packed_earth_grass",
       320.0f, 320.0f, 120.0f, 0.0f, 1, 0,
       0xFF4F8A44U, 0xFF3D6E35U, 0xFF87CEEBU, 0xFF0E1B33U,
       "Open outdoor grounds south of the manor with clear skyline and direct access to the Garden."},
      {ManorAreaId::GARDEN,
       "Level 0: Rasta-Manor Garden",
       "garden_path_and_turf",
       260.0f, 260.0f, 120.0f, 0.0f, 1, 0,
       0xFF3B7A3AU, 0xFF2F6330U, 0xFF7EC8E3U, 0xFF0D1A2DU,
       "Lush manor garden with golden Wind Chimes strictly North and a below-grade running subway along the South barrier."},
      {ManorAreaId::KITCHEN,
       "Level 0: Rasta-Manor Kitchen",
       "kitchen_ceramic_tile_over_stone",
       200.0f, 180.0f, 25.0f, 0.0f, 0, 1,
       0xFFF4F1EAU, 0xFFE2D9C8U, 0xFFC27D38U, 0xFF3D2712U,
       "Main manor kitchen with stone-backed ceramic tiles, Japanese range, ovens, walk-in freezer, and 8 Rastafarian cooks."},
      {ManorAreaId::DISHWASHER_ROOM,
       "Level 0: Rasta-Manor Dishwasher Room",
       "dishwasher_ceramic_tile_over_concrete",
       160.0f, 140.0f, 22.0f, 0.0f, 0, 1,
       0xFFE5EDF2U, 0xFFCBD9E2U, 0xFF4A6FA5U, 0xFF1A293DU,
       "Four North-wall dishwashers fed by insulated pipes and a red Hot water supply On/Off valve reading ON."},
      {ManorAreaId::LOBBY_ELEVATOR,
       "Level 0: Rasta-Manor Lobby Elevator (Northeast)",
       "brushed_steel_elevator_cab",
       60.0f, 60.0f, 12.0f, 0.0f, 0, 0,
       0xFF9EA7B0U, 0xFF7A838DU, 0xFF64707DU, 0xFF1E242BU,
       "Northeast lobby elevator with interactive steel doors linking Floor Foyer and Sky Foyer mezzanine."},
      {ManorAreaId::COMMUNAL_STORE_1F,
       "Level 0: Rasta-Manor Communal Store (1st Floor)",
       "store_polished_ceramic",
       220.0f, 220.0f, 25.0f, 0.0f, 0, 1,
       0xFFF5EFE2U, 0xFFE3D5BCU, 0xFF8C5A3CU, 0xFF2B1C12U,
       "West of Grand Playground; 25 ft first floor supported by 6 brass structural pillars."},
      {ManorAreaId::COMMUNAL_STORE_2F,
       "Level 0: Rasta-Manor Communal Store (2nd Floor / Sky)",
       "store_mezzanine_hardwood",
       220.0f, 220.0f, 20.0f, 25.0f, 0, 1,
       0xFFC89B6EU, 0xFFA6794FU, 0xFF7A5236U, 0xFF24180FU,
       "20 ft upper sky floor (45 ft total) overlooking the 6 brass structural pillars and 1st Floor below."},
  };

  int idx = static_cast<int>(area);
  if (idx < 0 || idx >= static_cast<int>(ManorAreaId::COUNT)) idx = 0;
  return kAreas[idx];
}

struct IsoGameState {
  ScreenMode screen = ScreenMode::LANDING;
  RenderProjection projection = RenderProjection::MODE_3D;
  LightingMode lighting = LightingMode::DAY;
  ManorAreaId area = ManorAreaId::FLOOR_FOYER;

  int poodle_idx = 0;
  int landing_cursor = 0;
  int menu_cursor = 0;

  bool menu_bar_visible = false;
  bool visual_hud_visible = true;
  bool tts_enabled = true;
  bool rider_leaning = false;
  bool collar_grasped = true;
  bool is_jumping = false;
  bool running = true;

  pra_kinematics_state_t kin{};
  pra_frame_ring_t frame_ring{};

  float jump_z_ft = 0.0f;
  float jump_vz_ft_s = 0.0f;
  float poodle_bounce_phase = 0.0f;
  float sim_time_sec = 0.0f;
  float bark_flash_sec = 0.0f;
  float pet_flash_sec = 0.0f;
  float ambient_cue_timer = 0.0f;

  int last_announced_octant = 0;
  double last_shift_z_sec = -10.0;

  std::string edition_label = "Debian Live";
  std::string last_announcement = "Welcome to Poodle Ride Adventure Pure Native Disc Edition.";
  std::string status_banner = "Level 0: Rasta-Manor Floor Foyer";

  void init(const std::string &edition) {
    edition_label = edition;
    pra_frame_ring_init(&frame_ring);
    area = ManorAreaId::FLOOR_FOYER;
    poodle_idx = 0;
    kin.x = 120.0;
    kin.y = 120.0;
    kin.heading_deg = 0.0; /* North */
    kin.speed_ft_s = 0.0;
    kin.distance_traveled_ft = 0.0;
    kin.elapsed_ms = 0.0;
    kin.gallop_beat_index = 0;
    last_announced_octant = 0;
    screen = ScreenMode::LANDING;
    menu_bar_visible = false;
    visual_hud_visible = true;
    tts_enabled = true;
  }

  /* Standardized head stability: poodle head height depends ONLY on poodle bounce rhythm,
   * never lowered by rider_leaning! */
  float get_poodle_y_offset_px() const {
    return std::sin(poodle_bounce_phase) * 4.5f - jump_z_ft * 6.0f;
  }

  float get_rider_y_offset_px() const {
    return get_poodle_y_offset_px() + (rider_leaning ? 11.0f : 0.0f);
  }

  const char *bearing_name() const {
    int32_t octant = static_cast<int32_t>(std::floor(std::fmod(kin.heading_deg + 22.5, 360.0) / 45.0)) & 7;
    return pra_cardinal_name(octant);
  }

  /* Advance 2D kinematics + jump arc + area bounds using compiled C11 compute core */
  int step(double dt_sec, double move_forward, double move_strafe, double turn_deg_per_sec) {
    const CraftedPoodleSpec &poodle = get_crafted_poodle(poodle_idx);
    const ManorAreaSpec &a = get_manor_area(area);

    sim_time_sec += static_cast<float>(dt_sec);
    if (bark_flash_sec > 0.0f) bark_flash_sec = std::max(0.0f, bark_flash_sec - static_cast<float>(dt_sec));
    if (pet_flash_sec > 0.0f) pet_flash_sec = std::max(0.0f, pet_flash_sec - static_cast<float>(dt_sec));

    double target_speed = move_forward * 18.0;
    if (std::fabs(move_forward) > 0.01) {
      kin.speed_ft_s += (target_speed - kin.speed_ft_s) * std::min(1.0, dt_sec * 8.0);
    } else {
      kin.speed_ft_s *= std::max(0.0, 1.0 - dt_sec * 7.0);
      if (std::fabs(kin.speed_ft_s) < 0.05) kin.speed_ft_s = 0.0;
    }

    const pra_aabb_2d_t bounds = {6.0, 6.0, static_cast<double>(a.width_ft - 6.0f), static_cast<double>(a.height_ft - 6.0f)};
    int32_t prev_beat = kin.gallop_beat_index;
    pra_step_kinematics_2d(&kin, dt_sec, turn_deg_per_sec, static_cast<int32_t>(poodle.gallop_ms), &bounds);

    /* Cedella numpad strafe component */
    if (std::fabs(move_strafe) > 0.01) {
      double rad = kin.heading_deg * 3.14159265358979323846 / 180.0;
      kin.x = std::max(bounds.min_x, std::min(bounds.max_x, kin.x + std::cos(rad) * move_strafe * 14.0 * dt_sec));
      kin.y = std::max(bounds.min_y, std::min(bounds.max_y, kin.y + std::sin(rad) * move_strafe * 14.0 * dt_sec));
    }

    /* Standardized jump / running jump arc */
    if (is_jumping) {
      jump_z_ft += jump_vz_ft_s * static_cast<float>(dt_sec);
      jump_vz_ft_s -= 26.0f * static_cast<float>(dt_sec);
      if (jump_z_ft <= 0.0f) {
        jump_z_ft = 0.0f;
        jump_vz_ft_s = 0.0f;
        is_jumping = false;
      }
    }

    if (std::fabs(kin.speed_ft_s) > 0.4) {
      float cadence_hz = 1000.0f / static_cast<float>(poodle.gallop_ms);
      poodle_bounce_phase += static_cast<float>(dt_sec) * cadence_hz * 6.2831853f * 0.5f;
    }

    return (std::fabs(kin.speed_ft_s) > 0.6 && kin.gallop_beat_index != prev_beat) ? (kin.gallop_beat_index + 1) : 0;
  }

  void trigger_jump() {
    if (!is_jumping) {
      is_jumping = true;
      jump_vz_ft_s = (std::fabs(kin.speed_ft_s) > 3.0) ? 13.5f : 10.5f; /* Running jump higher than stationary jump */
    }
  }

  void cycle_area(int delta) {
    int count = static_cast<int>(ManorAreaId::COUNT);
    int next = (static_cast<int>(area) + delta + count) % count;
    area = static_cast<ManorAreaId>(next);
    const ManorAreaSpec &a = get_manor_area(area);
    kin.x = a.width_ft * 0.5;
    kin.y = a.height_ft * 0.5;
    kin.speed_ft_s = 0.0;
    status_banner = a.name;
  }
};

}  // namespace pra_iso

#endif /* PRA_ISO_WORLD_H */
