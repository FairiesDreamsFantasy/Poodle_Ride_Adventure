# SPDX-License-Identifier: GPL-3.0-or-later
"""Camera perspective projection, painter's depth sorting, and HUD-above-canvas viewport geometry."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List

VIEW_DESKTOP_LANDSCAPE = 0
VIEW_PHONE_PORTRAIT_RETRO = 1
VIEW_PHONE_PORTRAIT_FULL = 2
VIEW_TABLET_PORTRAIT_RETRO = 3
VIEW_TABLET_PORTRAIT_FULL = 4

LOD_ULTRA = 0
LOD_HIGH = 1
LOD_MEDIUM = 2
LOD_LOW = 3
LOD_CULLED = 4


@dataclass(frozen=True)
class CameraState:
    x_ft: float
    y_ft: float
    z_ft: float
    yaw_rad: float
    pitch_rad: float
    fov_y_rad: float
    near_ft: float
    far_ft: float
    viewport_w_px: float
    viewport_h_px: float


@dataclass(frozen=True)
class ProjectedPoint:
    screen_x_px: float
    screen_y_px: float
    depth_ft: float
    scale_px_per_ft: float
    visible: bool


@dataclass(frozen=True)
class ViewportLayout:
    hud_top_px: float
    hud_height_px: float
    canvas_top_px: float
    canvas_left_px: float
    canvas_width_px: float
    canvas_height_px: float
    touch_deck_top_px: float
    touch_deck_height_px: float
    hud_strictly_above_canvas: bool


@dataclass(frozen=True)
class DrawItem:
    entity_id: int
    depth_ft: float
    layer_bias: int
    lod_tier: int


def project_world_to_screen(cam: CameraState, wx: float, wy: float, wz: float) -> ProjectedPoint:
    dx = wx - cam.x_ft
    dy = wy - cam.y_ft
    dz = wz - cam.z_ft
    cy, sy = math.cos(cam.yaw_rad), math.sin(cam.yaw_rad)
    rx = dx * cy - dy * sy
    ry = dx * sy + dy * cy
    cp, sp = math.cos(cam.pitch_rad), math.sin(cam.pitch_rad)
    cam_forward = ry * cp - dz * sp
    cam_up = ry * sp + dz * cp

    if cam_forward < cam.near_ft or cam_forward > cam.far_ft:
        return ProjectedPoint(0.0, 0.0, cam_forward, 0.0, False)

    focal_px = (0.5 * cam.viewport_h_px) / math.tan(0.5 * cam.fov_y_rad)
    scale = focal_px / cam_forward
    sx = 0.5 * cam.viewport_w_px + rx * scale
    sy_px = 0.5 * cam.viewport_h_px - cam_up * scale
    visible = (
        -0.25 * cam.viewport_w_px <= sx <= 1.25 * cam.viewport_w_px
        and -0.25 * cam.viewport_h_px <= sy_px <= 1.25 * cam.viewport_h_px
    )
    return ProjectedPoint(sx, sy_px, cam_forward, scale, visible)


def sort_painters_order(items: List[DrawItem]) -> List[DrawItem]:
    return sorted(items, key=lambda it: (it.layer_bias, -it.depth_ft, it.entity_id))


def compute_viewport_layout(
    view_mode: int,
    screen_w_px: float,
    screen_h_px: float,
    hud_height_px: float,
    touch_deck_visible: bool,
) -> ViewportLayout:
    safe_hud = max(0.0, min(hud_height_px, screen_h_px * 0.35))
    avail_h = screen_h_px - safe_hud
    if view_mode == VIEW_DESKTOP_LANDSCAPE:
        return ViewportLayout(0.0, safe_hud, safe_hud, 0.0, screen_w_px, avail_h, screen_h_px, 0.0, True)
    if view_mode in (VIEW_PHONE_PORTRAIT_RETRO, VIEW_TABLET_PORTRAIT_RETRO):
        aspect = (16.0 / 10.0) if view_mode == VIEW_TABLET_PORTRAIT_RETRO else (4.0 / 3.0)
        max_h = avail_h * (0.54 if touch_deck_visible else 0.72)
        h = min(screen_w_px / aspect, max_h)
        w = min(h * aspect, screen_w_px)
        deck_h = (avail_h - h) if touch_deck_visible else 0.0
        return ViewportLayout(0.0, safe_hud, safe_hud, 0.5 * (screen_w_px - w), w, h, safe_hud + h, deck_h, True)
    deck_h = (avail_h * 0.28) if touch_deck_visible else 0.0
    canvas_h = avail_h - deck_h
    return ViewportLayout(0.0, safe_hud, safe_hud, 0.0, screen_w_px, canvas_h, safe_hud + canvas_h, deck_h, True)


def compute_pixel_ratio_budget(device_dpr: float, canvas_w: float, canvas_h: float, max_megapixels: float = 1.6) -> float:
    dpr = device_dpr if device_dpr > 0.25 else 1.0
    max_dpr = math.sqrt((max_megapixels * 1e6) / max(1.0, canvas_w * canvas_h))
    return max(0.75, min(2.0, min(dpr, max_dpr)))
