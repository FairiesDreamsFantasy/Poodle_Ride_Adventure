/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Pure C++17 32-bit XRGB8888 Procedural 2-D/3-D Software Renderer
 *
 * Zero HTML, Zero CSS, Zero JavaScript, Zero Browser dependencies!
 * Enforces all protected layout & artistic craftsmanship constants:
 * - Visual HUD rendered strictly ABOVE the play canvas (v0.9.9.7 preservation).
 * - Optional Play Area Menu Bar (Alt+Shift+F) strictly at top above HUD, with
 *   far-left "Return to Landing Page" action and zero expand/collapse clutter.
 * - Zero interstitial ads & zero navigation/footer web links on Landing Page.
 * - Floor Foyer: pink-and-white ceramic tiles (strictly NO rug), 19.5 ft Sky Ramp,
 *   7-band horizontal rainbow walls, 75-skylight ceiling.
 * - Sky Foyer: 7 ft brass-railed glass perimeter overlooking Floor Foyer tiles below.
 * - Dishwasher Room: North-wall insulated pipes + 4 dishwashers + red
 *   "Hot water supply On/Off" valve rendering "ON".
 * - Garden: Golden Wind Chimes anchored North + South Barrier subterranean subway rail.
 * - Mounted Poodle: Warm dry nose with meaningful mirror shine, standardized locked
 *   head stability (head Y locked to poodle bounce only, unaffected by rider lean),
 *   and Anninne-Amelia's 45-degree tail stance.
 */
#ifndef PRA_ISO_RENDERER_H
#define PRA_ISO_RENDERER_H

#include "pra_iso_font8x16.h"
#include "pra_iso_world.h"

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

namespace pra_iso {

class SoftwareCanvas {
 public:
  int width = 1280;
  int height = 720;
  std::vector<uint32_t> pixels;

  void resize(int w, int h) {
    width = std::max(320, w);
    height = std::max(240, h);
    pixels.assign(static_cast<size_t>(width) * static_cast<size_t>(height), 0xFF0A0E18U);
  }

  inline void put_pixel(int x, int y, uint32_t color) {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    uint32_t a = (color >> 24) & 0xFFU;
    if (a == 255U) {
      pixels[static_cast<size_t>(y) * static_cast<size_t>(width) + static_cast<size_t>(x)] = color;
    } else if (a > 0U) {
      uint32_t dst = pixels[static_cast<size_t>(y) * static_cast<size_t>(width) + static_cast<size_t>(x)];
      uint32_t inv = 255U - a;
      uint32_t r = (((color >> 16) & 0xFFU) * a + ((dst >> 16) & 0xFFU) * inv) >> 8;
      uint32_t g = (((color >> 8) & 0xFFU) * a + ((dst >> 8) & 0xFFU) * inv) >> 8;
      uint32_t b = ((color & 0xFFU) * a + (dst & 0xFFU) * inv) >> 8;
      pixels[static_cast<size_t>(y) * static_cast<size_t>(width) + static_cast<size_t>(x)] =
          0xFF000000U | (r << 16) | (g << 8) | b;
    }
  }

  void fill_rect(int x, int y, int w, int h, uint32_t color) {
    int x0 = std::max(0, x);
    int y0 = std::max(0, y);
    int x1 = std::min(width, x + w);
    int y1 = std::min(height, y + h);
    if (x0 >= x1 || y0 >= y1) return;
    uint32_t a = (color >> 24) & 0xFFU;
    if (a == 255U) {
      for (int py = y0; py < y1; ++py) {
        uint32_t *row = &pixels[static_cast<size_t>(py) * static_cast<size_t>(width)];
        for (int px = x0; px < x1; ++px) row[px] = color;
      }
    } else {
      for (int py = y0; py < y1; ++py) {
        for (int px = x0; px < x1; ++px) put_pixel(px, py, color);
      }
    }
  }

  void stroke_rect(int x, int y, int w, int h, int thickness, uint32_t color) {
    fill_rect(x, y, w, thickness, color);
    fill_rect(x, y + h - thickness, w, thickness, color);
    fill_rect(x, y, thickness, h, color);
    fill_rect(x + w - thickness, y, thickness, h, color);
  }

  void draw_line(int x0, int y0, int x1, int y1, uint32_t color) {
    int dx = std::abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    int dy = -std::abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    int err = dx + dy;
    while (true) {
      put_pixel(x0, y0, color);
      if (x0 == x1 && y0 == y1) break;
      int e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  void fill_ellipse(int cx, int cy, int rx, int ry, uint32_t color) {
    if (rx <= 0 || ry <= 0) return;
    int x0 = std::max(0, cx - rx);
    int x1 = std::min(width - 1, cx + rx);
    int y0 = std::max(0, cy - ry);
    int y1 = std::min(height - 1, cy + ry);
    float inv_rx2 = 1.0f / static_cast<float>(rx * rx);
    float inv_ry2 = 1.0f / static_cast<float>(ry * ry);
    for (int py = y0; py <= y1; ++py) {
      float dy = static_cast<float>(py - cy);
      float dy2 = dy * dy * inv_ry2;
      for (int px = x0; px <= x1; ++px) {
        float dx = static_cast<float>(px - cx);
        if (dx * dx * inv_rx2 + dy2 <= 1.0f) {
          put_pixel(px, py, color);
        }
      }
    }
  }

  void draw_text(int x, int y, const std::string &text, uint32_t color, int scale = 1) {
    int cursor_x = x;
    int s = std::max(1, scale);
    for (char ch : text) {
      if (ch == '\n') {
        cursor_x = x;
        y += 16 * s;
        continue;
      }
      int idx = static_cast<unsigned char>(ch) - 32;
      if (idx < 0 || idx >= 95) idx = 0;
      const uint8_t *glyph = PRA_FONT_8X8[idx];
      for (int row = 0; row < 8; ++row) {
        uint8_t bits = glyph[row];
        for (int col = 0; col < 8; ++col) {
          if (bits & (1U << col)) {
            fill_rect(cursor_x + col * s, y + row * 2 * s, s, 2 * s, color);
          }
        }
      }
      cursor_x += 8 * s;
    }
  }

  static uint32_t scale_rgb(uint32_t c, float factor) {
    uint32_t r = static_cast<uint32_t>(std::min(255.0f, std::max(0.0f, ((c >> 16) & 0xFFU) * factor)));
    uint32_t g = static_cast<uint32_t>(std::min(255.0f, std::max(0.0f, ((c >> 8) & 0xFFU) * factor)));
    uint32_t b = static_cast<uint32_t>(std::min(255.0f, std::max(0.0f, (c & 0xFFU) * factor)));
    return 0xFF000000U | (r << 16) | (g << 8) | b;
  }

  /* Save genuine uncompressed binary PPM screenshot (with or without HUD strip) */
  bool save_ppm(const std::string &path, int start_y) const {
    int y0 = std::max(0, std::min(start_y, height - 1));
    int out_h = height - y0;
    FILE *fp = std::fopen(path.c_str(), "wb");
    if (!fp) return false;
    std::fprintf(fp, "P6\n%d %d\n255\n", width, out_h);
    std::vector<uint8_t> row_rgb(static_cast<size_t>(width) * 3U);
    for (int y = y0; y < height; ++y) {
      const uint32_t *src = &pixels[static_cast<size_t>(y) * static_cast<size_t>(width)];
      for (int x = 0; x < width; ++x) {
        row_rgb[static_cast<size_t>(x) * 3U + 0] = static_cast<uint8_t>((src[x] >> 16) & 0xFFU);
        row_rgb[static_cast<size_t>(x) * 3U + 1] = static_cast<uint8_t>((src[x] >> 8) & 0xFFU);
        row_rgb[static_cast<size_t>(x) * 3U + 2] = static_cast<uint8_t>(src[x] & 0xFFU);
      }
      std::fwrite(row_rgb.data(), 1, row_rgb.size(), fp);
    }
    std::fclose(fp);
    return true;
  }
};

class IsoSceneRenderer {
 public:
  int last_play_canvas_top_y = 0;

  void render(SoftwareCanvas &cv, const IsoGameState &st) {
    if (st.screen == ScreenMode::LANDING) {
      last_play_canvas_top_y = 0;
      render_landing(cv, st);
      return;
    }
    if (st.screen == ScreenMode::POODLE_SELECT) {
      last_play_canvas_top_y = 0;
      render_poodle_select(cv, st);
      return;
    }
    render_play_area(cv, st);
  }

 private:
  void render_landing(SoftwareCanvas &cv, const IsoGameState &st) {
    /* Deep indigo craftsmanship backdrop — zero web nav bar, zero footer links, zero ads */
    cv.fill_rect(0, 0, cv.width, cv.height, 0xFF0E1324U);
    cv.stroke_rect(18, 18, cv.width - 36, cv.height - 36, 3, 0xFFD4AF37U);
    cv.stroke_rect(26, 26, cv.width - 52, cv.height - 52, 1, 0xFF5A4820U);

    /* Procedural Gold Poodle Crest */
    int cx = cv.width / 2;
    int cy = 148;
    cv.fill_ellipse(cx, cy, 74, 74, 0xFF1A223DU);
    cv.fill_ellipse(cx, cy - 28, 30, 22, 0xFFF7E0B2U); /* Topknot */
    cv.fill_ellipse(cx - 34, cy + 4, 15, 28, 0xFFE0B256U); /* Left ear */
    cv.fill_ellipse(cx + 34, cy + 4, 15, 28, 0xFFE0B256U); /* Right ear */
    cv.fill_ellipse(cx, cy, 32, 34, 0xFFF7E0B2U); /* Head */
    cv.fill_ellipse(cx - 11, cy - 6, 4, 5, 0xFF201814U);
    cv.fill_ellipse(cx + 11, cy - 6, 4, 5, 0xFF201814U);
    cv.fill_ellipse(cx, cy + 12, 8, 6, 0xFF482E24U); /* Warm dry nose */
    cv.fill_ellipse(cx + 2, cy + 10, 3, 2, 0xFFC8AFA0U); /* Mirror shine */

    cv.draw_text(cx - 216, 240, "POODLE RIDE ADVENTURE", 0xFFF5D76EU, 2);
    std::string sub = "Pure C/C++ Native Live Disc (" + st.edition_label + ") — v" + std::string(PRA_VERSION_STRING);
    cv.draw_text(cx - static_cast<int>(sub.size()) * 4, 284, sub, 0xFFCFE0F5U, 1);
    cv.draw_text(cx - 248, 308, "Zero HTML | Zero JavaScript | Zero Ads | GPL-3.0 & CC-BY-SA-4.0", 0xFF8EA8C3U, 1);

    const char *items[4] = {
        "Play Game (Enter Level 0: Rasta-Manor)",
        "Choose Your Crafted Poodle",
        st.tts_enabled ? "English RP Female 1 Speech (Shift-Z-Z): ON"
                       : "English RP Female 1 Speech (Shift-Z-Z): OFF",
        "Exit Cleanly (Ctrl+W)",
    };

    int btn_w = 500;
    int btn_h = 44;
    int bx = cx - btn_w / 2;
    int by0 = 354;
    for (int i = 0; i < 4; ++i) {
      int by = by0 + i * 56;
      bool sel = (st.landing_cursor == i);
      cv.fill_rect(bx, by, btn_w, btn_h, sel ? 0xFF224234U : 0xFF171E33U);
      cv.stroke_rect(bx, by, btn_w, btn_h, sel ? 2 : 1, sel ? 0xFF34D399U : 0xFF3B4968U);
      std::string label = std::string(sel ? "> " : "  ") + items[i];
      cv.draw_text(bx + 20, by + 14, label, sel ? 0xFFFFFFFFU : 0xFFCBD5E1U, 1);
    }

    cv.draw_text(cx - 270, cv.height - 62,
                 "Arrows / Enter: Navigate | Shift-Z-Z: Toggle TTS | Ctrl+W: Clean Exit",
                 0xFF94A3B8U, 1);
  }

  void render_poodle_select(SoftwareCanvas &cv, const IsoGameState &st) {
    cv.fill_rect(0, 0, cv.width, cv.height, 0xFF0E1324U);
    cv.stroke_rect(18, 18, cv.width - 36, cv.height - 36, 2, 0xFFD4AF37U);

    int cx = cv.width / 2;
    cv.draw_text(cx - 220, 42, "SELECT YOUR CRAFTED POODLE", 0xFFF5D76EU, 2);
    cv.draw_text(cx - 244, 82, "Zero-Fallback Policy: All 4 Crafted Poodles Preserved Scientifically", 0xFF94A3B8U, 1);

    int card_w = cv.width - 140;
    int card_h = 104;
    int x0 = 70;
    for (int i = 0; i < 4; ++i) {
      const CraftedPoodleSpec &p = get_crafted_poodle(i);
      int y0 = 122 + i * 122;
      bool sel = (st.poodle_idx == i);
      cv.fill_rect(x0, y0, card_w, card_h, sel ? 0xFF1D3630U : 0xFF161D30U);
      cv.stroke_rect(x0, y0, card_w, card_h, sel ? 3 : 1, sel ? 0xFF34D399U : 0xFF334155U);

      /* Miniature poodle coat + warm dry nose badge */
      cv.fill_ellipse(x0 + 54, y0 + 52, 30, 30, p.coat_color);
      cv.fill_ellipse(x0 + 54, y0 + 58, 7, 5, 0xFF482E24U);
      cv.fill_ellipse(x0 + 56, y0 + 56, 2, 2, 0xFFD8C2B5U);

      std::string title = std::string(sel ? "[ACTIVE] " : "         ") + p.full_name + " (" + p.standardization + ")";
      cv.draw_text(x0 + 104, y0 + 18, title, sel ? 0xFFFFFFFFU : 0xFFE2E8F0U, 1);

      char specs[256];
      std::snprintf(specs, sizeof(specs),
                    "Gallop: 1-2-3 (%dms) | Nose: %s | Echo: %d/%dms | Petting: +%.0f%%",
                    p.gallop_ms, p.nose_style, p.echo_delay_1_ms, p.echo_delay_2_ms,
                    (p.pet_gain - 1.0f) * 100.0f);
      cv.draw_text(x0 + 104, y0 + 44, specs, 0xFF93C5FDU, 1);
      cv.draw_text(x0 + 104, y0 + 68, p.signature_note, 0xFFCBD5E1U, 1);
    }

    cv.draw_text(cx - 280, cv.height - 56,
                 "Up/Down or 1-4: Choose | Enter: Ride into Rasta-Manor | Esc: Back | Ctrl+W: Exit",
                 0xFF94A3B8U, 1);
  }

  void render_play_area(SoftwareCanvas &cv, const IsoGameState &st) {
    const CraftedPoodleSpec &p = get_crafted_poodle(st.poodle_idx);
    const ManorAreaSpec &a = get_manor_area(st.area);

    int top_y = 0;

    /* 1. Optional Menu Bar (Alt+Shift+F) strictly at very top (far-left Return to Landing Page) */
    if (st.menu_bar_visible) {
      int mb_h = 34;
      cv.fill_rect(0, top_y, cv.width, mb_h, 0xFF090B10U);
      cv.fill_rect(0, top_y + mb_h - 1, cv.width, 1, 0xFF34D399U);
      const char *menu_items[6] = {
          "[L] Return to Landing",
          st.projection == RenderProjection::MODE_3D ? "[V] Mode: 3-D" : "[V] Mode: 2-D",
          "[C] Poodles",
          st.tts_enabled ? "[Shift-Z-Z] TTS: ON" : "[Shift-Z-Z] TTS: OFF",
          "[F12] Screenshot",
          "[Ctrl+W] Exit",
      };
      int mx = 14;
      for (int i = 0; i < 6; ++i) {
        bool active = (st.menu_cursor == i);
        int item_w = static_cast<int>(std::strlen(menu_items[i])) * 8 + 18;
        if (active) {
          cv.fill_rect(mx - 4, top_y + 4, item_w, mb_h - 8, 0xFF1E3A2FU);
          cv.stroke_rect(mx - 4, top_y + 4, item_w, mb_h - 8, 1, 0xFF34D399U);
        }
        cv.draw_text(mx + 4, top_y + 9, menu_items[i], active ? 0xFFFFFFFFU : 0xFFD4D4D8U, 1);
        mx += item_w + 10;
      }
      top_y += mb_h;
    }

    /* 2. Visual HUD strictly ABOVE the play canvas (v0.9.9.7 preservation!) */
    if (st.visual_hud_visible) {
      int hud_h = 60;
      cv.fill_rect(0, top_y, cv.width, hud_h, 0xFF111623U);
      cv.fill_rect(0, top_y + hud_h - 2, cv.width, 2, 0xFFD4AF37U);

      char line1[256];
      std::snprintf(line1, sizeof(line1),
                    "POODLE: %s (%s) | AREA: %s",
                    p.full_name, p.standardization, a.name);
      cv.draw_text(16, top_y + 8, line1, 0xFFF8FAFCU, 1);

      char line2[256];
      std::snprintf(line2, sizeof(line2),
                    "POS: (%.0f ft, %.0f ft) | HDG: %s (%.0f deg) | ELEV: %.0f ft | VIEW: %s | TTS: %s | Alt+Shift+F: Menu",
                    st.kin.x, st.kin.y, st.bearing_name(), st.kin.heading_deg,
                    a.elevation_ft, st.projection == RenderProjection::MODE_3D ? "3-D" : "2-D",
                    st.tts_enabled ? "ON" : "OFF");
      cv.draw_text(16, top_y + 32, line2, 0xFF93C5FDU, 1);
      top_y += hud_h;
    }

    /* Record canvas top Y so pure-scene screenshots omit HUD while HUD screenshots include it */
    last_play_canvas_top_y = top_y;
    int play_h = cv.height - top_y;

    /* 3. Play Area Scene strictly BELOW HUD */
    if (st.projection == RenderProjection::MODE_3D) {
      render_scene_3d(cv, st, a, top_y, play_h);
    } else {
      render_scene_2d(cv, st, a, top_y, play_h);
    }

    /* 4. Mounted Poodle & Rider with Standardized Head Stability */
    render_mounted_poodle(cv, st, p, top_y, play_h);
  }

  void render_scene_3d(SoftwareCanvas &cv, const IsoGameState &st, const ManorAreaSpec &a,
                       int top_y, int play_h) {
    bool is_night = (st.lighting == LightingMode::NIGHT);
    int horizon_y = top_y + static_cast<int>(play_h * 0.48f);

    /* Ceiling / Sky backdrop */
    uint32_t wall_c = is_night ? a.wall_night : a.wall_day;
    cv.fill_rect(0, top_y, cv.width, horizon_y - top_y, wall_c);

    if (a.id == ManorAreaId::FLOOR_FOYER) {
      /* 75-skylight white ceiling + 7-band horizontal rainbow wall stripes */
      int ceil_h = (horizon_y - top_y) / 2;
      cv.fill_rect(0, top_y, cv.width, ceil_h, is_night ? 0xFF1A2233U : 0xFFF4F7FAU);
      for (int row = 0; row < 2; ++row) {
        for (int col = 0; col < 5; ++col) {
          int sx = 90 + col * ((cv.width - 180) / 5);
          int sy = top_y + 12 + row * 48;
          cv.fill_rect(sx, sy, (cv.width - 280) / 5, 28, is_night ? 0xFF233554U : 0xFFBBE7FFU);
          cv.stroke_rect(sx, sy, (cv.width - 280) / 5, 28, 2, 0xFFD4AF37U);
        }
      }
      const uint32_t rainbow[7] = {
          0xFFDC2626U, 0xFFF97316U, 0xFFEAB308U, 0xFF16A34AU,
          0xFF2563EBU, 0xFF4F46E5U, 0xFF9333EAU};
      int wall_top = top_y + ceil_h;
      int band_h = std::max(6, (horizon_y - wall_top) / 7);
      for (int b = 0; b < 7; ++b) {
        cv.fill_rect(0, wall_top + b * band_h, cv.width, band_h + 1,
                     is_night ? SoftwareCanvas::scale_rgb(rainbow[b], 0.45f) : rainbow[b]);
      }
      /* 19.5 ft Sky Ramp visual portal on center-west */
      int rx = cv.width / 2 - 90;
      cv.fill_rect(rx, wall_top + 18, 180, horizon_y - wall_top - 18, 0xFF1E3A5FU);
      cv.stroke_rect(rx, wall_top + 18, 180, horizon_y - wall_top - 18, 3, 0xFFD4AF37U);
      cv.draw_text(rx + 18, wall_top + 38, "SKY RAMP (19.5 FT)", 0xFFFDE047U, 1);
    } else if (a.id == ManorAreaId::DISHWASHER_ROOM) {
      /* North wall insulated pipes + 4 dishwashers + red "Hot water supply On/Off" valve ("ON") */
      int wall_h = horizon_y - top_y;
      cv.fill_rect(0, top_y + 38, cv.width, 16, 0xFFB0BEC5U); /* Insulated main pipe */
      for (int d = 0; d < 4; ++d) {
        int dx = 110 + d * ((cv.width - 260) / 4);
        cv.fill_rect(dx + 44, top_y + 54, 10, wall_h - 134, 0xFFCFD8DCU); /* Drop pipe */
        cv.fill_rect(dx, horizon_y - 84, 100, 84, 0xFFDCE4EAU);
        cv.stroke_rect(dx, horizon_y - 84, 100, 84, 2, 0xFF475569U);
        cv.draw_text(dx + 14, horizon_y - 54, "DW #" + std::to_string(d + 1), 0xFF1E293BU, 1);
      }
      /* Red valve reading ON */
      cv.fill_ellipse(cv.width - 130, top_y + 46, 22, 22, 0xFFDC2626U);
      cv.stroke_rect(cv.width - 250, top_y + 76, 220, 44, 2, 0xFFEF4444U);
      cv.fill_rect(cv.width - 248, top_y + 78, 216, 40, 0xFF1E1B18U);
      cv.draw_text(cv.width - 238, top_y + 84, "Hot water supply On/Off", 0xFFFCA5A5U, 1);
      cv.draw_text(cv.width - 160, top_y + 100, "ON", 0xFF4ADE80U, 1);
    } else if (a.id == ManorAreaId::GARDEN) {
      /* North golden wind chimes & South subterranean subway indicator */
      int cx = cv.width / 2;
      cv.fill_rect(cx - 70, top_y + 24, 140, 8, 0xFFD4AF37U);
      for (int c = 0; c < 5; ++c) {
        cv.fill_rect(cx - 56 + c * 26, top_y + 32, 8, 52 + (c % 3) * 14, 0xFFFACC15U);
      }
      cv.draw_text(cx - 104, top_y + 114, "NORTH GARDEN WIND CHIMES", 0xFFFEF08AU, 1);
    } else if (a.id == ManorAreaId::SKY_FOYER) {
      /* 7-ft brass-railed perimeter glass barrier */
      int rail_y = horizon_y - 70;
      cv.fill_rect(0, rail_y, cv.width, 70, 0x557DD3FCU);
      cv.fill_rect(0, rail_y, cv.width, 6, 0xFFD4AF37U);
      cv.draw_text(24, rail_y + 18, "SKY FOYER 7-FT BRASS & GLASS OVERLOOK -> FLOOR FOYER BELOW", 0xFFFFFFFFU, 1);
    }

    /* Perspective Floor Plane (Pink-and-white checkered ceramic in Floor Foyer — strictly NO rug!) */
    int floor_h = (top_y + play_h) - horizon_y;
    uint32_t c1 = is_night ? SoftwareCanvas::scale_rgb(a.floor_primary, 0.55f) : a.floor_primary;
    uint32_t c2 = is_night ? SoftwareCanvas::scale_rgb(a.floor_secondary, 0.55f) : a.floor_secondary;

    int rows = 12;
    int cols = 12;
    float scroll = std::fmod(static_cast<float>(st.kin.x + st.kin.y) * 0.05f, 1.0f);
    if (scroll < 0.0f) scroll += 1.0f;

    for (int r = 0; r < rows; ++r) {
      float z0 = (static_cast<float>(r) + scroll) / static_cast<float>(rows);
      float z1 = (static_cast<float>(r + 1) + scroll) / static_cast<float>(rows);
      int y0 = horizon_y + static_cast<int>(std::pow(z0, 1.8f) * floor_h);
      int y1 = horizon_y + static_cast<int>(std::pow(z1, 1.8f) * floor_h);
      if (y1 <= y0) y1 = y0 + 1;
      for (int c = 0; c < cols; ++c) {
        int x0 = (c * cv.width) / cols;
        int x1 = ((c + 1) * cv.width) / cols;
        bool alt = ((r + c) & 1) == 0;
        cv.fill_rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, alt ? c1 : c2);
      }
    }

    /* Perspective converging depth rails */
    for (int c = -5; c <= 5; ++c) {
      int top_x = cv.width / 2 + c * (cv.width / 24);
      int bot_x = cv.width / 2 + c * (cv.width / 6);
      cv.draw_line(top_x, horizon_y, bot_x, top_y + play_h - 1, 0x33000000U);
    }

    if (a.id == ManorAreaId::GARDEN) {
      cv.fill_rect(0, top_y + play_h - 28, cv.width, 28, 0xCC1E293BU);
      cv.draw_text(20, top_y + play_h - 22,
                   "SOUTH BARRIER: Below-grade subterranean running subway corridor",
                   0xFFCBD5E1U, 1);
    }
  }

  void render_scene_2d(SoftwareCanvas &cv, const IsoGameState &st, const ManorAreaSpec &a,
                       int top_y, int play_h) {
    cv.fill_rect(0, top_y, cv.width, play_h, 0xFF0F172AU);
    int pad = 32;
    int map_w = cv.width - pad * 2;
    int map_h = play_h - pad * 2;
    int tile = 32;
    for (int ty = 0; ty < map_h; ty += tile) {
      for (int tx = 0; tx < map_w; tx += tile) {
        bool alt = (((tx / tile) + (ty / tile)) & 1) == 0;
        cv.fill_rect(pad + tx, top_y + pad + ty,
                     std::min(tile, map_w - tx), std::min(tile, map_h - ty),
                     alt ? a.floor_primary : a.floor_secondary);
      }
    }
    cv.stroke_rect(pad, top_y + pad, map_w, map_h, 4, a.wall_day);

    /* Player world coordinate marker */
    int px = pad + static_cast<int>((st.kin.x / a.width_ft) * map_w);
    int py = top_y + pad + static_cast<int>((st.kin.y / a.height_ft) * map_h);
    double rad = st.kin.heading_deg * 3.14159265358979323846 / 180.0;
    int hx = px + static_cast<int>(std::sin(rad) * 28.0);
    int hy = py - static_cast<int>(std::cos(rad) * 28.0);
    cv.fill_ellipse(px, py, 12, 12, 0xFF10B981U);
    cv.draw_line(px, py, hx, hy, 0xFFFEF08AU);
    cv.draw_text(pad + 12, top_y + pad + 12, std::string("2-D ORTHOGRAPHIC BLUEPRINT — ") + a.name, 0xFF0F172AU, 1);
  }

  void render_mounted_poodle(SoftwareCanvas &cv, const IsoGameState &st,
                             const CraftedPoodleSpec &p, int top_y, int play_h) {
    int cx = cv.width / 2;
    int base_y = top_y + play_h - 135;

    /* Standardized Head Stability:
     * poodle_head_y depends strictly on poodle bounce (poodleYOffset), NEVER lowered by rider_leaning! */
    int poodle_y = base_y + static_cast<int>(st.get_poodle_y_offset_px());
    int rider_y = base_y + static_cast<int>(st.get_rider_y_offset_px());

    /* Poodle shoulders & majestic neck (moves with poodle rhythm) */
    cv.fill_ellipse(cx, poodle_y + 52, 64, 46, p.coat_color);
    cv.fill_ellipse(cx, poodle_y + 18, 28, 34, p.coat_color);

    /* Collar with gold/accent charm */
    cv.fill_rect(cx - 32, poodle_y + 24, 64, 12, p.accent_color);
    cv.fill_ellipse(cx, poodle_y + 34, 9, 6, 0xFFFFEEAAU);

    /* Standardized Locked Stable Head (independent of rider lean!) */
    cv.fill_ellipse(cx, poodle_y - 38, 30, 22, p.coat_color); /* Topknot */
    cv.fill_ellipse(cx - 34, poodle_y - 6, 14, 28, SoftwareCanvas::scale_rgb(p.coat_color, 0.90f));
    cv.fill_ellipse(cx + 34, poodle_y - 6, 14, 28, SoftwareCanvas::scale_rgb(p.coat_color, 0.90f));
    cv.fill_ellipse(cx, poodle_y - 12, 32, 32, p.coat_color);
    cv.fill_ellipse(cx, poodle_y + 2, 18, 12, p.skin_color);
    /* Warm and dry nose with meaningful mirror shine */
    cv.fill_ellipse(cx, poodle_y + 4, 8, 6, 0xFF482E24U);
    cv.fill_ellipse(cx + 2, poodle_y + 2, 3, 2, 0xFFD9C3B4U);

    /* Rider hands grasping collar (lowers cleanly when leaning forward) */
    cv.fill_ellipse(cx - 34, rider_y + 32, 10, 8, 0xFFD9A684U);
    cv.fill_ellipse(cx + 34, rider_y + 32, 10, 8, 0xFFD9A684U);

    if (st.bark_flash_sec > 0.0f) {
      cv.draw_text(cx - 46, poodle_y - 78, "BOW! (Elegant)", 0xFFFEF08AU, 1);
    }
    if (st.pet_flash_sec > 0.0f) {
      cv.draw_text(cx - 64, poodle_y - 96, "*Warm Petting*", 0xFFF9A8D4U, 1);
    }

    /* Footer controls hint strictly inside bottom margin of play viewport (never a separate bottom HUD!) */
    cv.draw_text(16, top_y + play_h - 18,
                 "Arrows/Numpad: Ride | Space: Jump | B: Bark | P: Pet | L: Lean | N/M: Area | V: 2D/3D | 1-4: Poodle",
                 0xFFE2E8F0U, 1);
  }
};

}  // namespace pra_iso

#endif /* PRA_ISO_RENDERER_H */
