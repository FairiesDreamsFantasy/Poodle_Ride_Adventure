// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct FurVec3 {
    public let x: Double
    public let y: Double
    public let z: Double
}

public struct FurShaderSpec {
    public let curlFreq: Double
    public let bumpStrength: Double
    public let primaryRoughness: Double
    public let secondaryRoughness: Double
    public let primaryShift: Double
    public let secondaryShift: Double
    public let rimPower: Double
    public let rimGain: Double
    public let diffuseWrap: Double
}

public struct FurSample {
    public let diffuse: Double
    public let primarySpec: Double
    public let secondarySpec: Double
    public let rimTerm: Double
    public let totalIntensity: Double
    public let perturbedNormal: FurVec3
}

public enum PoodleFurLighting {
    public static func specForPoodle(index: Int) -> FurShaderSpec {
        switch index {
        case 1: return FurShaderSpec(curlFreq: 6.5, bumpStrength: 0.22, primaryRoughness: 0.30, secondaryRoughness: 0.52, primaryShift: -0.06, secondaryShift: 0.09, rimPower: 3.2, rimGain: 0.34, diffuseWrap: 0.26)
        case 2: return FurShaderSpec(curlFreq: 8.0, bumpStrength: 0.18, primaryRoughness: 0.38, secondaryRoughness: 0.62, primaryShift: -0.08, secondaryShift: 0.10, rimPower: 2.8, rimGain: 0.30, diffuseWrap: 0.28)
        case 3: return FurShaderSpec(curlFreq: 7.4, bumpStrength: 0.16, primaryRoughness: 0.36, secondaryRoughness: 0.58, primaryShift: -0.07, secondaryShift: 0.11, rimPower: 3.0, rimGain: 0.32, diffuseWrap: 0.25)
        default: return FurShaderSpec(curlFreq: 9.2, bumpStrength: 0.26, primaryRoughness: 0.42, secondaryRoughness: 0.68, primaryShift: -0.08, secondaryShift: 0.12, rimPower: 3.4, rimGain: 0.38, diffuseWrap: 0.24)
        }
    }

    private static func norm(_ v: FurVec3) -> FurVec3 {
        let m = sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
        return m < 1e-12 ? FurVec3(x: 0, y: 1, z: 0) : FurVec3(x: v.x / m, y: v.y / m, z: v.z / m)
    }

    private static func dot(_ a: FurVec3, _ b: FurVec3) -> Double { a.x * b.x + a.y * b.y + a.z * b.z }

    private static func hashLattice(_ x: Int32, _ y: Int32, _ z: Int32) -> Double {
        var h = UInt32(bitPattern: x) &* 374761393 &+ UInt32(bitPattern: y) &* 668265263 &+ UInt32(bitPattern: z) &* 2147483647
        h = (h ^ (h >> 13)) &* 1274126177
        h ^= (h >> 16)
        return Double(h & 0x00FFFFFF) / 16777216.0
    }

    private static func fade(_ t: Double) -> Double { t * t * t * (t * (t * 6.0 - 15.0) + 10.0) }

    private static func valueNoise3(_ x: Double, _ y: Double, _ z: Double) -> Double {
        let fx = floor(x), fy = floor(y), fz = floor(z)
        let ix = Int32(fx), iy = Int32(fy), iz = Int32(fz)
        let ux = fade(x - fx), uy = fade(y - fy), uz = fade(z - fz)
        let x00 = hashLattice(ix, iy, iz) + ux * (hashLattice(ix + 1, iy, iz) - hashLattice(ix, iy, iz))
        let x10 = hashLattice(ix, iy + 1, iz) + ux * (hashLattice(ix + 1, iy + 1, iz) - hashLattice(ix, iy + 1, iz))
        let x01 = hashLattice(ix, iy, iz + 1) + ux * (hashLattice(ix + 1, iy, iz + 1) - hashLattice(ix, iy, iz + 1))
        let x11 = hashLattice(ix, iy + 1, iz + 1) + ux * (hashLattice(ix + 1, iy + 1, iz + 1) - hashLattice(ix, iy + 1, iz + 1))
        let y0 = x00 + uy * (x10 - x00)
        let y1 = x01 + uy * (x11 - x01)
        return y0 + uz * (y1 - y0)
    }

    public static func fbm3(x: Double, y: Double, z: Double, octaves: Int = 3) -> Double {
        var sum = 0.0, amp = 0.5, freq = 1.0
        for _ in 0..<min(6, max(1, octaves)) {
            sum += amp * (2.0 * valueNoise3(x * freq, y * freq, z * freq) - 1.0)
            freq *= 2.03
            amp *= 0.5
        }
        return sum
    }

    public static func evaluate(spec: FurShaderSpec, pos: FurVec3, normal: FurVec3, tangent: FurVec3, viewDir: FurVec3, lightDir: FurVec3) -> FurSample {
        let eps = 0.015
        let f0 = fbm3(x: pos.x * spec.curlFreq, y: pos.y * spec.curlFreq, z: pos.z * spec.curlFreq)
        let gx = (fbm3(x: (pos.x + eps) * spec.curlFreq, y: pos.y * spec.curlFreq, z: pos.z * spec.curlFreq) - f0) / eps
        let gy = (fbm3(x: pos.x * spec.curlFreq, y: (pos.y + eps) * spec.curlFreq, z: pos.z * spec.curlFreq) - f0) / eps
        let gz = (fbm3(x: pos.x * spec.curlFreq, y: pos.y * spec.curlFreq, z: (pos.z + eps) * spec.curlFreq) - f0) / eps
        let bn = norm(normal)
        let n = norm(FurVec3(x: bn.x - spec.bumpStrength * gx, y: bn.y - spec.bumpStrength * gy, z: bn.z - spec.bumpStrength * gz))
        let l = norm(lightDir), v = norm(viewDir)
        let h = norm(FurVec3(x: l.x + v.x, y: l.y + v.y, z: l.z + v.z))
        let wrap = min(0.8, max(0.0, spec.diffuseWrap))
        let diffuse = max(0.0, (dot(n, l) + wrap) / (1.0 + wrap))
        func lobe(_ shift: Double, _ rough: Double) -> Double {
            let t = norm(FurVec3(x: tangent.x + shift * n.x, y: tangent.y + shift * n.y, z: tangent.z + shift * n.z))
            let sinTh = sqrt(max(0.0, 1.0 - pow(min(1.0, max(-1.0, dot(t, h))), 2.0)))
            let r = min(1.0, max(0.05, rough))
            return pow(sinTh, max(1.0, 2.0 / (r * r) - 2.0))
        }
        let s1 = 0.28 * lobe(spec.primaryShift, spec.primaryRoughness) * max(0.15, diffuse)
        let s2 = 0.14 * lobe(spec.secondaryShift, spec.secondaryRoughness) * max(0.15, diffuse)
        let rim = spec.rimGain * pow(1.0 - min(1.0, max(0.0, dot(n, v))), spec.rimPower)
        return FurSample(diffuse: diffuse, primarySpec: s1, secondarySpec: s2, rimTerm: rim, totalIntensity: diffuse + s1 + s2 + rim, perturbedNormal: n)
    }
}
