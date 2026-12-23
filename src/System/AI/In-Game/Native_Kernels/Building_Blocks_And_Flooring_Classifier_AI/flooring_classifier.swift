// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (Swift)

import Foundation

public enum FloorMaterial: UInt8 {
    case unknown = 0, hardwoodOak, marblePolished, ceramicTile
    case plushCarpet, wovenRug, elevatorSteel, glassSkyRamp
    case linoleum, shortGrass, packedDirt, gravel
    case sand, cobblestone, woodPorch, bridgePlank, snow, ice
}

public enum BiomeKind: UInt8 {
    case manorIndoor = 0, botanical, coastal, highlandStone, alpineWinter, forestTrail
}

public struct FloorZone {
    public let zoneId: UInt32
    public let minX: Double
    public let minY: Double
    public let maxX: Double
    public let maxY: Double
    public let layerPriority: Int32
    public let material: FloorMaterial
    public let isOutdoor: Bool
}

public struct TeaRoomTable {
    public let centerX: Double
    public let centerY: Double
    public let halfWidth: Double
    public let halfDepth: Double
}

public struct DishwasherRoomSpec {
    public let unitCount: UInt32
    public let insulatedPipesConnected: UInt32
    public let redValvePresent: Bool
    public let valveIsOn: Bool
}

public final class FlooringClassifier {
    public static let teaRoomDoorMinFt: Double = 30.0
    public static let teaRoomDoorMaxFt: Double = 40.0
    public static let teaRoomPathY: Double = 200.0
    public static let teaRoomPathHalfW: Double = 14.0

    private var zones: [FloorZone] = []

    @discardableResult
    public func addZone(_ zone: FloorZone) -> Bool {
        guard zone.maxX >= zone.minX, zone.maxY >= zone.minY else { return false }
        zones.append(zone)
        return true
    }

    public func classify(x: Double, y: Double) -> (FloorMaterial, Bool) {
        var best: FloorZone?
        for z in zones where x >= z.minX && x <= z.maxX && y >= z.minY && y <= z.maxY {
            if best == nil || z.layerPriority >= best!.layerPriority {
                best = z
            }
        }
        return best.map { ($0.material, $0.isOutdoor) } ?? (.unknown, false)
    }

    public static func auditTeaRoomDoor(widthFt: Double) -> Bool {
        widthFt >= teaRoomDoorMinFt && widthFt <= teaRoomDoorMaxFt
    }

    public static func auditTeaRoomTables(_ tables: [TeaRoomTable]) -> Bool {
        let pMin = teaRoomPathY - teaRoomPathHalfW
        let pMax = teaRoomPathY + teaRoomPathHalfW
        for t in tables {
            let tMin = t.centerY - abs(t.halfDepth)
            let tMax = t.centerY + abs(t.halfDepth)
            if tMax > pMin && tMin < pMax { return false }
        }
        return true
    }

    public static func auditDishwasherRoom(_ spec: DishwasherRoomSpec) -> Bool {
        spec.unitCount > 0 && spec.insulatedPipesConnected >= spec.unitCount && spec.redValvePresent && spec.valveIsOn
    }

    public static func inferBiomeMaterial(biome: BiomeKind, elevationFt: Double, moisture01: Double, onBridge: Bool = false) -> FloorMaterial {
        if onBridge { return .bridgePlank }
        switch biome {
        case .manorIndoor:   return elevationFt >= 12.0 ? .marblePolished : .hardwoodOak
        case .botanical:     return moisture01 > 0.65 ? .packedDirt : .shortGrass
        case .coastal:       return elevationFt < 6.0 ? .sand : .cobblestone
        case .highlandStone: return elevationFt > 30.0 ? .cobblestone : .gravel
        case .alpineWinter:  return moisture01 > 0.72 ? .ice : .snow
        case .forestTrail:   return moisture01 > 0.55 ? .packedDirt : .gravel
        }
    }
}
