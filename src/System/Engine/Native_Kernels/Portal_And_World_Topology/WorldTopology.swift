// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (Swift 5.9)

import Foundation

public enum WorldArea: Int {
    case rastaManorFoyer = 0, porterManorFoyer, teaRoom, dishwasherRoom,
         ruggedPlayField, simulatedGarden, wandasWarpHouse,
         storybookDecisionZone, storybookCourse, pixelGardenGallop
}

public enum StorybookTheme: Int { case white, cream, night }

public struct TarcistZone {
    public static let skyRampWidthFt = 19.5
    public let centerXFt, centerYFt, widthFt, depthFt: Double
    public var isValid: Bool { abs(widthFt - Self.skyRampWidthFt) <= 1e-6 && depthFt > 0.0 }
    public func contains(xFt: Double, yFt: Double) -> Bool {
        guard isValid else { return false }
        let hw = widthFt * 0.5, hd = depthFt * 0.5
        return xFt >= centerXFt - hw && xFt <= centerXFt + hw && yFt >= centerYFt - hd && yFt <= centerYFt + hd
    }
}

public final class PortalSession {
    public static let startingLevel = 0
    public static let dymondDaisyId = 2
    public private(set) var currentArea: WorldArea = .rastaManorFoyer
    public private(set) var activePoodleId: Int
    private var savedPriorPoodleId: Int? = nil

    public init(initialPoodleId: Int) { self.activePoodleId = initialPoodleId }

    public func transitionArea(_ target: WorldArea) {
        let prev = currentArea
        switch target {
        case .storybookDecisionZone:
            currentArea = target
        case .storybookCourse:
            if savedPriorPoodleId == nil && activePoodleId != Self.dymondDaisyId {
                savedPriorPoodleId = activePoodleId
                activePoodleId = Self.dymondDaisyId
            }
            currentArea = target
        case .wandasWarpHouse where prev == .storybookCourse || prev == .storybookDecisionZone:
            if let prior = savedPriorPoodleId { activePoodleId = prior }
            savedPriorPoodleId = nil
            currentArea = target
        default:
            currentArea = target
        }
    }

    public static func isStorybookNightHour(_ hour24: Int) -> Bool {
        let h = ((hour24 % 24) + 24) % 24
        return h >= 16 || h < 3
    }

    public static func resolveTheme(hour24: Int, dayTheme: StorybookTheme) -> StorybookTheme {
        if isStorybookNightHour(hour24) { return .night }
        return dayTheme == .cream ? .cream : .white
    }
}
