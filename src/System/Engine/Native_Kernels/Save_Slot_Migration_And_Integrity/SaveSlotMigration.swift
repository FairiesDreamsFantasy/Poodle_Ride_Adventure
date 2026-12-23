// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum SaveBarkRoute: UInt8 {
    case bowCrafted = 0
    case classicA = 1
    case classicAA = 2
    case babylonianIsolated = 3
}

public enum SaveStorybookTheme: UInt8 {
    case white = 0
    case cream = 1
    case night = 2
}

public struct SaveEnvelopeV1 {
    public var magic: UInt32
    public var version: UInt32
    public var revision: UInt32
    public var riderId: UInt32
    public var poodleId: UInt32
    public var areaId: UInt32
    public var coins: Int32
    public var posX: Double
    public var posY: Double
    public var facingDeg: Double
    public var preferClassicBark: Bool
    public var crc32c: UInt32
}

public struct SaveEnvelopeV3 {
    public var magic: UInt32
    public var version: UInt32
    public var revision: UInt32
    public var riderId: UInt32
    public var poodleId: UInt32
    public var preStorybookPoodleId: UInt32
    public var areaId: UInt32
    public var coins: Int32
    public var posX: Double
    public var posY: Double
    public var facingDeg: Double
    public var barkRoute: SaveBarkRoute
    public var preferClassicBark: Bool
    public var storybookTheme: SaveStorybookTheme
    public var autoNightWellness: Bool
    public var touchDeckExpanded: Bool
    public var hasSavedReturnPoodle: Bool
    public var unlockedAreasMask: UInt64
    public var crc32c: UInt32
}

public struct PingPongChoice {
    public var activeSlot: Int32
    public var nextWriteSlot: Int32
    public var chosenRevision: UInt32
    public var slotAValid: Bool
    public var slotBValid: Bool
}

public enum SaveSlotMigrationKernel {
    public static let saveMagic: UInt32 = 0x53415250
    public static let schemaV1: UInt32 = 1
    public static let schemaV3: UInt32 = 3
    public static let level0UnlockBit: UInt64 = 1

    public static func crc32c(_ bytes: [UInt8]) -> UInt32 {
        var crc: UInt32 = 0xFFFFFFFF
        for byte in bytes {
            crc ^= UInt32(byte)
            for _ in 0..<8 {
                let mask: UInt32 = (crc & 1) != 0 ? 0xFFFFFFFF : 0
                crc = (crc >> 1) ^ (0x82F63B78 & mask)
            }
        }
        return ~crc
    }

    public static func isValidPoodleId(_ id: UInt32) -> Bool {
        return id <= 6
    }

    public static func resolveBarkRoute(poodleId: UInt32, preferClassic: Bool) -> SaveBarkRoute {
        switch poodleId {
        case 0...3:
            return preferClassic ? .classicA : .bowCrafted
        case 4:
            return .classicA
        case 5:
            return .classicAA
        case 6:
            return .babylonianIsolated
        default:
            return .classicA
        }
    }

    public static func normalizeDegrees(_ deg: Double) -> Double {
        guard deg.isFinite else { return 0.0 }
        let r = deg.truncatingRemainder(dividingBy: 360.0)
        return r < 0.0 ? r + 360.0 : r
    }

    private static func appendLE(_ bytes: inout [UInt8], _ value: UInt32) {
        var le = value.littleEndian
        withUnsafeBytes(of: &le) { bytes.append(contentsOf: $0) }
    }

    private static func appendLE64(_ bytes: inout [UInt8], _ value: UInt64) {
        var le = value.littleEndian
        withUnsafeBytes(of: &le) { bytes.append(contentsOf: $0) }
    }

    public static func computeV3Crc(_ e: SaveEnvelopeV3) -> UInt32 {
        var bytes: [UInt8] = []
        bytes.reserveCapacity(70)
        appendLE(&bytes, e.magic)
        appendLE(&bytes, e.version)
        appendLE(&bytes, e.revision)
        appendLE(&bytes, e.riderId)
        appendLE(&bytes, e.poodleId)
        appendLE(&bytes, e.preStorybookPoodleId)
        appendLE(&bytes, e.areaId)
        appendLE(&bytes, UInt32(bitPattern: e.coins))
        appendLE64(&bytes, e.posX.bitPattern)
        appendLE64(&bytes, e.posY.bitPattern)
        appendLE64(&bytes, e.facingDeg.bitPattern)
        bytes.append(e.barkRoute.rawValue)
        bytes.append(e.preferClassicBark ? 1 : 0)
        bytes.append(e.storybookTheme.rawValue)
        bytes.append(e.autoNightWellness ? 1 : 0)
        bytes.append(e.touchDeckExpanded ? 1 : 0)
        bytes.append(e.hasSavedReturnPoodle ? 1 : 0)
        appendLE64(&bytes, e.unlockedAreasMask)
        return crc32c(bytes)
    }

    public static func migrateV1ToV3(_ src: SaveEnvelopeV1) -> SaveEnvelopeV3? {
        guard src.magic == saveMagic, src.version == schemaV1, isValidPoodleId(src.poodleId) else {
            return nil
        }
        let areaBit: UInt64 = src.areaId < 64 ? (UInt64(1) << UInt64(src.areaId)) : 0
        var out = SaveEnvelopeV3(
            magic: saveMagic,
            version: schemaV3,
            revision: src.revision,
            riderId: src.riderId,
            poodleId: src.poodleId,
            preStorybookPoodleId: src.poodleId,
            areaId: src.areaId,
            coins: max(0, src.coins),
            posX: src.posX.isFinite ? src.posX : 0.0,
            posY: src.posY.isFinite ? src.posY : 0.0,
            facingDeg: normalizeDegrees(src.facingDeg),
            barkRoute: resolveBarkRoute(poodleId: src.poodleId, preferClassic: src.preferClassicBark),
            preferClassicBark: src.preferClassicBark,
            storybookTheme: .cream,
            autoNightWellness: true,
            touchDeckExpanded: false,
            hasSavedReturnPoodle: false,
            unlockedAreasMask: level0UnlockBit | areaBit,
            crc32c: 0
        )
        out.crc32c = computeV3Crc(out)
        return out
    }

    public static func selectPingPongSlot(slotA: SaveEnvelopeV3, slotB: SaveEnvelopeV3) -> PingPongChoice {
        let aOk = slotA.magic == saveMagic && slotA.version == schemaV3
            && isValidPoodleId(slotA.poodleId) && computeV3Crc(slotA) == slotA.crc32c
        let bOk = slotB.magic == saveMagic && slotB.version == schemaV3
            && isValidPoodleId(slotB.poodleId) && computeV3Crc(slotB) == slotB.crc32c

        if aOk && bOk {
            if slotB.revision > slotA.revision {
                return PingPongChoice(activeSlot: 1, nextWriteSlot: 0, chosenRevision: slotB.revision, slotAValid: true, slotBValid: true)
            }
            return PingPongChoice(activeSlot: 0, nextWriteSlot: 1, chosenRevision: slotA.revision, slotAValid: true, slotBValid: true)
        }
        if aOk {
            return PingPongChoice(activeSlot: 0, nextWriteSlot: 1, chosenRevision: slotA.revision, slotAValid: true, slotBValid: false)
        }
        if bOk {
            return PingPongChoice(activeSlot: 1, nextWriteSlot: 0, chosenRevision: slotB.revision, slotAValid: false, slotBValid: true)
        }
        return PingPongChoice(activeSlot: -1, nextWriteSlot: 0, chosenRevision: 0, slotAValid: false, slotBValid: false)
    }
}
