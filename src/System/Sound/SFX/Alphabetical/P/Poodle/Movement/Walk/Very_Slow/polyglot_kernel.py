from __future__ import annotations
TARGET_FPS: float = 60.0
FRAME_BUDGET_MS: float = 1000.0 / TARGET_FPS

def step_60fps_system_sound_sfx_alphabetical_p_poodle_movement_walk_very_slow(raw_delta_ms: float) -> float:
    return round(max(1.0, min(50.0, float(raw_delta_ms))) / FRAME_BUDGET_MS, 6)
