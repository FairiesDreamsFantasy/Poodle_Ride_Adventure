// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum BarkCharacterId {
    case unknown
    case abigay
    case anninneAmelia
    case dymond
    case abigail
    case classicWhiteA
    case classicWhiteAA
    case olgaOlivia
    case chloe
}

public enum BarkSynthesisPath {
    case rejectedZeroFallback
    case bowStandard
    case classicA
    case classicAA
    case babylonianIsolated
}

public struct BarkRouteSpec {
    public let path: BarkSynthesisPath
    public let carrierHz: Double
    public let peakGain: Double
    public let echoTap1Ms: Double
    public let echoTap2Ms: Double
    public let allowBowToggle: Bool
}

public enum StandardizedBarkRouterSolver {
    public static func resolve(id: BarkCharacterId, preferClassic: Bool) -> BarkRouteSpec {
        switch id {
        case .abigay:
            return BarkRouteSpec(path: preferClassic ? .classicA : .bowStandard, carrierHz: 685.0, peakGain: 0.5125, echoTap1Ms: 150.0, echoTap2Ms: 300.0, allowBowToggle: true)
        case .anninneAmelia:
            return BarkRouteSpec(path: preferClassic ? .classicA : .bowStandard, carrierHz: 650.0, peakGain: 0.5000, echoTap1Ms: 120.0, echoTap2Ms: 250.0, allowBowToggle: true)
        case .dymond:
            return BarkRouteSpec(path: preferClassic ? .classicAA : .bowStandard, carrierHz: 590.0, peakGain: 0.5000, echoTap1Ms: 150.0, echoTap2Ms: 300.0, allowBowToggle: true)
        case .abigail:
            return BarkRouteSpec(path: preferClassic ? .classicAA : .bowStandard, carrierHz: 715.0, peakGain: 0.5000, echoTap1Ms: 150.0, echoTap2Ms: 300.0, allowBowToggle: true)
        case .classicWhiteA:
            return BarkRouteSpec(path: .classicA, carrierHz: 640.0, peakGain: 0.5000, echoTap1Ms: 150.0, echoTap2Ms: 300.0, allowBowToggle: false)
        case .classicWhiteAA:
            return BarkRouteSpec(path: .classicAA, carrierHz: 610.0, peakGain: 0.5000, echoTap1Ms: 150.0, echoTap2Ms: 300.0, allowBowToggle: false)
        case .olgaOlivia, .chloe:
            return BarkRouteSpec(path: .babylonianIsolated, carrierHz: 0.0, peakGain: 0.0, echoTap1Ms: 0.0, echoTap2Ms: 0.0, allowBowToggle: false)
        case .unknown:
            return BarkRouteSpec(path: .rejectedZeroFallback, carrierHz: 0.0, peakGain: 0.0, echoTap1Ms: 0.0, echoTap2Ms: 0.0, allowBowToggle: false)
        }
    }
}
