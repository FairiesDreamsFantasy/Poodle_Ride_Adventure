// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct CraftTelemetrySnapshot {
    public let abigayBarkGain: Double
    public let corePetGain: Double
    public let abigailPetGain: Double
    public let gallopAMs: Double
    public let gallopAaMs: Double
    public let anninneTailDeg: Double
    public let poodleY: Double
    public let headY: Double
    public let riderLeanY: Double
    public let skyRampWidthFt: Double
    public let hudBottomY: Double
    public let canvasTopY: Double
    public let babylonianSharesCraftedAudio: Bool
}

public enum PoodleTelemetryInvariants {
    public static let crc32cPoly: UInt32 = 0x82F63B78
    public static let abigayBarkGain = 0.5125
    public static let petGainCore = 1.040
    public static let petGainAbigail = 1.050
    public static let gallopAMs = 400.0
    public static let gallopAaMs = 300.0
    public static let anninneTailDeg = 45.0
    public static let skyRampFt = 19.5

    public static let faultBarkGain: UInt32 = 1 << 0
    public static let faultPetGain: UInt32 = 1 << 1
    public static let faultGallopTiming: UInt32 = 1 << 2
    public static let faultTailAngle: UInt32 = 1 << 3
    public static let faultHeadStability: UInt32 = 1 << 4
    public static let faultSkyRampDim: UInt32 = 1 << 5
    public static let faultHudBelowCanvas: UInt32 = 1 << 6
    public static let faultBabylonLeak: UInt32 = 1 << 7

    public static func crc32c(seed: UInt32 = 0, data: [UInt8]) -> UInt32 {
        var crc = ~seed
        for b in data {
            crc ^= UInt32(b)
            for _ in 0..<8 {
                let mask: UInt32 = (crc & 1) != 0 ? 0xFFFFFFFF : 0
                crc = (crc >> 1) ^ (crc32cPoly & mask)
            }
        }
        return ~crc
    }

    public static func digest(_ t: CraftTelemetrySnapshot) -> UInt32 {
        var bytes: [UInt8] = []
        let vals = [
            t.abigayBarkGain, t.corePetGain, t.abigailPetGain,
            t.gallopAMs, t.gallopAaMs, t.anninneTailDeg,
            t.poodleY, t.headY, t.riderLeanY,
            t.skyRampWidthFt, t.hudBottomY, t.canvasTopY
        ]
        for v in vals {
            var le = v.bitPattern.littleEndian
            withUnsafeBytes(of: &le) { bytes.append(contentsOf: $0) }
        }
        bytes.append(t.babylonianSharesCraftedAudio ? 1 : 0)
        return crc32c(seed: 0, data: bytes)
    }

    public static func audit(_ t: CraftTelemetrySnapshot) -> UInt32 {
        var f: UInt32 = 0
        if abs(t.abigayBarkGain - abigayBarkGain) > 1e-6 { f |= faultBarkGain }
        if abs(t.corePetGain - petGainCore) > 1e-6 || abs(t.abigailPetGain - petGainAbigail) > 1e-6 { f |= faultPetGain }
        if abs(t.gallopAMs - gallopAMs) > 1e-6 || abs(t.gallopAaMs - gallopAaMs) > 1e-6 { f |= faultGallopTiming }
        if abs(t.anninneTailDeg - anninneTailDeg) > 1e-6 { f |= faultTailAngle }
        if abs(t.headY - t.poodleY) > 1e-9 || !t.riderLeanY.isFinite { f |= faultHeadStability }
        if abs(t.skyRampWidthFt - skyRampFt) > 1e-6 { f |= faultSkyRampDim }
        if t.hudBottomY > t.canvasTopY + 1e-9 { f |= faultHudBelowCanvas }
        if t.babylonianSharesCraftedAudio { f |= faultBabylonLeak }
        return f
    }
}
