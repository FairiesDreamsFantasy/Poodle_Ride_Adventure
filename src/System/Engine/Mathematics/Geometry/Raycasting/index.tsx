/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Mathematics/Geometry/Raycasting/index.tsx
 *
 * Deterministic 2D & 3D Geometric Raycasting Engine.
 * Supports heading-aligned ray-vs-AABB, ray-vs-segment (walls/doors/gates/mirrors),
 * ray-vs-circle (hotspots/landmarks), perimeter enclosure intersections, and 3D spheres.
 */

import type { Direction } from '@/src/types';

export interface Vector2D {
  x: number;
  y: number;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Ray2D {
  origin: Vector2D;
  direction: Vector2D; // Normalized unit vector
}

export interface RayHit2D {
  hit: boolean;
  distance: number;
  point?: Vector2D;
  wallEdge?: 'North' | 'South' | 'East' | 'West';
}

export interface Ray3D {
  origin: Vector3D;
  direction: Vector3D;
}

export interface RayHit3D {
  hit: boolean;
  distance: number;
  point?: Vector3D;
  normal?: Vector3D;
}

const DIRECTION_ANGLES_DEG: Record<string, number> = {
  North: 0,
  Northeast: 45,
  East: 90,
  Southeast: 135,
  South: 180,
  Southwest: 225,
  West: 270,
  Northwest: 315,
};

export class RaycastingEngine {
  /**
   * Resolves a normalized 2D unit heading vector matching Poodle Ride Adventure's
   * world coordinate frame (+Y North = 0 deg, +X East = 90 deg, -Y South = 180 deg, -X West = 270 deg).
   */
  public static computeHeadingUnitVector(
    rotationDeg: number,
    direction?: Direction | string
  ): Vector2D {
    const resolvedDeg = Number.isFinite(rotationDeg)
      ? rotationDeg
      : DIRECTION_ANGLES_DEG[direction || 'North'] ?? 0;
    const rad = (resolvedDeg * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const mag = Math.hypot(dx, dy) || 1;
    return { x: dx / mag, y: dy / mag };
  }

  /**
   * 2D Ray vs Axis-Aligned Bounding Box (slab method).
   * Handles degenerate zero-thickness wall slabs cleanly as well.
   */
  public static intersectRayAABB2D(
    ray: Ray2D,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number
  ): RayHit2D {
    const eps = 1e-9;
    const invDx = Math.abs(ray.direction.x) > eps ? 1 / ray.direction.x : Infinity;
    const invDy = Math.abs(ray.direction.y) > eps ? 1 / ray.direction.y : Infinity;

    let tmin: number;
    let tmax: number;
    let enterX = false;

    if (!Number.isFinite(invDx)) {
      if (ray.origin.x < minX - 0.5 || ray.origin.x > maxX + 0.5) {
        return { hit: false, distance: Infinity };
      }
      tmin = -Infinity;
      tmax = Infinity;
    } else {
      const tx1 = (minX - ray.origin.x) * invDx;
      const tx2 = (maxX - ray.origin.x) * invDx;
      tmin = Math.min(tx1, tx2);
      tmax = Math.max(tx1, tx2);
      enterX = true;
    }

    let tymin: number;
    let tymax: number;
    let enterY = false;

    if (!Number.isFinite(invDy)) {
      if (ray.origin.y < minY - 0.5 || ray.origin.y > maxY + 0.5) {
        return { hit: false, distance: Infinity };
      }
      tymin = -Infinity;
      tymax = Infinity;
    } else {
      const ty1 = (minY - ray.origin.y) * invDy;
      const ty2 = (maxY - ray.origin.y) * invDy;
      tymin = Math.min(ty1, ty2);
      tymax = Math.max(ty1, ty2);
      enterY = true;
    }

    const tEnter = Math.max(tmin, tymin);
    const tExit = Math.min(tmax, tymax);

    if (tExit < 0 || tEnter > tExit) {
      return { hit: false, distance: Infinity };
    }

    const dist = tEnter >= 0 ? tEnter : 0;
    let wallEdge: RayHit2D['wallEdge'];
    if (enterY && (!enterX || tymin >= tmin)) {
      wallEdge = ray.direction.y >= 0 ? 'South' : 'North';
    } else if (enterX) {
      wallEdge = ray.direction.x >= 0 ? 'West' : 'East';
    }

    return {
      hit: true,
      distance: dist,
      point: {
        x: ray.origin.x + ray.direction.x * dist,
        y: ray.origin.y + ray.direction.y * dist,
      },
      wallEdge,
    };
  }

  /**
   * 2D Ray vs Line Segment (doorways, gates, archways, wall murals, mirrors).
   */
  public static intersectRaySegment2D(
    ray: Ray2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): RayHit2D {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = ray.direction.x * sy - ray.direction.y * sx;
    if (Math.abs(denom) < 1e-8) {
      return { hit: false, distance: Infinity };
    }

    const qpx = x1 - ray.origin.x;
    const qpy = y1 - ray.origin.y;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * ray.direction.y - qpy * ray.direction.x) / denom;

    if (t < 0 || u < -0.001 || u > 1.001) {
      return { hit: false, distance: Infinity };
    }

    return {
      hit: true,
      distance: t,
      point: {
        x: ray.origin.x + ray.direction.x * t,
        y: ray.origin.y + ray.direction.y * t,
      },
    };
  }

  /**
   * 2D Ray vs Circle (hotspots, beacons, circular structures).
   */
  public static intersectRayCircle2D(
    ray: Ray2D,
    centerX: number,
    centerY: number,
    radius: number
  ): RayHit2D {
    const ocx = ray.origin.x - centerX;
    const ocy = ray.origin.y - centerY;
    const a = ray.direction.x * ray.direction.x + ray.direction.y * ray.direction.y;
    const b = 2 * (ocx * ray.direction.x + ocy * ray.direction.y);
    const c = ocx * ocx + ocy * ocy - radius * radius;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return { hit: false, distance: Infinity };

    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / (2 * a);
    const t2 = (-b + sqrtDisc) / (2 * a);
    const dist = t1 >= 0 ? t1 : t2 >= 0 ? 0 : -1;
    if (dist < 0) return { hit: false, distance: Infinity };

    return {
      hit: true,
      distance: dist,
      point: {
        x: ray.origin.x + ray.direction.x * dist,
        y: ray.origin.y + ray.direction.y * dist,
      },
    };
  }

  /**
   * Casts a 2D ray from inside a rectangular arena [0..width] x [0..height]
   * and returns exact Euclidean distance + struck perimeter wall edge.
   */
  public static intersectRayBounds2D(
    ray: Ray2D,
    width: number,
    height: number
  ): RayHit2D {
    const eps = 1e-6;
    const hits: { dist: number; wallEdge: 'North' | 'South' | 'East' | 'West' }[] = [];

    if (ray.direction.x > eps) {
      hits.push({ dist: Math.max(0, (width - ray.origin.x) / ray.direction.x), wallEdge: 'East' });
    } else if (ray.direction.x < -eps) {
      hits.push({ dist: Math.max(0, (0 - ray.origin.x) / ray.direction.x), wallEdge: 'West' });
    }

    if (ray.direction.y > eps) {
      hits.push({ dist: Math.max(0, (height - ray.origin.y) / ray.direction.y), wallEdge: 'North' });
    } else if (ray.direction.y < -eps) {
      hits.push({ dist: Math.max(0, (0 - ray.origin.y) / ray.direction.y), wallEdge: 'South' });
    }

    const valid = hits.filter((h) => Number.isFinite(h.dist) && h.dist >= 0);
    if (valid.length === 0) {
      return { hit: false, distance: Infinity };
    }

    valid.sort((a, b) => a.dist - b.dist);
    const closest = valid[0];
    return {
      hit: true,
      distance: closest.dist,
      point: {
        x: ray.origin.x + ray.direction.x * closest.dist,
        y: ray.origin.y + ray.direction.y * closest.dist,
      },
      wallEdge: closest.wallEdge,
    };
  }

  /** 3D Ray vs Sphere intersection (Opossum Ride Adventure geometric parity). */
  public static intersectSphere(
    ray: Ray3D,
    sphereCenter: Vector3D,
    radius: number
  ): RayHit3D {
    const oc = {
      x: ray.origin.x - sphereCenter.x,
      y: ray.origin.y - sphereCenter.y,
      z: ray.origin.z - sphereCenter.z,
    };
    const a =
      ray.direction.x * ray.direction.x +
      ray.direction.y * ray.direction.y +
      ray.direction.z * ray.direction.z;
    const b =
      2 *
      (oc.x * ray.direction.x +
        oc.y * ray.direction.y +
        oc.z * ray.direction.z);
    const c = oc.x * oc.x + oc.y * oc.y + oc.z * oc.z - radius * radius;
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0 || a < 1e-12) return { hit: false, distance: Infinity };

    const dist = (-b - Math.sqrt(discriminant)) / (2 * a);
    if (dist < 0) return { hit: false, distance: Infinity };

    const hitPoint = {
      x: ray.origin.x + ray.direction.x * dist,
      y: ray.origin.y + ray.direction.y * dist,
      z: ray.origin.z + ray.direction.z * dist,
    };
    const nx = hitPoint.x - sphereCenter.x;
    const ny = hitPoint.y - sphereCenter.y;
    const nz = hitPoint.z - sphereCenter.z;
    const nMag = Math.hypot(nx, ny, nz) || 1;
    return {
      hit: true,
      distance: dist,
      point: hitPoint,
      normal: { x: nx / nMag, y: ny / nMag, z: nz / nMag },
    };
  }
}

export default RaycastingEngine;
