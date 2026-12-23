// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleIdentityToken {
    case unresolved, abigayRoseKone, anninneAmelia, dymondDaisy, abigailMarigold
    case classicWhiteA, classicWhiteAA, genericSmall, genericYellow
}

public enum PoodleBarkRule {
    case none, bowToggleable, classicALocked, classicAALocked, genericSynth
}

public struct PoodleDisambiguatedProfile {
    public let token: PoodleIdentityToken
    public let rule: PoodleBarkRule
    public let gallopMs: Double
    public let pettingGain: Double
    public let allowBowSynthesis: Bool
}

public enum ClassicPoodleDisambiguatorSolver {
    public static func disambiguate(slug: String) -> PoodleIdentityToken {
        let norm = slug.trimmingCharacters(in: .whitespacesAndNewlines)
            .lowercased()
            .replacingOccurrences(of: "-", with: "_")
            .replacingOccurrences(of: " ", with: "_")
        switch norm {
        case "abigay_rose_kone", "abigay": return .abigayRoseKone
        case "anninne_amelia_rose_julisus", "anninne_amelia": return .anninneAmelia
        case "dymond_daisy_qin_reynolds", "dymond": return .dymondDaisy
        case "abigail_marigold_kenyatta", "abigail": return .abigailMarigold
        case "classic_white_a", "classic_white_poodle": return .classicWhiteA
        case "classic_white_aa": return .classicWhiteAA
        case "generic_small", "small_poodle": return .genericSmall
        case "generic_yellow", "yellow_poodle": return .genericYellow
        default: return .unresolved
        }
    }

    public static func resolve(_ token: PoodleIdentityToken) -> PoodleDisambiguatedProfile {
        switch token {
        case .abigayRoseKone: return PoodleDisambiguatedProfile(token: token, rule: .bowToggleable, gallopMs: 400.0, pettingGain: 1.040, allowBowSynthesis: true)
        case .anninneAmelia: return PoodleDisambiguatedProfile(token: token, rule: .bowToggleable, gallopMs: 400.0, pettingGain: 1.040, allowBowSynthesis: true)
        case .dymondDaisy: return PoodleDisambiguatedProfile(token: token, rule: .bowToggleable, gallopMs: 400.0, pettingGain: 1.040, allowBowSynthesis: true)
        case .abigailMarigold: return PoodleDisambiguatedProfile(token: token, rule: .bowToggleable, gallopMs: 300.0, pettingGain: 1.050, allowBowSynthesis: true)
        case .classicWhiteA: return PoodleDisambiguatedProfile(token: token, rule: .classicALocked, gallopMs: 400.0, pettingGain: 1.000, allowBowSynthesis: false)
        case .classicWhiteAA: return PoodleDisambiguatedProfile(token: token, rule: .classicAALocked, gallopMs: 300.0, pettingGain: 1.000, allowBowSynthesis: false)
        case .genericSmall: return PoodleDisambiguatedProfile(token: token, rule: .genericSynth, gallopMs: 380.0, pettingGain: 1.000, allowBowSynthesis: false)
        case .genericYellow: return PoodleDisambiguatedProfile(token: token, rule: .genericSynth, gallopMs: 410.0, pettingGain: 1.000, allowBowSynthesis: false)
        case .unresolved: return PoodleDisambiguatedProfile(token: .unresolved, rule: .none, gallopMs: 0.0, pettingGain: 0.0, allowBowSynthesis: false)
        }
    }
}
