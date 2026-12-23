// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleVec3 {
    public let x: Double
    public let y: Double
    public let z: Double

    public func dot(_ o: PoodleVec3) -> Double {
        x * o.x + y * o.y + z * o.z
    }

    public func normalized() -> PoodleVec3 {
        let l2 = dot(self)
        if l2 <= 1e-18 { return PoodleVec3(x: 0, y: 1, z: 0) }
        let inv = 1.0 / sqrt(l2)
        return PoodleVec3(x: x * inv, y: y * inv, z: z * inv)
    }
}

public enum PoodleSpherical3DSolver {
    public static func rotateYawPitch(_ v: PoodleVec3, yawRad: Double, pitchRad: Double) -> PoodleVec3 {
        let cy = cos(yawRad), sy = sin(yawRad)
        let cp = cos(pitchRad), sp = sin(pitchRad)
        let x1 = v.x * cy + v.z * sy
        let z1 = -v.x * sy + v.z * cy
        return PoodleVec3(x: x1, y: v.y * cp - z1 * sp, z: v.y * sp + z1 * cp)
    }

    public static func ggxNdf(ndh: Double, roughness: Double) -> Double {
        let n = min(max(ndh, 0.0), 1.0)
        let r = max(0.04, roughness)
        let a = r * r
        let a2 = a * a
        let d = (n * n) * (a2 - 1.0) + 1.0
        return a2 / (Double.pi * d * d + 1e-12)
    }
}
