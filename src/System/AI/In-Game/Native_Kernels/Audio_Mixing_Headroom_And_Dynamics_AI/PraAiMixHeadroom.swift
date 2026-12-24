// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (Swift)

import Foundation

public enum PraMixBusId: Int, CaseIterable {
    case ttsSpeech = 0
    case craftedVocal = 1
    case foleyLanding = 2
    case ambientReverb = 3
    case babylonianRaw = 4
}

public struct PraMixFrameReport {
    public let busInputRms: [Double]
    public let busGainOut: [Double]
    public let craftedReverbSend: Double
    public let babylonianReverbSend: Double
    public let summedPeakLinear: Double
    public let limiterGainReductionDb: Double
    public let momentaryLufs: Double
    public let crestFactorDb: Double
    public let babylonianIsolated: Bool
}

public final class PraAiMixHeadroom {
    public static let busCount = 5
    public static let ceilingDbfs = -1.0
    public static let abigayYipGain = 0.5125
    public static let pettingGainPrimary = 1.040
    public static let pettingGainAbigail = 1.050

    private let thresholdDb: Double
    private let ceilingDb: Double
    private let ratio: Double
    private let kneeWidthDb: Double
    private let attackMs: Double
    private let releaseMs: Double
    private let sampleRateHz: Double
    private var envLinear: Double = 0.0

    public init(
        thresholdDb: Double = -3.0,
        ceilingDb: Double = -1.0,
        ratio: Double = 12.0,
        kneeWidthDb: Double = 4.0,
        attackMs: Double = 0.5,
        releaseMs: Double = 65.0,
        sampleRateHz: Double = 48000.0
    ) {
        self.thresholdDb = thresholdDb
        self.ceilingDb = ceilingDb
        self.ratio = max(1.0, ratio)
        self.kneeWidthDb = max(0.0, kneeWidthDb)
        self.attackMs = max(0.05, attackMs)
        self.releaseMs = max(1.0, releaseMs)
        self.sampleRateHz = sampleRateHz < 8000.0 ? 48000.0 : sampleRateHz
    }

    private static func clamp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
        max(lo, min(hi, v))
    }

    public static func linearToDb(_ linear: Double) -> Double {
        let mag = abs(linear)
        return mag < 1e-12 ? -240.0 : 20.0 * log10(mag)
    }

    public static func dbToLinear(_ db: Double) -> Double {
        db <= -240.0 ? 0.0 : pow(10.0, db / 20.0)
    }

    public static func softKneeGainDb(inputDb: Double, thresholdDb: Double, ratio: Double, kneeWidthDb: Double) -> Double {
        let safeRatio = max(1.0, ratio)
        let safeKnee = max(0.0, kneeWidthDb)
        let overshoot = inputDb - thresholdDb
        let halfKnee = 0.5 * safeKnee
        if 2.0 * overshoot <= -safeKnee { return 0.0 }
        if 2.0 * abs(overshoot) < safeKnee && safeKnee > 1e-9 {
            let term = overshoot + halfKnee
            return ((1.0 / safeRatio) - 1.0) * (term * term) / (2.0 * safeKnee)
        }
        return (thresholdDb + overshoot / safeRatio) - inputDb
    }

    public func processSample(_ sample: Double) -> Double {
        let absIn = abs(sample)
        let aCoeff = exp(-1000.0 / (attackMs * sampleRateHz))
        let rCoeff = exp(-1000.0 / (releaseMs * sampleRateHz))
        envLinear = absIn > envLinear
            ? aCoeff * envLinear + (1.0 - aCoeff) * absIn
            : rCoeff * envLinear + (1.0 - rCoeff) * absIn
        let grDb = Self.softKneeGainDb(inputDb: Self.linearToDb(envLinear), thresholdDb: thresholdDb, ratio: ratio, kneeWidthDb: kneeWidthDb)
        let ceilLin = Self.dbToLinear(ceilingDb)
        return Self.clamp(sample * Self.dbToLinear(grDb), -ceilLin, ceilLin)
    }

    public static func momentaryLufs(_ samples: [Double]) -> Double {
        guard !samples.isEmpty else { return -70.0 }
        let meanSq = samples.reduce(0.0) { $0 + $1 * $1 } / Double(samples.count)
        return meanSq <= 1e-12 ? -70.0 : clamp(-0.691 + 10.0 * log10(meanSq), -70.0, 0.0)
    }

    public static func crestFactorDb(_ samples: [Double]) -> Double {
        guard !samples.isEmpty else { return 0.0 }
        var peak = 0.0, sumSq = 0.0
        for s in samples {
            let a = abs(s)
            peak = max(peak, a)
            sumSq += a * a
        }
        let rms = sqrt(sumSq / Double(samples.count))
        return (rms <= 1e-12 || peak <= 1e-12) ? 0.0 : 20.0 * log10(peak / rms)
    }

    public static func busDuckGain(bus: PraMixBusId, ttsActivity: Double, vocalActivity: Double, foleyActivity: Double) -> Double {
        let tts = clamp(ttsActivity, 0.0, 1.0)
        let voc = clamp(vocalActivity, 0.0, 1.0)
        let fol = clamp(foleyActivity, 0.0, 1.0)
        switch bus {
        case .ttsSpeech: return 1.0
        case .craftedVocal: return dbToLinear(-3.0 * tts)
        case .foleyLanding: return dbToLinear(-7.0 * tts - 2.5 * voc)
        case .ambientReverb: return dbToLinear(-10.0 * tts - 4.0 * voc - 1.5 * fol)
        case .babylonianRaw: return dbToLinear(-12.0 * tts - 3.0 * voc)
        }
    }

    public func evaluateMixFrame(busRms: [Double], activeCharIsBabylonian: Bool, requestedReverbSend: Double) -> PraMixFrameReport {
        var inputs = Array(repeating: 0.0, count: Self.busCount)
        var gains = Array(repeating: 0.0, count: Self.busCount)
        let ttsAct = Self.clamp((busRms.count > 0 ? busRms[0] : 0.0) * 2.5, 0.0, 1.0)
        let vocAct = Self.clamp((busRms.count > 1 ? busRms[1] : 0.0) * 2.0, 0.0, 1.0)
        let folAct = Self.clamp((busRms.count > 2 ? busRms[2] : 0.0) * 2.0, 0.0, 1.0)

        var energySum = 0.0, peakSum = 0.0
        for bus in PraMixBusId.allCases {
            let b = bus.rawValue
            let rms = b < busRms.count ? max(0.0, busRms[b]) : 0.0
            inputs[b] = rms
            var g = Self.busDuckGain(bus: bus, ttsActivity: ttsAct, vocalActivity: vocAct, foleyActivity: folAct)
            if bus == .babylonianRaw && !activeCharIsBabylonian { g = 0.0 }
            if bus == .craftedVocal && activeCharIsBabylonian { g = 0.0 }
            gains[b] = g
            let scaled = rms * g
            energySum += scaled * scaled
            peakSum += scaled * 1.4142135623730951
        }
        let craftedSend = activeCharIsBabylonian ? 0.0 : Self.clamp(requestedReverbSend, 0.0, 1.0)
        let rmsTotal = sqrt(energySum)
        let lufs = energySum > 1e-12 ? Self.clamp(-0.691 + 10.0 * log10(energySum), -70.0, 0.0) : -70.0
        let crest = (rmsTotal > 1e-12 && peakSum > 1e-12) ? 20.0 * log10(peakSum / rmsTotal) : 0.0
        let grDb = Self.softKneeGainDb(inputDb: Self.linearToDb(peakSum), thresholdDb: thresholdDb, ratio: ratio, kneeWidthDb: kneeWidthDb)
        let limited = processSample(peakSum)
        return PraMixFrameReport(
            busInputRms: inputs, busGainOut: gains, craftedReverbSend: craftedSend,
            babylonianReverbSend: 0.0, summedPeakLinear: limited, limiterGainReductionDb: grDb,
            momentaryLufs: lufs, crestFactorDb: crest, babylonianIsolated: true
        )
    }
}
