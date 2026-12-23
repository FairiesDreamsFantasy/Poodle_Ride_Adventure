// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (Swift)

import Foundation

public enum PraRegCharacterId: UInt8, CaseIterable {
    case none = 0
    case abigay = 1
    case anninneAmelia = 2
    case dymond = 3
    case abigail = 4
    case classicWhiteA = 5
    case classicWhiteAA = 6
    case olgaOlivia = 7
    case priscilla = 8
}

public enum PraRegLineage: UInt8 {
    case craftedPrimary = 1
    case craftedAlly = 2
    case classicWhite = 3
    case babylonian = 4
}

public enum PraRegBarkPreference: UInt8 {
    case defaultBow = 0
    case classic = 1
}

public enum PraRegBarkRoute: UInt8 {
    case invalid = 0
    case bow = 1
    case classicA = 2
    case classicAA = 3
    case babylonian = 4
}

public enum PraRegNoseStandard: UInt8 {
    case warmDry = 1
    case coldWet = 2
    case none = 3
}

public struct PraRegCharacterProfile {
    public let charId: PraRegCharacterId
    public let lineage: PraRegLineage
    public let noseStandard: PraRegNoseStandard
    public let mainYipGain: Double
    public let pettingGain: Double
    public let gallopStepMs: Double
    public let echoDelay1Ms: Double
    public let echoDelay2Ms: Double
    public let bowPitchScale: Double
    public let tailAngleDeg: Double
    public let headLockedToPoodle: Bool
    public let usesCraftedJump: Bool
    public let usesElegantGallop: Bool
    public let uses16UnitStep: Bool
    public let isBabylonian: Bool
    public let allowsBowBark: Bool
    public let classicBarkRoute: PraRegBarkRoute
}

public struct PraRegBarkResolution {
    public let ok: Bool
    public let route: PraRegBarkRoute
    public let pitchScale: Double
    public let echoDelay1Ms: Double
    public let echoDelay2Ms: Double
    public let babylonianIsolated: Bool
}

public struct PraRegAuditReport {
    public let allInvariantsValid: Bool
    public let craftedCount: Int
    public let classicCount: Int
    public let babylonianCount: Int
    public let scientificChecksum: UInt64
}

public enum PraAiRegZeroFallback {
    private static func fnvMix(_ h: UInt64, _ v: UInt64) -> UInt64 {
        (h ^ v) &* 1099511628211
    }

    public static func lookupProfile(_ id: PraRegCharacterId) -> PraRegCharacterProfile? {
        switch id {
        case .abigay:
            return PraRegCharacterProfile(
                charId: id, lineage: .craftedPrimary, noseStandard: .warmDry,
                mainYipGain: 0.5125, pettingGain: 1.040, gallopStepMs: 400.0,
                echoDelay1Ms: 150.0, echoDelay2Ms: 300.0, bowPitchScale: 1.000, tailAngleDeg: 38.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: true, classicBarkRoute: .classicA)
        case .anninneAmelia:
            return PraRegCharacterProfile(
                charId: id, lineage: .craftedPrimary, noseStandard: .warmDry,
                mainYipGain: 0.5000, pettingGain: 1.040, gallopStepMs: 400.0,
                echoDelay1Ms: 120.0, echoDelay2Ms: 250.0, bowPitchScale: 1.065, tailAngleDeg: 45.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: true, classicBarkRoute: .classicA)
        case .dymond:
            return PraRegCharacterProfile(
                charId: id, lineage: .craftedPrimary, noseStandard: .warmDry,
                mainYipGain: 0.5000, pettingGain: 1.040, gallopStepMs: 400.0,
                echoDelay1Ms: 150.0, echoDelay2Ms: 300.0, bowPitchScale: 0.940, tailAngleDeg: 40.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: true, classicBarkRoute: .classicAA)
        case .abigail:
            return PraRegCharacterProfile(
                charId: id, lineage: .craftedAlly, noseStandard: .warmDry,
                mainYipGain: 0.5000, pettingGain: 1.050, gallopStepMs: 300.0,
                echoDelay1Ms: 150.0, echoDelay2Ms: 300.0, bowPitchScale: 1.115, tailAngleDeg: 42.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: true, classicBarkRoute: .classicA)
        case .classicWhiteA:
            return PraRegCharacterProfile(
                charId: id, lineage: .classicWhite, noseStandard: .warmDry,
                mainYipGain: 0.5000, pettingGain: 1.000, gallopStepMs: 400.0,
                echoDelay1Ms: 150.0, echoDelay2Ms: 300.0, bowPitchScale: 1.000, tailAngleDeg: 35.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: false, classicBarkRoute: .classicA)
        case .classicWhiteAA:
            return PraRegCharacterProfile(
                charId: id, lineage: .classicWhite, noseStandard: .warmDry,
                mainYipGain: 0.5000, pettingGain: 1.000, gallopStepMs: 300.0,
                echoDelay1Ms: 150.0, echoDelay2Ms: 300.0, bowPitchScale: 1.000, tailAngleDeg: 35.0,
                headLockedToPoodle: true, usesCraftedJump: true, usesElegantGallop: true,
                uses16UnitStep: true, isBabylonian: false, allowsBowBark: false, classicBarkRoute: .classicAA)
        case .olgaOlivia:
            return PraRegCharacterProfile(
                charId: id, lineage: .babylonian, noseStandard: .coldWet,
                mainYipGain: 0.0, pettingGain: 0.720, gallopStepMs: 0.0,
                echoDelay1Ms: 0.0, echoDelay2Ms: 0.0, bowPitchScale: 0.0, tailAngleDeg: 0.0,
                headLockedToPoodle: false, usesCraftedJump: false, usesElegantGallop: false,
                uses16UnitStep: false, isBabylonian: true, allowsBowBark: false, classicBarkRoute: .babylonian)
        case .priscilla:
            return PraRegCharacterProfile(
                charId: id, lineage: .babylonian, noseStandard: .none,
                mainYipGain: 0.0, pettingGain: 0.650, gallopStepMs: 0.0,
                echoDelay1Ms: 0.0, echoDelay2Ms: 0.0, bowPitchScale: 0.0, tailAngleDeg: 0.0,
                headLockedToPoodle: false, usesCraftedJump: false, usesElegantGallop: false,
                uses16UnitStep: false, isBabylonian: true, allowsBowBark: false, classicBarkRoute: .babylonian)
        case .none:
            return nil
        }
    }

    public static func resolveBarkRoute(_ id: PraRegCharacterId, pref: PraRegBarkPreference) -> PraRegBarkResolution {
        guard let p = lookupProfile(id) else {
            return PraRegBarkResolution(ok: false, route: .invalid, pitchScale: 0, echoDelay1Ms: 0, echoDelay2Ms: 0, babylonianIsolated: false)
        }
        if p.isBabylonian {
            return PraRegBarkResolution(ok: true, route: .babylonian, pitchScale: 0, echoDelay1Ms: 0, echoDelay2Ms: 0, babylonianIsolated: true)
        }
        if p.lineage == .classicWhite {
            return PraRegBarkResolution(ok: true, route: p.classicBarkRoute, pitchScale: p.bowPitchScale, echoDelay1Ms: p.echoDelay1Ms, echoDelay2Ms: p.echoDelay2Ms, babylonianIsolated: false)
        }
        let route: PraRegBarkRoute = (pref == .classic) ? p.classicBarkRoute : .bow
        return PraRegBarkResolution(ok: true, route: route, pitchScale: p.bowPitchScale, echoDelay1Ms: p.echoDelay1Ms, echoDelay2Ms: p.echoDelay2Ms, babylonianIsolated: false)
    }

    public static func profileChecksum(_ p: PraRegCharacterProfile) -> UInt64 {
        var h: UInt64 = 14695981039346656037
        h = fnvMix(h, UInt64(p.charId.rawValue))
        h = fnvMix(h, UInt64(p.lineage.rawValue))
        h = fnvMix(h, UInt64(p.noseStandard.rawValue))
        h = fnvMix(h, p.mainYipGain.bitPattern)
        h = fnvMix(h, p.pettingGain.bitPattern)
        h = fnvMix(h, p.gallopStepMs.bitPattern)
        h = fnvMix(h, p.echoDelay1Ms.bitPattern)
        h = fnvMix(h, p.echoDelay2Ms.bitPattern)
        h = fnvMix(h, p.bowPitchScale.bitPattern)
        h = fnvMix(h, p.tailAngleDeg.bitPattern)
        h = fnvMix(h, p.usesCraftedJump ? 1 : 0)
        h = fnvMix(h, p.isBabylonian ? 1 : 0)
        return h
    }

    public static func auditAllCharacters() -> PraRegAuditReport {
        let roster: [PraRegCharacterId] = [.abigay, .anninneAmelia, .dymond, .abigail, .classicWhiteA, .classicWhiteAA, .olgaOlivia, .priscilla]
        var valid = true
        var crafted = 0, classic = 0, babylonian = 0
        var h: UInt64 = 14695981039346656037
        for id in roster {
            guard let p = lookupProfile(id) else { valid = false; continue }
            h = fnvMix(h, profileChecksum(p))
            switch p.lineage {
            case .craftedPrimary, .craftedAlly:
                crafted += 1
                if p.noseStandard != .warmDry || !p.headLockedToPoodle || !p.allowsBowBark { valid = false }
            case .classicWhite:
                classic += 1
                let br = resolveBarkRoute(id, pref: .defaultBow)
                if p.allowsBowBark || br.route == .bow { valid = false }
            case .babylonian:
                babylonian += 1
                if p.usesCraftedJump || p.usesElegantGallop || p.uses16UnitStep || p.allowsBowBark { valid = false }
            }
        }
        if lookupProfile(.none) != nil { valid = false }
        return PraRegAuditReport(allInvariantsValid: valid, craftedCount: crafted, classicCount: classic, babylonianCount: babylonian, scientificChecksum: h)
    }
}
