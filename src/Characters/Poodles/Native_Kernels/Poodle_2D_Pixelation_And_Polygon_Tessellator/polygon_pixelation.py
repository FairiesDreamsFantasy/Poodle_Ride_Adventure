# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math


@dataclass(frozen=True)
class Point2D:
    x: float
    y: float


@dataclass(frozen=True)
class TriangleIdx:
    i0: int
    i1: int
    i2: int


def _cross2(a: Point2D, b: Point2D, c: Point2D) -> float:
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)


def cubic_bezier(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D, t: float) -> Point2D:
    u = max(0.0, min(1.0, t))
    om = 1.0 - u
    return Point2D(
        om**3 * p0.x + 3.0 * om * om * u * p1.x + 3.0 * om * u * u * p2.x + u**3 * p3.x,
        om**3 * p0.y + 3.0 * om * om * u * p1.y + 3.0 * om * u * u * p2.y + u**3 * p3.y,
    )


def signed_area(verts: list[Point2D]) -> float:
    if len(verts) < 3:
        return 0.0
    s = 0.0
    for i, vi in enumerate(verts):
        vj = verts[(i + 1) % len(verts)]
        s += vi.x * vj.y - vj.x * vi.y
    return 0.5 * s


def point_in_triangle(p: Point2D, a: Point2D, b: Point2D, c: Point2D) -> bool:
    c1, c2, c3 = _cross2(a, b, p), _cross2(b, c, p), _cross2(c, a, p)
    return not ((c1 < -1e-12 or c2 < -1e-12 or c3 < -1e-12) and (c1 > 1e-12 or c2 > 1e-12 or c3 > 1e-12))


def triangulate_ear_clip(verts: list[Point2D]) -> list[TriangleIdx]:
    tris: list[TriangleIdx] = []
    if len(verts) < 3:
        return tris
    idx = list(range(len(verts)))
    ccw = 1.0 if signed_area(verts) >= 0.0 else -1.0
    guard = len(verts) * len(verts)
    while len(idx) > 3 and guard > 0:
        guard -= 1
        clipped = False
        rem = len(idx)
        for k in range(rem):
            pk, nk = (k - 1) % rem, (k + 1) % rem
            ia, ib, ic = idx[pk], idx[k], idx[nk]
            if _cross2(verts[ia], verts[ib], verts[ic]) * ccw <= 1e-10:
                continue
            if any(point_in_triangle(verts[idx[m]], verts[ia], verts[ib], verts[ic]) for m in range(rem) if m not in (pk, k, nk)):
                continue
            tris.append(TriangleIdx(ia, ib, ic))
            idx.pop(k)
            clipped = True
            break
        if not clipped:
            break
    if len(idx) == 3:
        tris.append(TriangleIdx(idx[0], idx[1], idx[2]))
    return tris


def sdf_rounded_box(px: float, py: float, hw: float, hh: float, radius: float) -> float:
    qx, qy = abs(px) - (hw - radius), abs(py) - (hh - radius)
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - radius
