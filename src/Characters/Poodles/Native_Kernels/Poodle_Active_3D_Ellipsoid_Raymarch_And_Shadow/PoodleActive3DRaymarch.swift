// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleSdfVec3 {
    public let x: Double, y: Double, z: Double
}

public struct PoodleAnatomyAssembly {
    public let torsoRx: Double, torsoRy: Double, torsoRz: Double
    public let headR: Double, muzzleLen: Double, tailAngleRad: Double
    public let poodleYOffset: Double, riderLeanYOffset: Double, blendK: Double
}

public enum PoodleActive3DRaymarch {
    public static let anninneTailRad = 0.7853981633974483

    public static func smoothMin(_ a: Double, _ b: Double, k: Double) -> Double {
        let kk = max(1e-5, k)
        let h = max(kk - abs(a - b), 0.0) / kk
        return min(a, b) - h * h * kk * 0.25
    }

    public static func sdEllipsoid(_ p: PoodleSdfVec3, _ r: PoodleSdfVec3) -> Double {
        let rx = max(1e-4, r.x), ry = max(1e-4, r.y), rz = max(1e-4, r.z)
        let k0 = sqrt(pow(p.x / rx, 2) + pow(p.y / ry, 2) + pow(p.z / rz, 2))
        let k1 = sqrt(pow(p.x / (rx * rx), 2) + pow(p.y / (ry * ry), 2) + pow(p.z / (rz * rz), 2))
        if k0 < 1e-12 { return -min(rx, min(ry, rz)) }
        return k0 * (k0 - 1.0) / max(1e-12, k1)
    }

    public static func sdAnatomy(_ p: PoodleSdfVec3, _ a: PoodleAnatomyAssembly) -> Double {
        let dTorso = sdEllipsoid(.init(x: p.x, y: p.y - a.poodleYOffset, z: p.z), .init(x: a.torsoRx, y: a.torsoRy, z: a.torsoRz))
        let dHead = sdEllipsoid(.init(x: p.x - a.torsoRx * 0.85, y: p.y - (a.poodleYOffset + a.torsoRy * 1.15), z: p.z), .init(x: a.headR, y: a.headR * 1.06, z: a.headR * 0.94))
        let dMuz = sdEllipsoid(.init(x: p.x - (a.torsoRx * 0.85 + a.headR + a.muzzleLen * 0.45), y: p.y - (a.poodleYOffset + a.torsoRy * 1.05), z: p.z), .init(x: a.muzzleLen * 0.65, y: a.headR * 0.46, z: a.headR * 0.42))
        let tx = -a.torsoRx * 0.95 - 0.14 * cos(a.tailAngleRad)
        let ty = a.poodleYOffset + a.torsoRy * 0.45 + 0.14 * sin(a.tailAngleRad)
        let dTail = sdEllipsoid(.init(x: p.x - tx, y: p.y - ty, z: p.z), .init(x: 0.11, y: 0.11, z: 0.11))
        return smoothMin(smoothMin(smoothMin(dTorso, dHead, k: a.blendK), dMuz, k: a.blendK * 0.6), dTail, k: a.blendK * 0.5)
    }
}
