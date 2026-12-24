// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleVoiceProfileId: Int {
    case abigay = 0, anninneAmelia, dymond, abigail, classicA, classicAA, babylonian
}

public struct PoodleFormantBand {
    public let centerHz: Double
    public let bandwidthHz: Double
    public let amplitude: Double
}

public struct PoodleVoicePreset {
    public let id: PoodleVoiceProfileId
    public let f0Hz: Double
    public let outputGain: Double
    public let openQuotient: Double
    public let bands: [PoodleFormantBand]
    public let craftedAllowed: Bool
}

public enum PoodleFormantSynthBank {
    public static let abigayMainYipGain = 0.5125

    public static func getPreset(_ id: PoodleVoiceProfileId) -> PoodleVoicePreset {
        switch id {
        case .babylonian: return .init(id: id, f0Hz: 0, outputGain: 0, openQuotient: 0, bands: [], craftedAllowed: false)
        case .abigay: return .init(id: id, f0Hz: 360, outputGain: abigayMainYipGain, openQuotient: 0.56, bands: [
            .init(centerHz: 680, bandwidthHz: 95, amplitude: 0.88), .init(centerHz: 1420, bandwidthHz: 130, amplitude: 0.64),
            .init(centerHz: 2680, bandwidthHz: 185, amplitude: 0.36), .init(centerHz: 3750, bandwidthHz: 240, amplitude: 0.18)], craftedAllowed: true)
        case .anninneAmelia: return .init(id: id, f0Hz: 374, outputGain: 0.500, openQuotient: 0.54, bands: [
            .init(centerHz: 705, bandwidthHz: 92, amplitude: 0.86), .init(centerHz: 1480, bandwidthHz: 128, amplitude: 0.66),
            .init(centerHz: 2790, bandwidthHz: 180, amplitude: 0.38), .init(centerHz: 3890, bandwidthHz: 235, amplitude: 0.20)], craftedAllowed: true)
        case .dymond: return .init(id: id, f0Hz: 330, outputGain: 0.500, openQuotient: 0.62, bands: [
            .init(centerHz: 590, bandwidthHz: 105, amplitude: 0.92), .init(centerHz: 1310, bandwidthHz: 140, amplitude: 0.62),
            .init(centerHz: 2520, bandwidthHz: 195, amplitude: 0.34), .init(centerHz: 3520, bandwidthHz: 250, amplitude: 0.16)], craftedAllowed: true)
        case .abigail: return .init(id: id, f0Hz: 385, outputGain: 0.500, openQuotient: 0.52, bands: [
            .init(centerHz: 725, bandwidthHz: 88, amplitude: 0.84), .init(centerHz: 1560, bandwidthHz: 122, amplitude: 0.68),
            .init(centerHz: 2880, bandwidthHz: 175, amplitude: 0.40), .init(centerHz: 4020, bandwidthHz: 225, amplitude: 0.22)], craftedAllowed: true)
        case .classicAA: return .init(id: id, f0Hz: 320, outputGain: 0.480, openQuotient: 0.64, bands: [
            .init(centerHz: 560, bandwidthHz: 110, amplitude: 0.90), .init(centerHz: 1240, bandwidthHz: 150, amplitude: 0.58),
            .init(centerHz: 2400, bandwidthHz: 210, amplitude: 0.30), .init(centerHz: 3380, bandwidthHz: 260, amplitude: 0.14)], craftedAllowed: true)
        case .classicA: return .init(id: id, f0Hz: 345, outputGain: 0.485, openQuotient: 0.60, bands: [
            .init(centerHz: 620, bandwidthHz: 102, amplitude: 0.89), .init(centerHz: 1360, bandwidthHz: 142, amplitude: 0.60),
            .init(centerHz: 2580, bandwidthHz: 200, amplitude: 0.32), .init(centerHz: 3600, bandwidthHz: 250, amplitude: 0.15)], craftedAllowed: true)
        }
    }

    public static func glottalExcitation(phase01: Double, openQuotient: Double) -> Double {
        let t = phase01 - floor(phase01)
        let oq = min(0.88, max(0.25, openQuotient))
        guard t < oq else { return 0.0 }
        let u = t / oq
        return (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u)
    }
}
