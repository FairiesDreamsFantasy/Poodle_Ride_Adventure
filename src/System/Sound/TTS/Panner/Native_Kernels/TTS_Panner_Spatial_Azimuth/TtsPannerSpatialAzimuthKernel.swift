// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_tts_panConstPrimary: Double = 0.785398
public let pra_tts_panConstDenominator: Double = 45.0
public let pra_tts_panConstMarginBias: Double = 180.0

public struct PraTtsPanMetrics {
    public let primaryScore: Double
    public let dampedResponse: Double
    public let normalizedMargin: Double
    public let signatureHash: UInt32
    public let compliant: Bool
}

private func fnvStep(_ hIn: UInt32, _ v: UInt32) -> UInt32 {
    var h = (hIn ^ (v & 0xFF)) &* 16777619
    h = (h ^ ((v >> 8) & 0xFF)) &* 16777619
    return h
}

public func pra_tts_panEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraTtsPanMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_tts_panConstDenominator > 1e-9 ? pra_tts_panConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_tts_panConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_tts_panConstMarginBias) / (abs(pra_tts_panConstPrimary) + abs(pra_tts_panConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraTtsPanMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_tts_panVerifyInvariants() -> Bool {
    let m = pra_tts_panEvaluate(pra_tts_panConstPrimary, pra_tts_panConstDenominator, pra_tts_panConstMarginBias)
    return m.compliant && m.signatureHash != 0
}
