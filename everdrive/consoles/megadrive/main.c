/*
 * @license SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure Motorola 68000 Native Sega Mega Drive / Genesis ROM
 * Version 0.9.9.9.3 — Zero HTML, Zero JavaScript, Pure 68K Machine Code
 *
 * Hardware Features:
 *   - Sega VDP 320x224 (H40) with HUD strictly ABOVE playfield canvas (v0.9.9.7)
 *   - Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug),
 *     19.5 ft Sky Ramp, Garden (North Wind Chimes / South Subway),
 *     Dishwasher Room (insulated pipes + "Hot water supply: ON" red valve)
 *   - Zero-Fallback explicit definitions for all 4 crafted poodles
 *   - Head Stability: Poodle head sprite locked to gallop bob, independent of rider lean
 *   - SN76489 PSG ($C00011) 400ms / 300ms 1-2-3 gallop rhythms & pitch-scaled BOW barks + echo
 *   - Yamaha YM2612 Channel 6 DAC ($A04000/$2A) 8 kHz 8-bit PCM Self-Voicing Speech!
 */

#include <stdint.h>
#include "voice_pcm.h"

extern volatile uint32_t vblank_counter;

/* Hardware Register Pointers */
#define VDP_DATA    (*(volatile uint16_t *)0x00C00000)
#define VDP_DATA32  (*(volatile uint32_t *)0x00C00000)
#define VDP_CTRL    (*(volatile uint16_t *)0x00C00004)
#define VDP_CTRL32  (*(volatile uint32_t *)0x00C00004)
#define PSG_PORT    (*(volatile uint8_t  *)0x00C00011)

#define IO_CTRL1    (*(volatile uint8_t  *)0x00A10009)
#define IO_DATA1    (*(volatile uint8_t  *)0x00A10003)

#define YM_ADDR0    (*(volatile uint8_t  *)0x00A04000)
#define YM_DATA0    (*(volatile uint8_t  *)0x00A04001)

/* Button bitmask (active high after decoding) */
#define BTN_UP      0x0001U
#define BTN_DOWN    0x0002U
#define BTN_LEFT    0x0004U
#define BTN_RIGHT   0x0008U
#define BTN_B       0x0010U
#define BTN_C       0x0020U
#define BTN_A       0x0040U
#define BTN_START   0x0080U

/* VRAM Layout */
#define VRAM_PLANE_A  0xC000U
#define VRAM_PLANE_B  0xE000U
#define VRAM_SAT      0xF000U

/* ---- VDP Helpers ---- */

static void vdp_set_reg(uint8_t reg, uint8_t val) {
  VDP_CTRL = (uint16_t)(0x8000U | ((uint16_t)reg << 8) | val);
}

static void vdp_set_vram_write(uint16_t addr) {
  uint32_t cmd = 0x40000000UL | (((uint32_t)(addr & 0x3FFFU)) << 16) | ((uint32_t)(addr >> 14));
  VDP_CTRL32 = cmd;
}

static void vdp_set_cram_write(uint16_t byte_offset) {
  uint32_t cmd = 0xC0000000UL | (((uint32_t)(byte_offset & 0x7FU)) << 16);
  VDP_CTRL32 = cmd;
}

static void vdp_wait_vblank(void) {
  uint32_t cur = vblank_counter;
  while (vblank_counter == cur) {
    /* Wait for Level 6 VBlank interrupt */
  }
}

/* ---- YM2612 Channel 6 DAC Self-Voicing Speech ---- */

static void ym_write(uint8_t reg, uint8_t val) {
  while (YM_ADDR0 & 0x80U) {}
  YM_ADDR0 = reg;
  while (YM_ADDR0 & 0x80U) {}
  YM_DATA0 = val;
}

static void ym_init_dac(void) {
  ym_write(0x2B, 0x80); /* Enable Channel 6 DAC mode */
  ym_write(0xB6, 0xC0); /* Pan Channel 6 L+R stereo */
}

static void ym_play_pcm(const uint8_t *pcm, uint32_t len) {
  for (uint32_t i = 0; i < len; ++i) {
    YM_ADDR0 = 0x2A;
    YM_DATA0 = pcm[i];
    /* Calibrated 68000 @ 7.67 MHz delay loop (~958 cycles -> ~8.0 kHz playback) */
    for (volatile uint16_t d = 0; d < 52U; ++d) {
      __asm__ volatile ("nop");
    }
  }
  /* Silence DAC smoothly at center (0x80) */
  YM_ADDR0 = 0x2A;
  YM_DATA0 = 0x80;
}

/* ---- SN76489 PSG Audio Synthesis ---- */

static void psg_silence_all(void) {
  PSG_PORT = 0x9F;
  PSG_PORT = 0xBF;
  PSG_PORT = 0xDF;
  PSG_PORT = 0xFF;
}

static void psg_tone(uint8_t ch, uint16_t divider, uint8_t atten) {
  uint8_t latch = (uint8_t)(0x80U | ((ch & 3U) << 5) | (divider & 0x0FU));
  uint8_t data  = (uint8_t)((divider >> 4) & 0x3FU);
  uint8_t vol   = (uint8_t)(0x90U | ((ch & 3U) << 5) | (atten & 0x0FU));
  PSG_PORT = latch;
  PSG_PORT = data;
  PSG_PORT = vol;
}

/* ---- 3-Button Mega Drive Controller Reader ---- */

static uint16_t read_controller1(void) {
  uint8_t hi, lo;
  IO_DATA1 = 0x40; /* TH = 1 */
  __asm__ volatile ("nop\nnop\nnop\nnop");
  hi = IO_DATA1;
  IO_DATA1 = 0x00; /* TH = 0 */
  __asm__ volatile ("nop\nnop\nnop\nnop");
  lo = IO_DATA1;
  IO_DATA1 = 0x40;

  uint16_t state = 0;
  if (!(hi & 0x01U)) state |= BTN_UP;
  if (!(hi & 0x02U)) state |= BTN_DOWN;
  if (!(hi & 0x04U)) state |= BTN_LEFT;
  if (!(hi & 0x08U)) state |= BTN_RIGHT;
  if (!(hi & 0x10U)) state |= BTN_B;
  if (!(hi & 0x20U)) state |= BTN_C;
  if (!(lo & 0x10U)) state |= BTN_A;
  if (!(lo & 0x20U)) state |= BTN_START;
  return state;
}

/* ---- Minimal Crisp 8x8 ASCII Font & Tile Uploader ---- */

typedef struct {
  char ch;
  uint8_t rows[8];
} glyph8_t;

static const glyph8_t FONT_TABLE[] = {
  {' ', {0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00}},
  {'!', {0x18,0x18,0x18,0x18,0x18,0x00,0x18,0x00}},
  {'-', {0x00,0x00,0x00,0x7E,0x00,0x00,0x00,0x00}},
  {'.', {0x00,0x00,0x00,0x00,0x00,0x18,0x18,0x00}},
  {':', {0x00,0x18,0x18,0x00,0x18,0x18,0x00,0x00}},
  {'0', {0x3C,0x66,0x6E,0x76,0x66,0x66,0x3C,0x00}},
  {'1', {0x18,0x38,0x18,0x18,0x18,0x18,0x7E,0x00}},
  {'2', {0x3C,0x66,0x06,0x1C,0x30,0x60,0x7E,0x00}},
  {'3', {0x3C,0x66,0x06,0x1C,0x06,0x66,0x3C,0x00}},
  {'4', {0x0C,0x1C,0x3C,0x6C,0x7E,0x0C,0x0C,0x00}},
  {'5', {0x7E,0x60,0x7C,0x06,0x06,0x66,0x3C,0x00}},
  {'6', {0x3C,0x60,0x7C,0x66,0x66,0x66,0x3C,0x00}},
  {'7', {0x7E,0x06,0x0C,0x18,0x30,0x30,0x30,0x00}},
  {'8', {0x3C,0x66,0x66,0x3C,0x66,0x66,0x3C,0x00}},
  {'9', {0x3C,0x66,0x66,0x3E,0x06,0x0C,0x38,0x00}},
  {'A', {0x18,0x3C,0x66,0x66,0x7E,0x66,0x66,0x00}},
  {'B', {0x7C,0x66,0x66,0x7C,0x66,0x66,0x7C,0x00}},
  {'C', {0x3C,0x66,0x60,0x60,0x60,0x66,0x3C,0x00}},
  {'D', {0x78,0x6C,0x66,0x66,0x66,0x6C,0x78,0x00}},
  {'E', {0x7E,0x60,0x60,0x7C,0x60,0x60,0x7E,0x00}},
  {'F', {0x7E,0x60,0x60,0x7C,0x60,0x60,0x60,0x00}},
  {'G', {0x3C,0x66,0x60,0x6E,0x66,0x66,0x3E,0x00}},
  {'H', {0x66,0x66,0x66,0x7E,0x66,0x66,0x66,0x00}},
  {'I', {0x3C,0x18,0x18,0x18,0x18,0x18,0x3C,0x00}},
  {'J', {0x1E,0x0C,0x0C,0x0C,0x6C,0x6C,0x38,0x00}},
  {'K', {0x66,0x6C,0x78,0x70,0x78,0x6C,0x66,0x00}},
  {'L', {0x60,0x60,0x60,0x60,0x60,0x60,0x7E,0x00}},
  {'M', {0x63,0x77,0x7F,0x6B,0x63,0x63,0x63,0x00}},
  {'N', {0x66,0x76,0x7E,0x7E,0x6E,0x66,0x66,0x00}},
  {'O', {0x3C,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}},
  {'P', {0x7C,0x66,0x66,0x7C,0x60,0x60,0x60,0x00}},
  {'Q', {0x3C,0x66,0x66,0x66,0x6A,0x6C,0x36,0x00}},
  {'R', {0x7C,0x66,0x66,0x7C,0x6C,0x66,0x66,0x00}},
  {'S', {0x3C,0x66,0x60,0x3C,0x06,0x66,0x3C,0x00}},
  {'T', {0x7E,0x18,0x18,0x18,0x18,0x18,0x18,0x00}},
  {'U', {0x66,0x66,0x66,0x66,0x66,0x66,0x3C,0x00}},
  {'V', {0x66,0x66,0x66,0x66,0x66,0x3C,0x18,0x00}},
  {'W', {0x63,0x63,0x63,0x6B,0x7F,0x77,0x63,0x00}},
  {'X', {0x66,0x66,0x3C,0x18,0x3C,0x66,0x66,0x00}},
  {'Y', {0x66,0x66,0x66,0x3C,0x18,0x18,0x18,0x00}},
  {'Z', {0x7E,0x06,0x0C,0x18,0x30,0x60,0x7E,0x00}},
};

static void upload_4bpp_tile(uint16_t tile_idx, const uint32_t rows[8]) {
  vdp_set_vram_write((uint16_t)(tile_idx << 5));
  for (uint8_t y = 0; y < 8; ++y) {
    VDP_DATA32 = rows[y];
  }
}

static void upload_1bpp_glyph(uint16_t tile_idx, const uint8_t bmp[8], uint32_t fg) {
  uint32_t rows[8];
  for (uint8_t y = 0; y < 8; ++y) {
    uint32_t word = 0;
    for (uint8_t x = 0; x < 8; ++x) {
      word <<= 4;
      if (bmp[y] & (uint8_t)(0x80U >> x)) word |= (fg & 0x0FU);
    }
    rows[y] = word;
  }
  upload_4bpp_tile(tile_idx, rows);
}

static void vdp_init_all(void) {
  /* Standard H40 (320x224) VDP register setup */
  vdp_set_reg(0x00, 0x04);
  vdp_set_reg(0x01, 0x74); /* Display ON, VBlank IRQ ON, Mega Drive mode */
  vdp_set_reg(0x02, (uint8_t)(VRAM_PLANE_A >> 10));
  vdp_set_reg(0x03, 0x00);
  vdp_set_reg(0x04, (uint8_t)(VRAM_PLANE_B >> 13));
  vdp_set_reg(0x05, (uint8_t)(VRAM_SAT >> 9));
  vdp_set_reg(0x07, 0x00); /* Backdrop color 0 (Deep Indigo) */
  vdp_set_reg(0x0B, 0x00);
  vdp_set_reg(0x0C, 0x81); /* H40 320px wide */
  vdp_set_reg(0x0D, 0x3F);
  vdp_set_reg(0x0F, 0x02); /* Auto-increment 2 bytes */
  vdp_set_reg(0x10, 0x01); /* 64x32 tilemap */

  /* Upload CRAM Palettes (9-bit 0000BBB0GGG0RRR0) */
  static const uint16_t PAL0[16] = {
    0x0420, /* 0: Deep Indigo HUD background */
    0x0EEE, /* 1: Pure White text & ceramic tile */
    0x0AAE, /* 2: Floor Foyer Pink Ceramic */
    0x0CCE, /* 3: Pink Ceramic Highlight */
    0x0888, /* 4: Ceramic Grout */
    0x00CE, /* 5: Gold HUD Divider */
    0x0446, /* 6: Manor Brick */
    0x0E82, /* 7: 19.5 ft Sky Ramp Blue */
    0x0EE6, /* 8: Sky Ramp Cyan */
    0x000E, /* 9: Dishwasher Red Hot Water Valve */
    0x02A2, /* 10: Garden Emerald Lawn */
    0x04E4, /* 11: Garden Chime Accent */
    0x06AE, /* 12: Abigay Apricot Coat */
    0x048C, /* 13: Anninne Shiny Tan Coat */
    0x06CE, /* 14: Dymond Peach-Yellowish Coat */
    0x08EE  /* 15: Abigail Cream-Marigold Coat */
  };
  vdp_set_cram_write(0);
  for (uint8_t i = 0; i < 16; ++i) VDP_DATA = PAL0[i];

  /* Upload ASCII font at tile indices matching ASCII codes */
  static const uint32_t BLANK_TILE[8] = {0,0,0,0,0,0,0,0};
  upload_4bpp_tile(0, BLANK_TILE);
  for (uint16_t i = 0; i < (uint16_t)(sizeof(FONT_TABLE) / sizeof(FONT_TABLE[0])); ++i) {
    upload_1bpp_glyph((uint16_t)FONT_TABLE[i].ch, FONT_TABLE[i].rows, 1U);
  }

  /* Architectural Tiles ($01..$07) */
  static const uint32_t T_DIV[8] = {
    0x00000000UL,0x00000000UL,0x55555555UL,0x11111111UL,
    0x55555555UL,0x00000000UL,0x00000000UL,0x00000000UL
  };
  static const uint32_t T_PINK[8] = {
    0x33333332UL,0x32222222UL,0x32222222UL,0x32222222UL,
    0x32222222UL,0x32222222UL,0x32222222UL,0x22222224UL
  };
  static const uint32_t T_WHITE[8] = {
    0x11111114UL,0x11111114UL,0x11111114UL,0x11111114UL,
    0x11111114UL,0x11111114UL,0x11111114UL,0x44444444UL
  };
  static const uint32_t T_WALL[8] = {
    0x66666666UL,0x64446444UL,0x64446444UL,0x66666666UL,
    0x44644464UL,0x44644464UL,0x66666666UL,0x44444444UL
  };
  static const uint32_t T_RAMP[8] = {
    0x77711777UL,0x77188177UL,0x71877817UL,0x18777781UL,
    0x77711777UL,0x77188177UL,0x71877817UL,0x18777781UL
  };
  static const uint32_t T_VALVE[8] = {
    0x00411400UL,0x00411400UL,0x09999990UL,0x99199199UL,
    0x09999990UL,0x00411400UL,0x00411400UL,0x00411400UL
  };
  static const uint32_t T_GARDEN[8] = {
    0xAAABAAAAUL,0xAAAAAAAAUL,0xAAAAABAAUL,0xAAAAAAAAUL,
    0xABAAAAAAUL,0xAAAAAAAAUL,0xAAAAAABAUL,0xAAAAAAAAUL
  };

  upload_4bpp_tile(1, T_DIV);
  upload_4bpp_tile(2, T_PINK);
  upload_4bpp_tile(3, T_WHITE);
  upload_4bpp_tile(4, T_WALL);
  upload_4bpp_tile(5, T_RAMP);
  upload_4bpp_tile(6, T_VALVE);
  upload_4bpp_tile(7, T_GARDEN);

  /* 4 Explicit Crafted Poodle Sprite Tiles ($80..$8B: Head/Body/Rider per poodle) */
  static const uint32_t COAT_COLORS[4] = { 12U, 13U, 14U, 15U };
  for (uint16_t p = 0; p < 4; ++p) {
    uint32_t c = COAT_COLORS[p];
    uint32_t head[8] = {
      (c<<20)|(c<<16)|(c<<12),
      (c<<24)|(c<<20)|(5U<<16)|(c<<12)|(c<<8),
      (c<<24)|(c<<20)|(c<<16)|(c<<12)|(c<<8)|(c<<4),
      (c<<24)|(c<<20)|(1U<<16)|(c<<12)|(c<<8)|(1U<<4)|6U, /* warm dry nose + mirror shine */
      (c<<24)|(c<<20)|(c<<16)|(c<<12)|(c<<8),
      (c<<20)|(c<<16)|(c<<12),
      (5U<<16)|(5U<<12),
      0UL
    };
    uint32_t body[8] = {
      (c<<28),
      (c<<28)|(c<<24),
      (c<<24)|(c<<20)|(c<<16)|(c<<12)|(c<<8)|(c<<4),
      (c<<24)|(c<<20)|(5U<<16)|(c<<12)|(c<<8)|(c<<4)|c,
      (c<<24)|(c<<20)|(c<<16)|(c<<12)|(c<<8)|(c<<4)|c,
      (c<<20)|(c<<16)|(c<<12)|(c<<8)|(c<<4),
      (c<<20)|(c<<4),
      (6U<<20)|(6U<<4)
    };
    uint32_t rider[8] = {
      (5U<<16)|(5U<<12),
      (5U<<20)|(1U<<16)|(1U<<12)|(5U<<8),
      (5U<<16)|(5U<<12),
      (7U<<20)|(7U<<16)|(7U<<12)|(7U<<8),
      (7U<<20)|(5U<<16)|(5U<<12)|(7U<<8),
      (7U<<20)|(7U<<16)|(7U<<12)|(7U<<8),
      (7U<<16)|(7U<<12),
      0UL
    };
    uint16_t p_base = (uint16_t)(0x80U + (uint16_t)((p << 1) + p));
    upload_4bpp_tile((uint16_t)(p_base + 0U), head);
    upload_4bpp_tile((uint16_t)(p_base + 1U), body);
    upload_4bpp_tile((uint16_t)(p_base + 2U), rider);
  }
}

static void vdp_put_tile(uint16_t plane_base, uint16_t col, uint16_t row, uint16_t tile_attr) {
  uint16_t addr = (uint16_t)(plane_base + (((row << 6) + col) << 1));
  vdp_set_vram_write(addr);
  VDP_DATA = tile_attr;
}

static void vdp_print_str(uint16_t col, uint16_t row, const char *s) {
  uint16_t addr = (uint16_t)(VRAM_PLANE_A + (((row << 6) + col) << 1));
  vdp_set_vram_write(addr);
  while (*s) {
    VDP_DATA = (uint16_t)(0x8000U | (uint8_t)(*s++)); /* High-priority HUD text */
  }
}

/* ---- Zero-Fallback Crafted Poodle & Room Tables ---- */

static const char *const POODLE_NAMES[4] = {
  "ABIGAY ROSE KONE      ",
  "ANNINNE-AMELIA ROSE J.",
  "DYMOND DAISY QIN-R.   ",
  "ABIGAIL MARIGOLD KEN. "
};

static const char *const ROOM_NAMES[4] = {
  "FLOOR FOYER ",
  "SKY RAMP19.5",
  "GARDEN CHIME",
  "DISHWASH:ON "
};

/* Gallop cadence frames per beat: 400ms (24f = 8f/beat) Std A, 300ms (18f = 6f/beat) Std AA */
static const uint8_t GALLOP_BEAT_FRAMES[4] = { 8U, 8U, 8U, 6U };
static const uint16_t BARK_PSG_DIV[4]      = { 210U, 175U, 248U, 192U };
static const uint8_t BARK_ECHO_FRAMES[4]   = { 9U, 7U, 9U, 9U };

static void speak_poodle(uint8_t id) {
  if (id == 0U) ym_play_pcm(voice_abigay_pcm, VOICE_ABIGAY_LEN);
  else if (id == 1U) ym_play_pcm(voice_anninne_pcm, VOICE_ANNINNE_LEN);
  else if (id == 2U) ym_play_pcm(voice_dymond_pcm, VOICE_DYMOND_LEN);
  else ym_play_pcm(voice_abigail_pcm, VOICE_ABIGAIL_LEN);
}

static void speak_room(uint8_t id) {
  if (id == 0U) ym_play_pcm(voice_foyer_pcm, VOICE_FOYER_LEN);
  else if (id == 1U) ym_play_pcm(voice_skyramp_pcm, VOICE_SKYRAMP_LEN);
  else if (id == 2U) ym_play_pcm(voice_garden_pcm, VOICE_GARDEN_LEN);
  else ym_play_pcm(voice_dishwasher_pcm, VOICE_DISHWASHER_LEN);
}

static void draw_hud_above_canvas(uint8_t poodle_id, uint8_t room_id) {
  /* Strictly Rows 0..4 ABOVE the Playfield Canvas (v0.9.9.7) */
  vdp_print_str(1, 0, "POODLE RIDE ADVENTURE  LEVEL 0        ");
  vdp_print_str(1, 1, POODLE_NAMES[poodle_id]);
  vdp_print_str(25, 1, ROOM_NAMES[room_id]);
  vdp_print_str(1, 2, "HUD ABOVE  RAMP:19.5FT  HOT WATER: ON ");
  vdp_print_str(1, 3, "A:BARK B:PET C:POODLE START:ROOM      ");
  for (uint16_t c = 0; c < 40; ++c) {
    vdp_put_tile(VRAM_PLANE_A, c, 4, 0x8001U);
  }
}

static void draw_playfield_below_hud(uint8_t room_id) {
  /* Strictly Rows 5..27 BELOW HUD */
  for (uint16_t r = 5; r < 28; ++r) {
    for (uint16_t c = 0; c < 40; ++c) {
      uint16_t tile;
      if (r == 5 || r == 27 || c == 0 || c == 39) {
        tile = 4U; /* Manor wall */
      } else if (room_id == 2U) {
        tile = 7U; /* Garden emerald lawn */
      } else if (r <= 8 && c >= 16 && c <= 23) {
        tile = 5U; /* 19.5 ft Sky Ramp portal */
      } else if (r == 7 && c == 34) {
        tile = 6U; /* Dishwasher insulated pipe + red valve ON */
      } else {
        /* Floor Foyer pink-and-white ceramic checkerboard (NO rug) */
        tile = ((r ^ c) & 1U) ? 3U : 2U;
      }
      vdp_put_tile(VRAM_PLANE_B, c, r, tile);
    }
  }
}

static void update_vdp_sprites(uint8_t poodle_id, int16_t px, int16_t py,
                               int16_t poodle_bob, int16_t rider_lean) {
  uint16_t base_tile = (uint16_t)(0x80U + (uint16_t)(((uint16_t)poodle_id << 1) + poodle_id));
  vdp_set_vram_write(VRAM_SAT);

  /* Sprite 0: Poodle Head (locked strictly to poodle_bob, independent of rider_lean!) */
  VDP_DATA = (uint16_t)(128 + py - poodle_bob);
  VDP_DATA = 0x0001U; /* 8x8, next link = 1 */
  VDP_DATA = (uint16_t)(0x8000U | (base_tile + 0U));
  VDP_DATA = (uint16_t)(128 + px + 8);

  /* Sprite 1: Poodle Body + 45-deg tail */
  VDP_DATA = (uint16_t)(128 + py + 4 - poodle_bob);
  VDP_DATA = 0x0002U; /* 8x8, next link = 2 */
  VDP_DATA = (uint16_t)(0x8000U | (base_tile + 1U));
  VDP_DATA = (uint16_t)(128 + px);

  /* Sprite 2: Rider (leans forward smoothly while poodle head stays majestic!) */
  VDP_DATA = (uint16_t)(128 + py - 4 + rider_lean);
  VDP_DATA = 0x0000U; /* 8x8, end of sprite list */
  VDP_DATA = (uint16_t)(0x8000U | (base_tile + 2U));
  VDP_DATA = (uint16_t)(128 + px + 1);
}

int main(void) {
  IO_CTRL1 = 0x40;
  IO_DATA1 = 0x40;
  psg_silence_all();
  ym_init_dac();
  vdp_init_all();

  uint8_t poodle_id = 0U;
  uint8_t room_id = 0U;
  int16_t px = 152;
  int16_t py = 128;
  int16_t poodle_bob = 0;
  int16_t rider_lean = 0;
  uint8_t gallop_timer = 0U;
  uint8_t gallop_beat = 0U;
  uint8_t echo_timer = 0U;
  uint8_t psg_decay = 0U;
  uint16_t prev_pad = 0U;
  uint32_t frame = 0U;

  draw_hud_above_canvas(poodle_id, room_id);
  draw_playfield_below_hud(room_id);
  update_vdp_sprites(poodle_id, px, py, poodle_bob, rider_lean);

  /* Spoken welcome announcement directly through YM2612 DAC */
  ym_play_pcm(voice_welcome_pcm, VOICE_WELCOME_LEN);

  for (;;) {
    vdp_wait_vblank();
    frame++;

    uint16_t pad = read_controller1();
    uint16_t pressed = (uint16_t)(pad & (uint16_t)(~prev_pad));
    prev_pad = pad;

    if (pressed & BTN_C) {
      poodle_id = (uint8_t)((poodle_id + 1U) & 3U);
      draw_hud_above_canvas(poodle_id, room_id);
      update_vdp_sprites(poodle_id, px, py, poodle_bob, rider_lean);
      speak_poodle(poodle_id);
    }

    if (pressed & BTN_START) {
      room_id = (uint8_t)((room_id + 1U) & 3U);
      draw_hud_above_canvas(poodle_id, room_id);
      draw_playfield_below_hud(room_id);
      update_vdp_sprites(poodle_id, px, py, poodle_bob, rider_lean);
      speak_room(room_id);
    }

    if (pressed & BTN_A) {
      psg_tone(0, BARK_PSG_DIV[poodle_id], 2);
      psg_decay = 10U;
      echo_timer = BARK_ECHO_FRAMES[poodle_id];
    }

    if (pressed & BTN_B) {
      rider_lean = 3;
      update_vdp_sprites(poodle_id, px, py, poodle_bob, rider_lean);
      ym_play_pcm(voice_pet_pcm, VOICE_PET_LEN);
    }

    if (rider_lean > 0 && ((frame & 7U) == 0U)) {
      rider_lean--;
    }

    uint8_t moving = 0U;
    if ((pad & BTN_RIGHT) && px < 292) { px += 2; moving = 1U; }
    if ((pad & BTN_LEFT)  && px > 16)  { px -= 2; moving = 1U; }
    if ((pad & BTN_DOWN)  && py < 196) { py += 2; moving = 1U; }
    if ((pad & BTN_UP)    && py > 52)  { py -= 2; moving = 1U; } /* Strictly BELOW HUD */

    if (moving) {
      if (gallop_timer == 0U) {
        gallop_timer = GALLOP_BEAT_FRAMES[poodle_id];
        gallop_beat = (uint8_t)(gallop_beat + 1U);
        if (gallop_beat >= 3U) gallop_beat = 0U;
        poodle_bob = (int16_t)gallop_beat;
        static const uint16_t GALLOP_DIV[3] = { 420U, 360U, 460U };
        psg_tone(1, GALLOP_DIV[gallop_beat], 5);
        psg_decay = 5U;
      } else {
        gallop_timer--;
      }
    } else {
      poodle_bob = 0;
      gallop_timer = 0U;
    }

    if (echo_timer > 0U) {
      echo_timer--;
      if (echo_timer == 0U) {
        psg_tone(2, BARK_PSG_DIV[poodle_id], 7);
        psg_decay = 7U;
      }
    }

    if (psg_decay > 0U) {
      psg_decay--;
      if (psg_decay == 0U) psg_silence_all();
    }

    update_vdp_sprites(poodle_id, px, py, poodle_bob, rider_lean);
  }
  return 0;
}
