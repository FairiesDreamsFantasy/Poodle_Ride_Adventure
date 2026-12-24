// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum EchoPoodleId: Int {
    case abigay = 0, anninneAmelia, dymond, abigail, classic, babylonian
}

public enum EchoAreaId: Int, CaseIterable {
    case foyer = 0, garden, porch, teaRoom, dishwasherRoom, lobbyElevator, ruggedField, storybookHall
}

public struct RoomAcousticSpec {
    public let area: EchoAreaId
    public let volumeM3: Double
    public let surfaceAreaM2: Double
    public let opennessFactor: Double
    public let echoEnabled: Bool
    public let bandAlpha: [Double]
}

public struct EchoTapProfile {
    public let poodle: EchoPoodleId
    public let area: EchoAreaId
    public let active: Bool
    public let tap1Ms: Double
    public let tap2Ms: Double
    public let tap1Gain: Double
    public let tap2Gain: Double
    public let feedbackGain: Double
    public let lowpassCutoffHz: Double
    public let rt60OneKhzS: Double
    public let directWetMix: Double
}

public enum PoodleEchoRoomAcoustics {
    public static let anninneTap1Ms = 120.0
    public static let anninneTap2Ms = 250.0
    public static let coreTap1Ms = 150.0
    public static let coreTap2Ms = 300.0
    public static let speedOfSoundMps = 343.2
    private static let octaveFreqs = [125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0]

    public static let roomSpecs: [RoomAcousticSpec] = [
        .init(area: .foyer, volumeM3: 1480, surfaceAreaM2: 790, opennessFactor: 0.08, echoEnabled: true, bandAlpha: [0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15]),
        .init(area: .garden, volumeM3: 18000, surfaceAreaM2: 4200, opennessFactor: 0.96, echoEnabled: false, bandAlpha: [0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95]),
        .init(area: .porch, volumeM3: 920, surfaceAreaM2: 510, opennessFactor: 0.54, echoEnabled: true, bandAlpha: [0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56]),
        .init(area: .teaRoom, volumeM3: 410, surfaceAreaM2: 340, opennessFactor: 0.05, echoEnabled: true, bandAlpha: [0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37]),
        .init(area: .dishwasherRoom, volumeM3: 240, surfaceAreaM2: 232, opennessFactor: 0.03, echoEnabled: true, bandAlpha: [0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16]),
        .init(area: .lobbyElevator, volumeM3: 38, surfaceAreaM2: 68, opennessFactor: 0.02, echoEnabled: true, bandAlpha: [0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11]),
        .init(area: .ruggedField, volumeM3: 24000, surfaceAreaM2: 5600, opennessFactor: 0.98, echoEnabled: false, bandAlpha: [0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98]),
        .init(area: .storybookHall, volumeM3: 840, surfaceAreaM2: 560, opennessFactor: 0.06, echoEnabled: true, bandAlpha: [0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40])
    ]

    public static func airAttenuationDbPerM(freqHz: Double, tempC: Double = 21.0, relHumidity: Double = 48.0) -> Double {
        let f = max(60.0, freqHz)
        let tk = max(220.0, tempC + 273.15)
        let rh = min(100.0, max(5.0, relHumidity))
        let tRel = tk / 293.15
        let psat = pow(10.0, -6.8346 * pow(273.16 / tk, 1.261) + 4.6151)
        let h = rh * psat
        let frO = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h))
        let frN = pow(tRel, -0.5) * (9.0 + 280.0 * h * exp(-4.17 * (pow(tRel, -1.0 / 3.0) - 1.0)))
        let f2 = f * f
        let termO = 0.01275 * exp(-2239.1 / tk) / (frO + f2 / frO)
        let termN = 0.1068 * exp(-3352.0 / tk) / (frN + f2 / frN)
        return 8.685889638 * f2 * (1.84e-11 * sqrt(tRel) + pow(tRel, -2.5) * (termO + termN))
    }

    public static func computeEyringRt60(room: RoomAcousticSpec, bandIndex: Int = 3) -> Double {
        guard room.echoEnabled, bandIndex >= 0, bandIndex < octaveFreqs.count else { return 0.0 }
        let alpha = min(0.995, max(0.005, room.bandAlpha[bandIndex]))
        let airNpM = airAttenuationDbPerM(freqHz: octaveFreqs[bandIndex]) / 4.342944819
        let denom = room.surfaceAreaM2 * (-log(1.0 - alpha)) + 4.0 * airNpM * room.volumeM3
        guard denom > 1e-9 else { return 0.0 }
        return (0.161 * room.volumeM3 / denom) * (1.0 - 0.65 * min(1.0, max(0.0, room.opennessFactor)))
    }

    public static func buildProfile(poodle: EchoPoodleId, area: EchoAreaId, distanceM: Double = 4.0, tempC: Double = 21.0) -> EchoTapProfile {
        if poodle == .babylonian {
            return EchoTapProfile(poodle: poodle, area: area, active: false, tap1Ms: 0, tap2Ms: 0, tap1Gain: 0, tap2Gain: 0, feedbackGain: 0, lowpassCutoffHz: 1600, rt60OneKhzS: 0, directWetMix: 0)
        }
        let room = roomSpecs[area.rawValue]
        let soundMps = speedOfSoundMps * sqrt(max(220.0, tempC + 273.15) / 293.15)
        let tScale = speedOfSoundMps / soundMps
        let t1 = (poodle == .anninneAmelia ? anninneTap1Ms : coreTap1Ms) * tScale
        let t2 = (poodle == .anninneAmelia ? anninneTap2Ms : coreTap2Ms) * tScale
        let rt60 = computeEyringRt60(room: room, bandIndex: 3)
        if !room.echoEnabled {
            return EchoTapProfile(poodle: poodle, area: area, active: false, tap1Ms: t1, tap2Ms: t2, tap1Gain: 0, tap2Gain: 0, feedbackGain: 0, lowpassCutoffHz: 8000, rt60OneKhzS: 0, directWetMix: 0)
        }
        let dist = min(60.0, max(0.5, distanceM))
        let scale = 1.0 - 0.55 * room.opennessFactor
        let g1 = min(0.48, 0.34 * (1.0 - room.bandAlpha[3]) * scale / (1.0 + 0.04 * dist))
        let g2 = min(0.32, 0.62 * g1)
        let rtNorm = min(2.6, max(0.15, rt60))
        return EchoTapProfile(
            poodle: poodle, area: area, active: true, tap1Ms: t1, tap2Ms: t2, tap1Gain: g1, tap2Gain: g2,
            feedbackGain: min(0.68, 0.14 + 0.20 * rtNorm * scale),
            lowpassCutoffHz: 2800.0 + 3600.0 * (1.0 - room.bandAlpha[6]),
            rt60OneKhzS: rt60,
            directWetMix: min(0.42, 0.12 + 0.16 * rtNorm * scale)
        )
    }
}
