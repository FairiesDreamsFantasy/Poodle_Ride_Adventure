// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_stt_scrConstPrimary: Double = 100.0
public let pra_stt_scrConstDenominator: Double = 1.25
public let pra_stt_scrConstMarginBias: Double = 10.0

public struct PraSttScrMetrics {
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

public func pra_stt_scrEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraSttScrMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_stt_scrConstDenominator > 1e-9 ? pra_stt_scrConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_stt_scrConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_stt_scrConstMarginBias) / (abs(pra_stt_scrConstPrimary) + abs(pra_stt_scrConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraSttScrMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_stt_scrVerifyInvariants() -> Bool {
    let m = pra_stt_scrEvaluate(pra_stt_scrConstPrimary, pra_stt_scrConstDenominator, pra_stt_scrConstMarginBias)
    return m.compliant && m.signatureHash != 0
}
