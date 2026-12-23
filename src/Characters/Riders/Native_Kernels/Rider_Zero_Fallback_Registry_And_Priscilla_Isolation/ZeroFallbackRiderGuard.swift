// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum ResolvedRiderKey: Int {
    case unknown = -1
    case fairyRider = 0
    case mary = 1
    case edward = 2
    case georgeBlake = 3
    case angelaBlake = 4
    case seanWhite = 5
    case shannonWhite = 6
    case femmy = 7
    case philipUncategorized = 8
    case priscillaQuarantined = 99
}

public struct RiderGuardVerdict {
    public let key: ResolvedRiderKey
    public let fnv1aHash: UInt64
    public let isSelectable: Bool
    public let isBabylonFree: Bool
    public let isUncategorizedPreserved: Bool
    public let isBabylonianQuarantined: Bool
    public let allowPrimaryPov: Bool
    public let allowPrimaryMount: Bool
}

public enum ZeroFallbackRiderGuard {
    public static func fnv1aLower(_ input: String) -> UInt64 {
        var h: UInt64 = 14695981039346656037
        for byte in input.lowercased().utf8 {
            h ^= UInt64(byte)
            h = h &* 1099511628211
        }
        return h
    }

    public static func disambiguate(_ nameOrId: String?) -> RiderGuardVerdict {
        guard let raw = nameOrId else {
            return RiderGuardVerdict(
                key: .unknown,
                fnv1aHash: fnv1aLower(""),
                isSelectable: false,
                isBabylonFree: false,
                isUncategorizedPreserved: false,
                isBabylonianQuarantined: false,
                allowPrimaryPov: false,
                allowPrimaryMount: false
            )
        }
        let norm = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let hash = fnv1aLower(norm)
        let key: ResolvedRiderKey
        switch norm {
        case "fairy-rider", "fairy_rider", "fairy rider": key = .fairyRider
        case "mary": key = .mary
        case "edward": key = .edward
        case "george", "george_blake", "george blake": key = .georgeBlake
        case "angela", "angela_blake", "angela blake": key = .angelaBlake
        case "sean", "sean_white", "sean white": key = .seanWhite
        case "shannon", "shannon_white", "shannon white": key = .shannonWhite
        case "femmy": key = .femmy
        case "philip": key = .philipUncategorized
        case "priscilla": key = .priscillaQuarantined
        default: key = .unknown
        }

        switch key {
        case .philipUncategorized:
            return RiderGuardVerdict(
                key: key,
                fnv1aHash: hash,
                isSelectable: true,
                isBabylonFree: false,
                isUncategorizedPreserved: true,
                isBabylonianQuarantined: false,
                allowPrimaryPov: true,
                allowPrimaryMount: true
            )
        case .priscillaQuarantined:
            return RiderGuardVerdict(
                key: key,
                fnv1aHash: hash,
                isSelectable: false,
                isBabylonFree: false,
                isUncategorizedPreserved: false,
                isBabylonianQuarantined: true,
                allowPrimaryPov: false,
                allowPrimaryMount: false
            )
        case .unknown:
            return RiderGuardVerdict(
                key: .unknown,
                fnv1aHash: hash,
                isSelectable: false,
                isBabylonFree: false,
                isUncategorizedPreserved: false,
                isBabylonianQuarantined: false,
                allowPrimaryPov: false,
                allowPrimaryMount: false
            )
        default:
            return RiderGuardVerdict(
                key: key,
                fnv1aHash: hash,
                isSelectable: true,
                isBabylonFree: true,
                isUncategorizedPreserved: false,
                isBabylonianQuarantined: false,
                allowPrimaryPov: true,
                allowPrimaryMount: true
            )
        }
    }

    public static func verifyIsolation(_ v: RiderGuardVerdict) -> Bool {
        switch v.key {
        case .priscillaQuarantined:
            return v.isBabylonianQuarantined && !v.isBabylonFree && !v.allowPrimaryPov && !v.allowPrimaryMount
        case .philipUncategorized:
            return v.isUncategorizedPreserved && !v.isBabylonFree && !v.isBabylonianQuarantined
        case .unknown:
            return !v.isSelectable
        default:
            return v.isBabylonFree && !v.isBabylonianQuarantined
        }
    }
}
