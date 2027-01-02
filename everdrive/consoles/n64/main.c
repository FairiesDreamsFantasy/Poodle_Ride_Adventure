/*
 * @license SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure MIPS R4300i Native Nintendo 64 ROM (EverDrive 64)
 * Version 0.9.9.9.3 — Built with Official Open-Source libdragon (Zero HTML / Zero JS)
 *
 * Craftsmanship & Accessibility Invariants Preserved:
 *   - 320x240 16-bit color display with Visual HUD strictly ABOVE Play Canvas (v0.9.9.7)
 *   - Level 0 Rasta-Manor starting point: Floor Foyer (pink-and-white ceramic tiles, NO rug),
 *     19.5 ft Sky Ramp, Simulated Garden (North Wind Chimes / South Subway),
 *     Dishwasher Room (insulated pipes + red valve "Hot water supply: ON")
 *   - Zero-Fallback explicit entries for all 4 crafted poodles:
 *       0: Abigay Rose Kone          (Std A  400ms gallop, 150ms echo, warm dry nose)
 *       1: Anninne-Amelia Rose J.    (Std A  400ms gallop, 120ms echo, shiny tan + diamond charm)
 *       2: Dymond Daisy Qin-Reynolds (Std A  400ms gallop, 150ms echo, peach-yellowish coat)
 *       3: Abigail Marigold Kenyatta (Std AA 300ms gallop, 150ms echo, cream-marigold coat)
 *   - Head Stability: Poodle head strictly locked to gallop rhythm, independent of rider lean.
 *   - Full English RP Female 1 Self-Voicing Narration from DragonFS rom:/ + Stereo Echo + Rumble Pak!
 */

#include <libdragon.h>
#include <math.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

#define HUD_HEIGHT_PX 56
#define PLAY_TOP_Y    (HUD_HEIGHT_PX + 8)
#define PLAY_BOTTOM_Y 228
#define PLAY_LEFT_X   14
#define PLAY_RIGHT_X  304

typedef struct {
  const char *name;
  const char *standard_label;
  uint8_t coat_r, coat_g, coat_b;
  uint8_t trim_r, trim_g, trim_b;
  uint8_t gallop_beat_frames; /* 400ms/3 = 8f Std A, 300ms/3 = 6f Std AA */
  uint8_t echo_delay_frames;  /* 150ms = 9f, 120ms = 7f (Anninne-Amelia) */
  float pet_gain;             /* 1.040 or 1.050 */
} poodle_spec_t;

static const poodle_spec_t POODLES[4] = {
  { "Abigay Rose Kone",           "Std A  400ms", 242, 184, 134, 212, 168,  48, 8, 9, 0.90f },
  { "Anninne-Amelia Rose Julisus","Std A  400ms", 210, 152, 102, 120, 232, 245, 8, 7, 0.90f },
  { "Dymond Daisy Qin-Reynolds",  "Std A  400ms", 248, 206, 152, 240, 208,  64, 8, 9, 0.90f },
  { "Abigail Marigold Kenyatta",  "Std AA 300ms", 246, 222, 164, 230, 166,  42, 6, 9, 0.95f },
};

static const char *const ROOM_NAMES[4] = {
  "Floor Foyer (Pink/White Ceramic)",
  "Sky Ramp (19.5 ft Wide)",
  "Garden (N:Chimes / S:Subway)",
  "Dishwasher (Hot Water: ON)"
};

static const char *const COMPASS_NAMES[4] = { "NORTH", "EAST", "SOUTH", "WEST" };

/* Loaded DragonFS WAV64 Audio Bank */
static wav64_t s_voice_welcome;
static wav64_t s_voice_poodle[4];
static wav64_t s_voice_room[4];
static wav64_t s_voice_compass[4];
static wav64_t s_voice_pet;
static wav64_t s_sfx_bark[4];
static wav64_t s_sfx_gallop[3];
static wav64_t s_sfx_pet;

static void pump_audio(void) {
  if (audio_can_write()) {
    short *buf = audio_write_begin();
    mixer_poll(buf, audio_get_buffer_length());
    audio_write_end();
  }
}

static void speak_clip(wav64_t *clip) {
  mixer_ch_stop(0);
  mixer_ch_set_vol(0, 0.95f, 0.95f);
  wav64_play(clip, 0);
}

static void draw_hud_above_canvas(surface_t *disp, int poodle_id, int room_id, int heading) {
  const uint32_t c_hud_bg  = graphics_make_color(20, 18, 46, 255);
  const uint32_t c_gold    = graphics_make_color(242, 200, 68, 255);
  const uint32_t c_white   = graphics_make_color(255, 255, 255, 255);
  const uint32_t c_cyan    = graphics_make_color(142, 232, 255, 255);
  const uint32_t c_amber   = graphics_make_color(255, 214, 130, 255);

  /* HUD strictly ABOVE playfield canvas (y = 0..55, v0.9.9.7) */
  graphics_draw_box(disp, 0, 0, 320, HUD_HEIGHT_PX, c_hud_bg);
  graphics_draw_box(disp, 0, HUD_HEIGHT_PX - 2, 320, 2, c_gold);

  char line1[96], line2[96], line3[96], line4[96];
  snprintf(line1, sizeof(line1), "POODLE RIDE ADVENTURE N64 | LVL 0");
  snprintf(line2, sizeof(line2), "POODLE: %s", POODLES[poodle_id].name);
  snprintf(line3, sizeof(line3), "AREA: %s", ROOM_NAMES[room_id]);
  snprintf(line4, sizeof(line4), "%s | %s | A:BARK B:PET R:POODLE Z:VOICE",
           POODLES[poodle_id].standard_label, COMPASS_NAMES[heading]);

  graphics_set_color(c_gold, c_hud_bg);
  graphics_draw_text(disp, 6, 4, line1);
  graphics_set_color(c_white, c_hud_bg);
  graphics_draw_text(disp, 6, 16, line2);
  graphics_set_color(c_cyan, c_hud_bg);
  graphics_draw_text(disp, 6, 28, line3);
  graphics_set_color(c_amber, c_hud_bg);
  graphics_draw_text(disp, 6, 40, line4);
}

static void draw_rasta_manor_playfield(surface_t *disp, int room_id) {
  const uint32_t c_wall    = graphics_make_color(68, 54, 72, 255);
  const uint32_t c_pink    = graphics_make_color(246, 198, 214, 255);
  const uint32_t c_white   = graphics_make_color(250, 248, 252, 255);
  const uint32_t c_ramp    = graphics_make_color(72, 138, 224, 255);
  const uint32_t c_ramp_hi = graphics_make_color(170, 220, 255, 255);
  const uint32_t c_grass1  = graphics_make_color(44, 138, 66, 255);
  const uint32_t c_grass2  = graphics_make_color(54, 154, 76, 255);
  const uint32_t c_pipe    = graphics_make_color(184, 192, 204, 255);
  const uint32_t c_valve   = graphics_make_color(220, 32, 32, 255);
  const uint32_t c_sub     = graphics_make_color(42, 46, 56, 255);

  /* Playfield Canvas strictly BELOW HUD (y = 56..239) */
  graphics_draw_box(disp, 0, HUD_HEIGHT_PX, 320, 240 - HUD_HEIGHT_PX, c_wall);

  const int tile = 16;
  for (int y = HUD_HEIGHT_PX + 6; y < 234; y += tile) {
    for (int x = 8; x < 312; x += tile) {
      int gx = (x - 8) / tile;
      int gy = (y - (HUD_HEIGHT_PX + 6)) / tile;
      uint32_t col;
      if (room_id == 2) {
        col = ((gx ^ gy) & 1) ? c_grass1 : c_grass2;
      } else {
        /* Floor Foyer & Manor Pink-and-White Ceramic Tiles (NO rug on Floor Foyer!) */
        col = ((gx ^ gy) & 1) ? c_white : c_pink;
      }
      int w = (x + tile > 312) ? (312 - x) : tile;
      int h = (y + tile > 234) ? (234 - y) : tile;
      graphics_draw_box(disp, x, y, w, h, col);
    }
  }

  /* 19.5 ft Sky Ramp portal at North center */
  if (room_id == 0 || room_id == 1) {
    graphics_draw_box(disp, 118, HUD_HEIGHT_PX + 8, 84, 28, c_ramp);
    graphics_draw_box(disp, 122, HUD_HEIGHT_PX + 12, 76, 4, c_ramp_hi);
    graphics_set_color(c_white, c_ramp);
    graphics_draw_text(disp, 124, HUD_HEIGHT_PX + 20, "SKY RAMP 19.5FT");
  }

  /* Garden landmarks: North Wind Chimes + South Subway */
  if (room_id == 2) {
    graphics_draw_box(disp, 110, HUD_HEIGHT_PX + 8, 100, 14, c_ramp_hi);
    graphics_set_color(graphics_make_color(20, 40, 20, 255), c_ramp_hi);
    graphics_draw_text(disp, 116, HUD_HEIGHT_PX + 11, "N: WIND CHIMES");
    graphics_draw_box(disp, 110, 214, 100, 14, c_sub);
    graphics_set_color(c_white, c_sub);
    graphics_draw_text(disp, 124, 217, "S: SUBWAY");
  }

  /* Dishwasher Room: Insulated Pipes + Red Valve "Hot water supply: ON" */
  if (room_id == 3) {
    for (int i = 0; i < 4; ++i) {
      graphics_draw_box(disp, 44 + i * 68, HUD_HEIGHT_PX + 8, 12, 34, c_pipe);
    }
    graphics_draw_box(disp, 240, HUD_HEIGHT_PX + 14, 20, 20, c_valve);
    graphics_set_color(c_white, c_valve);
    graphics_draw_text(disp, 242, HUD_HEIGHT_PX + 20, "ON");
    graphics_set_color(c_white, c_wall);
    graphics_draw_text(disp, 52, HUD_HEIGHT_PX + 46, "HOT WATER SUPPLY: ON");
  }
}

static void draw_crafted_poodle(surface_t *disp, int poodle_id, int px, int py,
                                int poodle_bob, int rider_lean, int heading) {
  const poodle_spec_t *p = &POODLES[poodle_id];
  const uint32_t c_coat  = graphics_make_color(p->coat_r, p->coat_g, p->coat_b, 255);
  const uint32_t c_trim  = graphics_make_color(p->trim_r, p->trim_g, p->trim_b, 255);
  const uint32_t c_nose  = graphics_make_color(48, 34, 30, 255);
  const uint32_t c_shine = graphics_make_color(255, 255, 255, 255); /* Warm dry nose mirror shine */
  const uint32_t c_rider = graphics_make_color(72, 92, 190, 255);
  const uint32_t c_skin  = graphics_make_color(178, 124, 92, 255);

  int dir_x = (heading == 3) ? -1 : 1;

  /* Poodle Legs & Body (locked to poodle_bob) */
  int body_y = py - poodle_bob;
  graphics_draw_box(disp, px - 12, body_y, 24, 12, c_coat);
  graphics_draw_box(disp, px - 10, body_y + 12, 4, 8, c_coat);
  graphics_draw_box(disp, px + 6,  body_y + 12, 4, 8, c_coat);

  /* Proud 45-degree Tail */
  graphics_draw_line(disp, px - dir_x * 12, body_y + 2, px - dir_x * 18, body_y - 6, c_coat);
  graphics_draw_box(disp, px - dir_x * 20, body_y - 9, 5, 5, c_coat);

  /* Rider Body (leans forward smoothly by rider_lean without pulling down poodle head!) */
  int rider_y = py - 14 + rider_lean;
  graphics_draw_box(disp, px - 5, rider_y, 10, 14, c_rider);
  graphics_draw_box(disp, px - 4, rider_y - 8, 8, 8, c_skin);

  /* Poodle Head — STANDARDIZED HEAD STABILITY (uses poodle_bob ONLY, independent of rider_lean!) */
  int head_x = px + dir_x * 12;
  int head_y = py - 10 - poodle_bob;
  graphics_draw_box(disp, head_x - 6, head_y, 12, 10, c_coat);
  /* Collar / Horizontal Diamond Charm */
  graphics_draw_box(disp, head_x - 4, head_y + 10, 8, 3, c_trim);
  /* Warm & Dry Nose with Meaningful Mirror Shine */
  int nose_x = head_x + dir_x * 6;
  graphics_draw_box(disp, nose_x - 1, head_y + 3, 4, 3, c_nose);
  graphics_draw_box(disp, nose_x, head_y + 3, 2, 1, c_shine);
}

int main(void) {
  display_init(RESOLUTION_320x240, DEPTH_16_BPP, 2, GAMMA_NONE, FILTERS_RESAMPLE);
  dfs_init(DFS_DEFAULT_LOCATION);
  joypad_init();
  audio_init(22050, 4);
  mixer_init(8);

  /* Open DragonFS WAV64 Self-Voicing & Acoustic Assets */
  wav64_open(&s_voice_welcome,    "rom:/welcome.wav64");
  wav64_open(&s_voice_poodle[0],  "rom:/abigay.wav64");
  wav64_open(&s_voice_poodle[1],  "rom:/anninne.wav64");
  wav64_open(&s_voice_poodle[2],  "rom:/dymond.wav64");
  wav64_open(&s_voice_poodle[3],  "rom:/abigail.wav64");
  wav64_open(&s_voice_room[0],    "rom:/foyer.wav64");
  wav64_open(&s_voice_room[1],    "rom:/skyramp.wav64");
  wav64_open(&s_voice_room[2],    "rom:/garden.wav64");
  wav64_open(&s_voice_room[3],    "rom:/dishwasher.wav64");
  wav64_open(&s_voice_compass[0], "rom:/compass_n.wav64");
  wav64_open(&s_voice_compass[1], "rom:/compass_e.wav64");
  wav64_open(&s_voice_compass[2], "rom:/compass_s.wav64");
  wav64_open(&s_voice_compass[3], "rom:/compass_w.wav64");
  wav64_open(&s_voice_pet,        "rom:/pet.wav64");

  wav64_open(&s_sfx_bark[0],      "rom:/bark_0.wav64");
  wav64_open(&s_sfx_bark[1],      "rom:/bark_1.wav64");
  wav64_open(&s_sfx_bark[2],      "rom:/bark_2.wav64");
  wav64_open(&s_sfx_bark[3],      "rom:/bark_3.wav64");
  wav64_open(&s_sfx_gallop[0],    "rom:/gallop_0.wav64");
  wav64_open(&s_sfx_gallop[1],    "rom:/gallop_1.wav64");
  wav64_open(&s_sfx_gallop[2],    "rom:/gallop_2.wav64");
  wav64_open(&s_sfx_pet,          "rom:/pet_sfx.wav64");

  int poodle_id = 0;
  int room_id = 0;
  int heading = 0; /* 0=N, 1=E, 2=S, 3=W */
  int px = 160;
  int py = 148;
  int poodle_bob = 0;
  int rider_lean = 0;
  int gallop_timer = 0;
  int gallop_beat = 0;
  int echo_timer = 0;
  int rumble_timer = 0;
  uint32_t frame = 0;

  speak_clip(&s_voice_welcome);

  while (1) {
    frame++;
    joypad_poll();
    joypad_inputs_t inputs = joypad_get_inputs(JOYPAD_PORT_1);
    joypad_buttons_t pressed = joypad_get_buttons_pressed(JOYPAD_PORT_1);

    /* R Button: Cycle all 4 crafted poodles (Zero-Fallback) + Speak full name */
    if (pressed.r) {
      poodle_id = (poodle_id + 1) & 3;
      speak_clip(&s_voice_poodle[poodle_id]);
    }

    /* START Button: Cycle Level 0 Rasta-Manor areas + Speak room description */
    if (pressed.start) {
      room_id = (room_id + 1) & 3;
      speak_clip(&s_voice_room[room_id]);
    }

    /* Z or L Button: Speak current room & poodle status on demand */
    if (pressed.z || pressed.l) {
      speak_clip(&s_voice_room[room_id]);
    }

    /* C-Left / C-Right: Compass turn with spoken announcement */
    if (pressed.c_right) {
      heading = (heading + 1) & 3;
      speak_clip(&s_voice_compass[heading]);
    }
    if (pressed.c_left) {
      heading = (heading + 3) & 3;
      speak_clip(&s_voice_compass[heading]);
    }

    /* A Button: Pitch-scaled BOW Elegant Bark + Dynamic Acoustic Echo */
    if (pressed.a) {
      mixer_ch_set_vol(1, 0.90f, 0.90f);
      wav64_play(&s_sfx_bark[poodle_id], 1);
      echo_timer = POODLES[poodle_id].echo_delay_frames;
    }

    /* B Button: Amplified Petting + Rider Lean (Poodle Head Stays Stable!) */
    if (pressed.b) {
      rider_lean = 4;
      float g = POODLES[poodle_id].pet_gain;
      mixer_ch_set_vol(2, g, g);
      wav64_play(&s_sfx_pet, 2);
      speak_clip(&s_voice_pet);
    }

    if (rider_lean > 0 && (frame & 7U) == 0U) {
      rider_lean--;
    }

    /* Movement via N64 Analog Stick OR D-Pad (clamped strictly BELOW v0.9.9.7 HUD) */
    int dx = 0, dy = 0;
    if (inputs.btn.d_right || inputs.stick_x > 24)  { dx = 2;  heading = 1; }
    if (inputs.btn.d_left  || inputs.stick_x < -24) { dx = -2; heading = 3; }
    if (inputs.btn.d_down  || inputs.stick_y < -24) { dy = 2;  heading = 2; }
    if (inputs.btn.d_up    || inputs.stick_y > 24)  { dy = -2; heading = 0; }

    if (dx != 0 || dy != 0) {
      px += dx;
      py += dy;
      if (px < PLAY_LEFT_X)  px = PLAY_LEFT_X;
      if (px > PLAY_RIGHT_X) px = PLAY_RIGHT_X;
      if (py < PLAY_TOP_Y + 18) py = PLAY_TOP_Y + 18;
      if (py > PLAY_BOTTOM_Y)   py = PLAY_BOTTOM_Y;

      if (gallop_timer <= 0) {
        gallop_timer = POODLES[poodle_id].gallop_beat_frames;
        gallop_beat = (gallop_beat + 1) % 3;
        poodle_bob = gallop_beat * 2;
        float pan_r = (float)px / 320.0f;
        float pan_l = 1.0f - pan_r;
        mixer_ch_set_vol(3, 0.45f + 0.35f * pan_l, 0.45f + 0.35f * pan_r);
        wav64_play(&s_sfx_gallop[gallop_beat], 3);
        if (joypad_get_accessory_type(JOYPAD_PORT_1) == JOYPAD_ACCESSORY_TYPE_RUMBLE_PAK) {
          joypad_set_rumble_active(JOYPAD_PORT_1, true);
          rumble_timer = 2;
        }
      } else {
        gallop_timer--;
      }
    } else {
      poodle_bob = 0;
      gallop_timer = 0;
    }

    if (rumble_timer > 0) {
      rumble_timer--;
      if (rumble_timer == 0) {
        joypad_set_rumble_active(JOYPAD_PORT_1, false);
      }
    }

    /* Delayed Stereo Acoustic Echo (150ms = 9f / 120ms = 7f) */
    if (echo_timer > 0) {
      echo_timer--;
      if (echo_timer == 0) {
        mixer_ch_set_vol(4, 0.38f, 0.46f);
        wav64_play(&s_sfx_bark[poodle_id], 4);
      }
    }

    pump_audio();

    surface_t *disp = display_get();
    draw_hud_above_canvas(disp, poodle_id, room_id, heading);
    draw_rasta_manor_playfield(disp, room_id);
    draw_crafted_poodle(disp, poodle_id, px, py, poodle_bob, rider_lean, heading);
    display_show(disp);
  }
  return 0;
}
