# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
from typing import List, Optional, Sequence

INVALID_NODE_ID = 0xFFFFFFFF
MAX_STACK_DEPTH = 16


class LayerKind(IntEnum):
    GAMEPLAY = 0
    HUD_TOOLBAR = 1
    INVENTORY = 2
    STORYBOOK = 3
    POODLE_SELECT = 4
    RIDER_SELECT = 5
    TOUCH_COMMANDS = 6
    PAUSE_MENU = 7
    AD_INTERSTITIAL = 8
    CRITICAL_ALERT = 9


class KeyKind(IntEnum):
    ARROW_UP = 1
    ARROW_DOWN = 2
    ARROW_LEFT = 3
    ARROW_RIGHT = 4
    TAB = 5
    SHIFT_TAB = 6
    ENTER = 7
    SPACE = 8
    ESCAPE = 9
    NUMPAD_JOYSTICK = 10
    GAMEPAD_A = 11


class InputRoute(IntEnum):
    BLOCKED = 0
    GAMEPLAY_MOVE = 1
    GAMEPLAY_JUMP = 2
    UI_NAVIGATE = 3
    UI_ACTIVATE = 4
    UI_DISMISS = 5
    FOCUS_CYCLE = 6


LAYER_PRIORITIES = {
    LayerKind.GAMEPLAY: 0,
    LayerKind.HUD_TOOLBAR: 10,
    LayerKind.INVENTORY: 30,
    LayerKind.STORYBOOK: 35,
    LayerKind.POODLE_SELECT: 40,
    LayerKind.RIDER_SELECT: 45,
    LayerKind.TOUCH_COMMANDS: 50,
    LayerKind.PAUSE_MENU: 60,
    LayerKind.AD_INTERSTITIAL: 80,
    LayerKind.CRITICAL_ALERT: 100,
}


@dataclass(frozen=True)
class FocusNode:
    node_id: int
    tab_index: int = 0
    enabled: bool = True
    visible: bool = True
    aria_hidden: bool = False
    is_hud_control: bool = False
    rect_x: float = 0.0
    rect_y: float = 0.0
    rect_w: float = 0.0
    rect_h: float = 0.0

    def is_focusable(self) -> bool:
        return (
            self.enabled
            and self.visible
            and not self.aria_hidden
            and self.tab_index >= 0
            and self.rect_w > 0.0
            and self.rect_h > 0.0
        )

    @property
    def center_x(self) -> float:
        return self.rect_x + 0.5 * self.rect_w

    @property
    def center_y(self) -> float:
        return self.rect_y + 0.5 * self.rect_h


@dataclass
class ModalFrame:
    modal_id: int
    kind: LayerKind
    restore_node_id: int
    active_node_id: int
    trap_focus: bool
    allow_escape_dismiss: bool
    blocks_gameplay_arrows: bool
    blocks_cedella_numpad: bool


@dataclass(frozen=True)
class DispatchDecision:
    route: InputRoute
    target_modal_id: int
    next_focus_node_id: int
    poodle_movement_allowed: bool
    cedella_joystick_allowed: bool
    hud_above_canvas_valid: bool
    confidence_score: float


class ModalFocusArbiter:
    """Deterministic modal stack, focus trap, and UI-mode arrow-key isolator."""

    def __init__(self, gameplay_focus_id: int = 1) -> None:
        self._frames: List[ModalFrame] = []
        self._gameplay_focus_id = gameplay_focus_id
        self._transitions = 0

    @staticmethod
    def layer_priority(kind: LayerKind) -> int:
        return LAYER_PRIORITIES.get(kind, -1)

    @staticmethod
    def is_ui_mode_layer(kind: LayerKind) -> bool:
        return kind != LayerKind.GAMEPLAY

    @staticmethod
    def verify_hud_above_canvas(nodes: Sequence[FocusNode], canvas_top_px: float) -> bool:
        if canvas_top_px < 0.0:
            return False
        for node in nodes:
            if node.is_hud_control and node.visible and (node.rect_y + node.rect_h) > canvas_top_px + 0.5:
                return False
        return True

    @property
    def depth(self) -> int:
        return len(self._frames)

    @property
    def is_gameplay_blocked(self) -> bool:
        return any(f.blocks_gameplay_arrows for f in self._frames)

    def push_modal(
        self,
        modal_id: int,
        kind: LayerKind,
        restore_node_id: int,
        initial_node_id: int,
        allow_escape_dismiss: bool = True,
    ) -> bool:
        if len(self._frames) >= MAX_STACK_DEPTH:
            return False
        if any(f.modal_id == modal_id for f in self._frames):
            return False
        frame = ModalFrame(
            modal_id=modal_id,
            kind=kind,
            restore_node_id=restore_node_id,
            active_node_id=initial_node_id,
            trap_focus=(kind not in (LayerKind.GAMEPLAY, LayerKind.HUD_TOOLBAR)),
            allow_escape_dismiss=(kind != LayerKind.AD_INTERSTITIAL and allow_escape_dismiss),
            blocks_gameplay_arrows=self.is_ui_mode_layer(kind),
            blocks_cedella_numpad=self.is_ui_mode_layer(kind),
        )
        prio = self.layer_priority(kind)
        idx = len(self._frames)
        while idx > 0 and self.layer_priority(self._frames[idx - 1].kind) > prio:
            idx -= 1
        self._frames.insert(idx, frame)
        self._transitions += 1
        return True

    def pop_modal(self) -> Optional[int]:
        if not self._frames:
            return None
        popped = self._frames.pop()
        self._transitions += 1
        if popped.restore_node_id != INVALID_NODE_ID:
            return popped.restore_node_id
        if self._frames:
            return self._frames[-1].active_node_id
        return self._gameplay_focus_id

    @staticmethod
    def cycle_focus_ring(nodes: Sequence[FocusNode], current_node_id: int, direction: int) -> int:
        indexed = [(i, n) for i, n in enumerate(nodes) if n.is_focusable()]
        if not indexed:
            return INVALID_NODE_ID
        indexed.sort(key=lambda pair: (0 if pair[1].tab_index > 0 else 1, pair[1].tab_index if pair[1].tab_index > 0 else 0, pair[0]))
        ordered = [n for _, n in indexed]
        pos = next((i for i, n in enumerate(ordered) if n.node_id == current_node_id), -1)
        if pos < 0:
            return ordered[0].node_id if direction >= 0 else ordered[-1].node_id
        next_pos = (pos + 1) % len(ordered) if direction >= 0 else (pos - 1) % len(ordered)
        return ordered[next_pos].node_id

    @staticmethod
    def spatial_arrow_target(nodes: Sequence[FocusNode], current_node_id: int, arrow_key: KeyKind) -> int:
        dir_map = {
            KeyKind.ARROW_UP: (0.0, -1.0),
            KeyKind.ARROW_DOWN: (0.0, 1.0),
            KeyKind.ARROW_LEFT: (-1.0, 0.0),
            KeyKind.ARROW_RIGHT: (1.0, 0.0),
        }
        if arrow_key not in dir_map:
            return current_node_id
        ux, uy = dir_map[arrow_key]
        origin = next((n for n in nodes if n.node_id == current_node_id), None)
        if origin is None:
            return ModalFocusArbiter.cycle_focus_ring(nodes, INVALID_NODE_ID, 1)
        best_id = current_node_id
        best_cost = float("inf")
        for cand in nodes:
            if cand.node_id == current_node_id or not cand.is_focusable():
                continue
            dx = cand.center_x - origin.center_x
            dy = cand.center_y - origin.center_y
            primary = dx * ux + dy * uy
            if primary <= 1.0:
                continue
            ortho = abs(dx * (-uy) + dy * ux)
            cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0)
            if cost < best_cost:
                best_cost = cost
                best_id = cand.node_id
        if best_id == current_node_id:
            step = -1 if arrow_key in (KeyKind.ARROW_UP, KeyKind.ARROW_LEFT) else 1
            return ModalFocusArbiter.cycle_focus_ring(nodes, current_node_id, step)
        return best_id

    def arbitrate(self, key: KeyKind, nodes: Sequence[FocusNode], canvas_top_px: float) -> DispatchDecision:
        hud_ok = self.verify_hud_above_canvas(nodes, canvas_top_px)
        if not self.is_gameplay_blocked:
            if key in (KeyKind.ARROW_UP, KeyKind.ARROW_DOWN, KeyKind.ARROW_LEFT, KeyKind.ARROW_RIGHT, KeyKind.NUMPAD_JOYSTICK):
                return DispatchDecision(InputRoute.GAMEPLAY_MOVE, 0, self._gameplay_focus_id, True, True, hud_ok, 1.0)
            if key in (KeyKind.SPACE, KeyKind.GAMEPAD_A):
                return DispatchDecision(InputRoute.GAMEPLAY_JUMP, 0, self._gameplay_focus_id, True, True, hud_ok, 1.0)
            if key in (KeyKind.TAB, KeyKind.SHIFT_TAB):
                nxt = self.cycle_focus_ring(nodes, self._gameplay_focus_id, 1 if key == KeyKind.TAB else -1)
                return DispatchDecision(InputRoute.FOCUS_CYCLE, 0, nxt, True, True, hud_ok, 0.85)
            return DispatchDecision(InputRoute.UI_ACTIVATE, 0, self._gameplay_focus_id, True, True, hud_ok, 0.5)

        top = self._frames[-1]
        if key in (KeyKind.ARROW_UP, KeyKind.ARROW_DOWN, KeyKind.ARROW_LEFT, KeyKind.ARROW_RIGHT):
            top.active_node_id = self.spatial_arrow_target(nodes, top.active_node_id, key)
            return DispatchDecision(InputRoute.UI_NAVIGATE, top.modal_id, top.active_node_id, False, False, hud_ok, 1.0)
        if key in (KeyKind.TAB, KeyKind.SHIFT_TAB):
            top.active_node_id = self.cycle_focus_ring(nodes, top.active_node_id, 1 if key == KeyKind.TAB else -1)
            return DispatchDecision(InputRoute.FOCUS_CYCLE, top.modal_id, top.active_node_id, False, False, hud_ok, 0.95)
        if key in (KeyKind.ENTER, KeyKind.SPACE, KeyKind.GAMEPAD_A):
            return DispatchDecision(InputRoute.UI_ACTIVATE, top.modal_id, top.active_node_id, False, False, hud_ok, 0.90)
        if key == KeyKind.ESCAPE:
            if top.allow_escape_dismiss:
                restored = self.pop_modal()
                return DispatchDecision(
                    InputRoute.UI_DISMISS,
                    top.modal_id,
                    restored if restored is not None else self._gameplay_focus_id,
                    False,
                    False,
                    hud_ok,
                    1.0,
                )
            return DispatchDecision(InputRoute.BLOCKED, top.modal_id, top.active_node_id, False, False, hud_ok, 0.0)
        return DispatchDecision(InputRoute.BLOCKED, top.modal_id, top.active_node_id, False, False, hud_ok, 0.0)
