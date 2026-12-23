# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (Python 3)."""

from dataclasses import dataclass
import math
from typing import List, Optional, Sequence, Tuple


@dataclass(frozen=True)
class Vec2:
    x: float
    y: float


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float

    def __add__(self, o: "Vec3") -> "Vec3":
        return Vec3(self.x + o.x, self.y + o.y, self.z + o.z)

    def __sub__(self, o: "Vec3") -> "Vec3":
        return Vec3(self.x - o.x, self.y - o.y, self.z - o.z)

    def scale(self, s: float) -> "Vec3":
        return Vec3(self.x * s, self.y * s, self.z * s)

    def dot(self, o: "Vec3") -> float:
        return self.x * o.x + self.y * o.y + self.z * o.z

    def cross(self, o: "Vec3") -> "Vec3":
        return Vec3(self.y * o.z - self.z * o.y, self.z * o.x - self.x * o.z, self.x * o.y - self.y * o.x)

    def length(self) -> float:
        return math.sqrt(self.dot(self))

    def normalize(self) -> "Vec3":
        l = self.length()
        return self.scale(1.0 / l) if (math.isfinite(l) and l > 1e-12) else Vec3(0.0, 0.0, 0.0)


@dataclass(frozen=True)
class Quat:
    w: float
    x: float
    y: float
    z: float

    def normalize(self) -> "Quat":
        n = math.sqrt(self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z)
        return Quat(self.w / n, self.x / n, self.y / n, self.z / n) if (math.isfinite(n) and n > 1e-12) else Quat(1, 0, 0, 0)

    @staticmethod
    def from_axis_angle(axis: Vec3, angle_rad: float) -> "Quat":
        a = axis.normalize()
        h = angle_rad * 0.5
        s = math.sin(h)
        return Quat(math.cos(h), a.x * s, a.y * s, a.z * s).normalize()

    def rotate(self, v: Vec3) -> Vec3:
        u = self.normalize()
        qv = Vec3(u.x, u.y, u.z)
        t = qv.cross(v).scale(2.0)
        return v + t.scale(u.w) + qv.cross(t)

    def slerp(self, other: "Quat", t: float) -> "Quat":
        qa, qb = self.normalize(), other.normalize()
        u = max(0.0, min(1.0, t))
        d = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z
        if d < 0.0:
            d = -d
            qb = Quat(-qb.w, -qb.x, -qb.y, -qb.z)
        if d > 0.9995:
            return Quat(qa.w + u * (qb.w - qa.w), qa.x + u * (qb.x - qa.x),
                        qa.y + u * (qb.y - qa.y), qa.z + u * (qb.z - qa.z)).normalize()
        theta = math.acos(max(-1.0, min(1.0, d)))
        st = math.sin(theta)
        wa, wb = math.sin((1.0 - u) * theta) / st, math.sin(u * theta) / st
        return Quat(wa * qa.w + wb * qb.w, wa * qa.x + wb * qb.x, wa * qa.y + wb * qb.y, wa * qa.z + wb * qb.z)


def mat4_identity() -> List[float]:
    m = [0.0] * 16
    m[0] = m[5] = m[10] = m[15] = 1.0
    return m


def mat4_mul(a: Sequence[float], b: Sequence[float]) -> List[float]:
    out = [0.0] * 16
    for col in range(4):
        for row in range(4):
            out[col * 4 + row] = sum(a[k * 4 + row] * b[col * 4 + k] for k in range(4))
    return out


def ray_aabb_intersect(origin: Vec3, direction: Vec3, bmin: Vec3, bmax: Vec3) -> Optional[Tuple[float, float]]:
    tmin, tmax = -1e30, 1e30
    for o, d, lo, hi in zip((origin.x, origin.y, origin.z), (direction.x, direction.y, direction.z),
                            (bmin.x, bmin.y, bmin.z), (bmax.x, bmax.y, bmax.z)):
        if abs(d) < 1e-12:
            if o < lo or o > hi:
                return None
        else:
            t1, t2 = (lo - o) / d, (hi - o) / d
            if t1 > t2:
                t1, t2 = t2, t1
            tmin, tmax = max(tmin, t1), min(tmax, t2)
            if tmin > tmax:
                return None
    return (max(0.0, tmin), tmax) if tmax >= 0.0 else None


def point_in_polygon_winding(p: Vec2, verts: Sequence[Vec2]) -> bool:
    if len(verts) < 3:
        return False
    wn = 0
    for i in range(len(verts)):
        a, b = verts[i], verts[(i + 1) % len(verts)]
        side = (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y)
        if a.y <= p.y:
            if b.y > p.y and side > 0.0:
                wn += 1
        elif b.y <= p.y and side < 0.0:
            wn -= 1
    return wn != 0


def bezier_cubic_eval(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: float) -> Vec3:
    u = max(0.0, min(1.0, t))
    iu = 1.0 - u
    return p0.scale(iu ** 3) + p1.scale(3.0 * iu * iu * u) + p2.scale(3.0 * iu * u * u) + p3.scale(u ** 3)


def catmull_rom_eval(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: float) -> Vec3:
    u = max(0.0, min(1.0, t))
    u2, u3 = u * u, u * u * u
    return (p1.scale(2.0) + (p2 - p0).scale(u)
            + (p0.scale(2.0) - p1.scale(5.0) + p2.scale(4.0) - p3).scale(u2)
            + (p1.scale(3.0) - p0 - p2.scale(3.0) + p3).scale(u3)).scale(0.5)
