// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (Swift 5.9)

import Foundation

public struct Vec2 { public let x, y: Double }

public struct Vec3 {
    public let x, y, z: Double
    public func add(_ o: Vec3) -> Vec3 { Vec3(x: x + o.x, y: y + o.y, z: z + o.z) }
    public func sub(_ o: Vec3) -> Vec3 { Vec3(x: x - o.x, y: y - o.y, z: z - o.z) }
    public func scale(_ s: Double) -> Vec3 { Vec3(x: x * s, y: y * s, z: z * s) }
    public func dot(_ o: Vec3) -> Double { x * o.x + y * o.y + z * o.z }
    public func cross(_ o: Vec3) -> Vec3 { Vec3(x: y * o.z - z * o.y, y: z * o.x - x * o.z, z: x * o.y - y * o.x) }
    public func normalized() -> Vec3 {
        let l = sqrt(dot(self))
        return l > 1e-12 ? scale(1.0 / l) : Vec3(x: 0, y: 0, z: 0)
    }
}

public struct Quat {
    public let w, x, y, z: Double
    public func normalized() -> Quat {
        let n = sqrt(w * w + x * x + y * y + z * z)
        return n > 1e-12 ? Quat(w: w / n, x: x / n, y: y / n, z: z / n) : Quat(w: 1, x: 0, y: 0, z: 0)
    }
    public static func fromAxisAngle(_ axis: Vec3, _ angleRad: Double) -> Quat {
        let a = axis.normalized(), h = angleRad * 0.5, s = sin(h)
        return Quat(w: cos(h), x: a.x * s, y: a.y * s, z: a.z * s).normalized()
    }
    public func rotate(_ v: Vec3) -> Vec3 {
        let u = normalized(), qv = Vec3(x: u.x, y: u.y, z: u.z)
        let t = qv.cross(v).scale(2.0)
        return v.add(t.scale(u.w)).add(qv.cross(t))
    }
}

public func bezierCubicEval(_ p0: Vec3, _ p1: Vec3, _ p2: Vec3, _ p3: Vec3, _ t: Double) -> Vec3 {
    let u = min(1.0, max(0.0, t)), iu = 1.0 - u
    return p0.scale(iu * iu * iu).add(p1.scale(3 * iu * iu * u))
             .add(p2.scale(3 * iu * u * u)).add(p3.scale(u * u * u))
}
