// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (Swift)

import Foundation

public enum ZoneClass: UInt8 {
    case enclosedRoom = 0
    case grandFoyer = 1
    case porchOpen = 2
    case archwayPortal = 3
    case outdoorGarden = 4
    case meditationHall = 5
    case cavernStone = 6
}

public enum CraftedPoodleEcho: UInt8 {
    case abigay = 0
    case anninneAmelia = 1
    case dymond = 2
    case abigail = 3
}

public struct RoomGeometry {
    public let lengthFt: Double
    public let widthFt: Double
    public let heightFt: Double
    public let floorAlpha: Double
    public let wallAlpha: Double
    public let ceilingAlpha: Double
    public let humidityPct: Double
    public let openApertureRatio: Double
    public let zoneClass: ZoneClass
}

public struct ReverbSolution {
    public let dryBypass: Bool
    public let volumeM3: Double
    public let surfaceAreaM2: Double
    public let meanAlpha: Double
    public let rt60Sec: Double
    public let predelayMs: Double
    public let wetGain: Double
    public let dampingHz: Double
    public let schroederHz: Double
    public let criticalDistM: Double
}

public struct BarkEchoPlan {
    public let echoActive: Bool
    public let primaryDelayMs: Double
    public let secondaryDelayMs: Double
    public let primaryGain: Double
    public let secondaryGain: Double
    public let feedbackLimit: Double
}

public enum ReverbAdaptationEngine {
    public static let ftToMeters: Double = 0.3048
    public static let speedOfSoundMs: Double = 343.2
    public static let eyringConstant: Double = 0.161

    private static func clamp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
        min(hi, max(lo, v))
    }

    public static func airAttenuationM(humidityPct: Double) -> Double {
        let rh = clamp(humidityPct, 10.0, 95.0)
        let dryExcess = (100.0 - rh) / 90.0
        return 0.0012 + 0.0048 * dryExcess * dryExcess
    }

    public static func isDryBypass(_ g: RoomGeometry) -> Bool {
        switch g.zoneClass {
        case .porchOpen, .archwayPortal, .outdoorGarden, .meditationHall:
            return true
        default:
            return g.openApertureRatio >= 0.42
        }
    }

    public static func solveCavity(_ g: RoomGeometry) -> ReverbSolution {
        let lx = clamp(g.lengthFt, 6.0, 2000.0) * ftToMeters
        let ly = clamp(g.widthFt, 6.0, 2000.0) * ftToMeters
        let lz = clamp(g.heightFt, 7.0, 240.0) * ftToMeters

        let vol = lx * ly * lz
        let areaFloor = lx * ly
        let areaWalls = 2.0 * (lx + ly) * lz
        let totalArea = 2.0 * areaFloor + areaWalls

        let aFloor = clamp(g.floorAlpha, 0.01, 0.98)
        let aWall = clamp(g.wallAlpha, 0.01, 0.98)
        let aCeil = clamp(g.ceilingAlpha, 0.01, 0.98)
        let openR = clamp(g.openApertureRatio, 0.0, 0.95)

        let closedAlpha = (areaFloor * aFloor + areaWalls * aWall + areaFloor * aCeil) / totalArea
        let effAlpha = clamp((1.0 - openR) * closedAlpha + openR * 0.99, 0.02, 0.985)

        if isDryBypass(g) {
            return ReverbSolution(dryBypass: true, volumeM3: vol, surfaceAreaM2: totalArea, meanAlpha: effAlpha, rt60Sec: 0.0, predelayMs: 0.0, wetGain: 0.0, dampingHz: 12000.0, schroederHz: 0.0, criticalDistM: 1e6)
        }

        let mAir = airAttenuationM(humidityPct: g.humidityPct)
        let denom = (-totalArea * log(1.0 - effAlpha)) + 4.0 * mAir * vol
        let rt60 = clamp(denom > 1e-6 ? (eyringConstant * vol) / denom : 0.25, 0.12, 4.80)
        let meanFreePath = (4.0 * vol) / totalArea

        return ReverbSolution(
            dryBypass: false,
            volumeM3: vol,
            surfaceAreaM2: totalArea,
            meanAlpha: effAlpha,
            rt60Sec: rt60,
            predelayMs: clamp((meanFreePath / speedOfSoundMs) * 1000.0, 4.0, 68.0),
            wetGain: clamp((1.0 - effAlpha) * (0.14 + 0.16 * log1p(rt60)), 0.04, 0.52),
            dampingHz: clamp(8800.0 - effAlpha * 5400.0 - mAir * 320000.0, 1800.0, 9200.0),
            schroederHz: 2000.0 * sqrt(rt60 / vol),
            criticalDistM: 0.057 * sqrt(vol / rt60)
        )
    }

    public static func computeBarkEcho(poodle: CraftedPoodleEcho, solution sol: ReverbSolution) -> BarkEchoPlan {
        let d1 = poodle == .anninneAmelia ? 120.0 : 150.0
        let d2 = poodle == .anninneAmelia ? 250.0 : 300.0
        if sol.dryBypass || sol.rt60Sec < 0.20 {
            return BarkEchoPlan(echoActive: false, primaryDelayMs: d1, secondaryDelayMs: d2, primaryGain: 0, secondaryGain: 0, feedbackLimit: 0)
        }
        let scale = clamp((sol.rt60Sec - 0.15) / 2.20, 0.10, 1.00)
        return BarkEchoPlan(echoActive: true, primaryDelayMs: d1, secondaryDelayMs: d2, primaryGain: clamp(0.32 * scale, 0.04, 0.36), secondaryGain: clamp(0.16 * scale, 0.02, 0.20), feedbackLimit: clamp(0.28 * scale, 0.05, 0.34))
    }
}
