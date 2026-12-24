// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_sfx_pofConstPrimary: Double = 3.2
public let pra_sfx_pofConstDenominator: Double = 0.9
public let pra_sfx_pofConstMarginBias: Double = 12.0

public struct PraSfxPofMetrics {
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

public func pra_sfx_pofEvaluate(_ alpha: Double, _ beta: Double, _ gamma: Double) -> PraSfxPofMetrics {
    let a = alpha.isFinite ? abs(alpha) : 0.0
    let b = beta.isFinite ? abs(beta) : 0.0
    let g = gamma.isFinite ? abs(gamma) : 0.0
    let denom = pra_sfx_pofConstDenominator > 1e-9 ? pra_sfx_pofConstDenominator : 1.0
    let primary = (a * 0.6180339887 + b * 0.3819660113 + pra_sfx_pofConstPrimary) / denom
    let damped = primary / (1.0 + exp(-0.15 * (g + 1.0)))
    let margin = (a + b + pra_sfx_pofConstMarginBias) / (abs(pra_sfx_pofConstPrimary) + abs(pra_sfx_pofConstMarginBias) + 1.0)
    var h = fnvStep(2166136261, UInt32(max(0.0, (primary * 100.0).rounded())))
    h = fnvStep(h, UInt32(max(0.0, (damped * 100.0).rounded())))
    return PraSfxPofMetrics(
        primaryScore: primary,
        dampedResponse: damped,
        normalizedMargin: margin,
        signatureHash: h,
        compliant: primary.isFinite && damped.isFinite && primary >= 0.0
    )
}

public func pra_sfx_pofVerifyInvariants() -> Bool {
    let m = pra_sfx_pofEvaluate(pra_sfx_pofConstPrimary, pra_sfx_pofConstDenominator, pra_sfx_pofConstMarginBias)
    return m.compliant && m.signatureHash != 0
}
