# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Guard Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Tuple


IPAD_MAX_BACKING_W = 1200
IPAD_MAX_BACKING_H = 800


class ResolutionTier(IntEnum):
    SD_480P = 0
    HD_720P = 1
    FHD_1080P = 2
    QHD_1440P = 3
    UHD_4K = 4
    UHD_8K = 5


class PortraitMode(IntEnum):
    OFF = 0
    RETRO_UPPER_LANDSCAPE = 1
    FULL_VERTICAL = 2


TIER_TABLE = {
    ResolutionTier.SD_480P: (854, 480),
    ResolutionTier.HD_720P: (1280, 720),
    ResolutionTier.FHD_1080P: (1920, 1080),
    ResolutionTier.QHD_1440P: (2560, 1440),
    ResolutionTier.UHD_4K: (3840, 2160),
    ResolutionTier.UHD_8K: (7680, 4320),
}


@dataclass(frozen=True)
class BackingSurfacePlan:
    backing_width: int
    backing_height: int
    canvas_css_x: int
    canvas_css_y: int
    canvas_css_width: int
    canvas_css_height: int
    effective_dpr: float
    vram_rgba8_bytes: int
    vram_clamped: bool


def tier_dimensions(tier: ResolutionTier) -> Tuple[int, int]:
    return TIER_TABLE.get(tier, (1280, 720))


def solve_backing_surface(
    css_width: int,
    css_height: int,
    device_pixel_ratio: float,
    tier: ResolutionTier,
    portrait_mode: PortraitMode,
    is_ipad_or_ios: bool,
    hud_reserved_height_px: int = 56,
) -> BackingSurfacePlan:
    avail_w = max(320, css_width)
    avail_h = (css_height - hud_reserved_height_px) if css_height > hud_reserved_height_px + 120 else 240
    tier_w, tier_h = tier_dimensions(tier)

    css_x = 0
    css_y = hud_reserved_height_px
    if portrait_mode == PortraitMode.RETRO_UPPER_LANDSCAPE:
        target_h = int(math.floor(avail_w * 0.625))
        max_h = int(math.floor(avail_h * 0.54))
        css_w = avail_w
        css_h = max(160, min(target_h, max_h))
    elif portrait_mode == PortraitMode.FULL_VERTICAL:
        css_w = avail_w
        css_h = avail_h
    else:
        aspect = tier_w / tier_h
        fit_w = avail_w
        fit_h = int(math.floor(fit_w / aspect))
        if fit_h > avail_h:
            fit_h = avail_h
            fit_w = int(math.floor(fit_h * aspect))
        css_w = max(64, fit_w)
        css_h = max(64, fit_h)
        css_x = max(0, (avail_w - css_w) // 2)

    eff_dpr = 1.0 if is_ipad_or_ios else max(0.25, min(2.0, device_pixel_ratio))
    bw = css_w * eff_dpr
    bh = css_h * eff_dpr

    if bw > tier_w or bh > tier_h:
        s = min(tier_w / bw, tier_h / bh)
        bw *= s
        bh *= s

    clamped = False
    if is_ipad_or_ios and (bw > IPAD_MAX_BACKING_W or bh > IPAD_MAX_BACKING_H):
        s = min(IPAD_MAX_BACKING_W / bw, IPAD_MAX_BACKING_H / bh)
        bw *= s
        bh *= s
        clamped = True

    out_w = max(64, int(round(bw)))
    out_h = max(64, int(round(bh)))
    return BackingSurfacePlan(
        backing_width=out_w,
        backing_height=out_h,
        canvas_css_x=css_x,
        canvas_css_y=css_y,
        canvas_css_width=css_w,
        canvas_css_height=css_h,
        effective_dpr=eff_dpr,
        vram_rgba8_bytes=out_w * out_h * 4,
        vram_clamped=clamped,
    )


def lanczos3_weight(x: float) -> float:
    ax = abs(x)
    if ax < 1e-8:
        return 1.0
    if ax >= 3.0:
        return 0.0
    pix = math.pi * ax
    pix3 = pix / 3.0
    return (math.sin(pix) / pix) * (math.sin(pix3) / pix3)


def lanczos3_taps(frac_offset: float) -> List[float]:
    f = frac_offset - math.floor(frac_offset)
    taps = [lanczos3_weight((i - 2) - f) for i in range(6)]
    total = sum(taps)
    if abs(total) > 1e-9:
        taps = [w / total for w in taps]
    return taps
