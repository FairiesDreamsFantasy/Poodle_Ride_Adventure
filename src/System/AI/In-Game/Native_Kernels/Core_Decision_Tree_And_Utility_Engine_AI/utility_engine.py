# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import Dict, List, Sequence


class CurveKind(IntEnum):
    LINEAR = 0
    POLYNOMIAL = 1
    LOGISTIC = 2
    EXPONENTIAL = 3
    BELL = 4


def clamp01(x: float) -> float:
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)


@dataclass(frozen=True)
class ResponseCurve:
    kind: CurveKind = CurveKind.LINEAR
    slope: float = 1.0
    exponent: float = 1.0
    shift_x: float = 0.0
    shift_y: float = 0.0
    invert: bool = False

    def evaluate(self, norm_x: float) -> float:
        x = clamp01(norm_x)
        if self.kind == CurveKind.LINEAR:
            y = self.slope * (x - self.shift_x) + self.shift_y
        elif self.kind == CurveKind.POLYNOMIAL:
            base = max(0.0, x - self.shift_x)
            exp_k = self.exponent if self.exponent > 0.0 else 1.0
            y = self.slope * (base ** exp_k) + self.shift_y
        elif self.kind == CurveKind.LOGISTIC:
            k = self.slope if abs(self.slope) > 1e-6 else 8.0
            arg = -k * (x - self.shift_x)
            if arg > 40.0:
                y = 0.0
            elif arg < -40.0:
                y = 1.0
            else:
                y = (1.0 / (1.0 + math.exp(arg))) + self.shift_y
        elif self.kind == CurveKind.EXPONENTIAL:
            rate = self.slope if self.slope > 0.0 else 2.0
            dx = max(0.0, x - self.shift_x)
            y = math.exp(-rate * dx) + self.shift_y
        elif self.kind == CurveKind.BELL:
            sigma = self.slope if self.slope > 1e-4 else 0.2
            d = (x - self.shift_x) / sigma
            y = math.exp(-0.5 * d * d) + self.shift_y
        else:
            y = x
        y = clamp01(y)
        return 1.0 - y if self.invert else y


@dataclass(frozen=True)
class Consideration:
    blackboard_key: int
    min_input: float
    max_input: float
    weight: float = 1.0
    curve: ResponseCurve = field(default_factory=ResponseCurve)


@dataclass
class UtilityAction:
    action_id: int
    base_priority: float = 1.0
    hysteresis_bonus: float = 0.0
    considerations: List[Consideration] = field(default_factory=list)


@dataclass
class Blackboard:
    values: Dict[int, float] = field(default_factory=dict)
    active_action_id: int = 0
    tick: int = 0

    def set(self, key: int, value: float) -> None:
        self.values[key] = value

    def get(self, key: int, fallback: float = 0.0) -> float:
        return self.values.get(key, fallback)


@dataclass(frozen=True)
class DecisionResult:
    chosen_action_id: int
    chosen_score: float
    runner_up_score: float
    confidence_margin: float
    switched: bool


def compensate(raw_product: float, count: int) -> float:
    s = clamp01(raw_product)
    if count <= 1:
        return s
    mod_factor = 1.0 - (1.0 / float(count))
    makeup = (1.0 - s) * mod_factor
    return clamp01(s + makeup * s)


def score_action(action: UtilityAction, bb: Blackboard) -> float:
    if not action.considerations:
        return clamp01(action.base_priority)
    prod = 1.0
    for c in action.considerations:
        raw = bb.get(c.blackboard_key, c.min_input)
        span = c.max_input - c.min_input
        norm = (raw - c.min_input) / span if abs(span) > 1e-9 else 0.0
        sc = c.curve.evaluate(norm)
        w = c.weight if c.weight > 0.0 else 1.0
        prod *= clamp01(sc) ** w
        if prod <= 1e-9:
            return 0.0
    total = compensate(prod, len(action.considerations)) * (action.base_priority if action.base_priority > 0.0 else 1.0)
    if bb.active_action_id == action.action_id and action.hysteresis_bonus > 0.0:
        total += action.hysteresis_bonus
    return total


def select_action(actions: Sequence[UtilityAction], bb: Blackboard) -> DecisionResult:
    best = -1.0
    second = -1.0
    best_id = 0
    for act in actions:
        sc = score_action(act, bb)
        if sc > best:
            second = best
            best = sc
            best_id = act.action_id
        elif sc > second:
            second = sc
    chosen = max(0.0, best)
    runner = max(0.0, second)
    switched = bb.active_action_id != best_id
    bb.active_action_id = best_id
    bb.tick += 1
    return DecisionResult(best_id, chosen, runner, chosen - runner, switched)


class MarkovPredictor:
    def __init__(self, state_count: int = 8) -> None:
        self.states = max(1, state_count)
        self.matrix = [[1.0 if i == j else 0.0 for j in range(self.states)] for i in range(self.states)]
        self.dist = [1.0 / self.states for _ in range(self.states)]

    def set_row(self, row: int, probs: Sequence[float]) -> None:
        if row < 0 or row >= self.states or len(probs) < self.states:
            return
        cleaned = [max(0.0, float(probs[j])) for j in range(self.states)]
        total = sum(cleaned)
        if total > 1e-12:
            self.matrix[row] = [p / total for p in cleaned]
        else:
            self.matrix[row] = [1.0 if j == row else 0.0 for j in range(self.states)]

    def step(self, steps: int = 1) -> None:
        for _ in range(steps):
            nxt = [
                sum(self.dist[i] * self.matrix[i][j] for i in range(self.states))
                for j in range(self.states)
            ]
            norm = sum(nxt)
            if norm > 1e-12:
                self.dist = [v / norm for v in nxt]

    def argmax(self) -> int:
        return max(range(self.states), key=lambda i: self.dist[i])


class BayesianBeliefTracker:
    def __init__(self, hypothesis_count: int, laplace_epsilon: float = 1e-6) -> None:
        n = max(1, hypothesis_count)
        self.posterior = [1.0 / n for _ in range(n)]
        self.epsilon = laplace_epsilon if laplace_epsilon > 0.0 else 1e-6

    def update(self, likelihoods: Sequence[float]) -> bool:
        if len(likelihoods) < len(self.posterior):
            return False
        unnorm = [self.posterior[i] * (max(0.0, float(likelihoods[i])) + self.epsilon) for i in range(len(self.posterior))]
        denom = sum(unnorm)
        if denom <= 1e-18:
            return False
        self.posterior = [u / denom for u in unnorm]
        return True

    def entropy_bits(self) -> float:
        return sum(-p * math.log2(p) for p in self.posterior if p > 1e-15)
