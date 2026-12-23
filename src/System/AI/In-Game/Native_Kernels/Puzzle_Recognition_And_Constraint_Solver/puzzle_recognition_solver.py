# SPDX-License-Identifier: GPL-3.0-or-later
"""Puzzle Recognition AI: AC-3 Constraint Solver, D4 Grid Symmetry & Rhythm Classifier."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Sequence, Tuple


class RhythmClass(IntEnum):
    UNKNOWN = 0
    STD_A_GALLOP_400MS = 1
    STD_AA_GALLOP_300MS = 2
    NYHABINGHI_SLOW = 3


class CspRelation(IntEnum):
    NOT_EQUAL = 0
    LESS_THAN = 1
    ADJACENT = 2


@dataclass(frozen=True)
class CspEdge:
    var_a: int
    var_b: int
    relation: CspRelation


@dataclass(frozen=True)
class CspResult:
    solvable: bool
    iterations: int
    pruned_values: int
    assignment: List[int]


@dataclass(frozen=True)
class SwitchEvaluation:
    complete: bool
    remaining_switches: int
    progress_ratio: float


def _rel_ok(a: int, b: int, rel: CspRelation) -> bool:
    if rel == CspRelation.NOT_EQUAL:
        return a != b
    if rel == CspRelation.LESS_THAN:
        return a < b
    if rel == CspRelation.ADJACENT:
        return abs(a - b) == 1
    return a != b


def _revise(dom_a: int, dom_b: int, rel: CspRelation, reversed_arc: bool) -> Tuple[int, bool, int]:
    kept = 0
    pruned = 0
    for va in range(16):
        if ((dom_a >> va) & 1) == 0:
            continue
        supported = False
        for vb in range(16):
            if ((dom_b >> vb) & 1) == 0:
                continue
            if _rel_ok(vb, va, rel) if reversed_arc else _rel_ok(va, vb, rel):
                supported = True
                break
        if supported:
            kept |= 1 << va
        else:
            pruned += 1
    return kept, kept != dom_a, pruned


class ConstraintSolver:
    def __init__(self, var_count: int, initial_domain: int) -> None:
        self.var_count = max(0, min(16, var_count))
        self.domains = [initial_domain & 0xFFFF for _ in range(self.var_count)]
        self.edges: List[CspEdge] = []

    def add_edge(self, var_a: int, var_b: int, rel: CspRelation) -> bool:
        if not (0 <= var_a < self.var_count and 0 <= var_b < self.var_count and var_a != var_b):
            return False
        self.edges.append(CspEdge(var_a, var_b, rel))
        return True

    def _ac3(self, doms: List[int]) -> Tuple[bool, int, int]:
        iterations = 0
        pruned_total = 0
        changed = True
        while changed and iterations < 256:
            changed = False
            iterations += 1
            for e in self.edges:
                new_a, mod_a, p_a = _revise(doms[e.var_a], doms[e.var_b], e.relation, False)
                pruned_total += p_a
                if mod_a:
                    doms[e.var_a] = new_a
                    changed = True
                    if new_a == 0:
                        return False, iterations, pruned_total
                new_b, mod_b, p_b = _revise(doms[e.var_b], doms[e.var_a], e.relation, True)
                pruned_total += p_b
                if mod_b:
                    doms[e.var_b] = new_b
                    changed = True
                    if new_b == 0:
                        return False, iterations, pruned_total
        return True, iterations, pruned_total

    def solve(self) -> CspResult:
        if self.var_count == 0:
            return CspResult(False, 0, 0, [])
        stats = [0, 0]
        assignment = [-1] * self.var_count

        def backtrack(doms: List[int], depth: int) -> bool:
            if depth > 16:
                return False
            ok, iters, pruned = self._ac3(doms)
            stats[0] += iters
            stats[1] += pruned
            if not ok:
                return False
            best_var = -1
            best_sz = 99
            for i, d in enumerate(doms):
                sz = d.bit_count()
                if sz == 0:
                    return False
                if 1 < sz < best_sz:
                    best_sz = sz
                    best_var = i
            if best_var < 0:
                for i, d in enumerate(doms):
                    assignment[i] = (d & -d).bit_length() - 1
                return True
            d = doms[best_var]
            for v in range(16):
                if ((d >> v) & 1) == 0:
                    continue
                branch = doms.copy()
                branch[best_var] = 1 << v
                if backtrack(branch, depth + 1):
                    return True
            return False

        solvable = backtrack(self.domains.copy(), 0)
        return CspResult(solvable, stats[0], stats[1], assignment)


def grid_transform_d4(mask: int, op: int) -> int:
    out = 0
    mode = op & 7
    for r in range(4):
        for c in range(4):
            if ((mask >> (r * 4 + c)) & 1) == 0:
                continue
            if mode == 0:
                nr, nc = r, c
            elif mode == 1:
                nr, nc = c, 3 - r
            elif mode == 2:
                nr, nc = 3 - r, 3 - c
            elif mode == 3:
                nr, nc = 3 - c, r
            elif mode == 4:
                nr, nc = r, 3 - c
            elif mode == 5:
                nr, nc = 3 - r, c
            elif mode == 6:
                nr, nc = c, r
            else:
                nr, nc = 3 - c, 3 - r
            out |= 1 << (nr * 4 + nc)
    return out


def grid_canonical_d4(mask: int) -> int:
    return min(grid_transform_d4(mask, op) for op in range(8))


def grid_d4_equivalent(mask_a: int, mask_b: int) -> bool:
    return grid_canonical_d4(mask_a) == grid_canonical_d4(mask_b)


def classify_rhythm(intervals_ms: Sequence[float], tol_ratio: float = 0.15) -> RhythmClass:
    if len(intervals_ms) < 3:
        return RhythmClass.UNKNOWN
    tol = tol_ratio if math.isfinite(tol_ratio) and 0.0 < tol_ratio < 0.5 else 0.15
    if any(not math.isfinite(x) or x <= 0.0 for x in intervals_ms):
        return RhythmClass.UNKNOWN
    avg = sum(intervals_ms) / float(len(intervals_ms))
    if abs(avg - 400.0) <= 400.0 * tol:
        return RhythmClass.STD_A_GALLOP_400MS
    if abs(avg - 300.0) <= 300.0 * tol:
        return RhythmClass.STD_AA_GALLOP_300MS
    if 550.0 <= avg <= 1250.0:
        return RhythmClass.NYHABINGHI_SLOW
    return RhythmClass.UNKNOWN


def evaluate_switches(current_mask: int, target_mask: int) -> SwitchEvaluation:
    total = (target_mask & 0xFFFFFFFFFFFFFFFF).bit_count()
    if total == 0:
        return SwitchEvaluation(True, 0, 1.0)
    done = (current_mask & target_mask & 0xFFFFFFFFFFFFFFFF).bit_count()
    rem = total - done
    return SwitchEvaluation(rem == 0, rem, done / float(total))
