# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
TARGET_FPS: float = 60.0
FRAME_BUDGET_MS: float = 1000.0 / TARGET_FPS

def step_60fps_system_ai_in_game_category_animal_poodle_crafted_anninne_amelia_rose_julisus_general(raw_delta_ms: float) -> float:
    return round(max(1.0, min(50.0, float(raw_delta_ms))) / FRAME_BUDGET_MS, 6)
