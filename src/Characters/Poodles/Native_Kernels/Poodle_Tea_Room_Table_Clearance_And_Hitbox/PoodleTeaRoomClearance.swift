// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleTeaDoor: Int { case none = 0, east = 1, south = 2 }

public struct PoodleTeaTable {
    public let centerXFt: Double, centerYFt: Double, halfWFt: Double, halfHFt: Double
}

public struct PoodleTeaDoorway {
    public let door: PoodleTeaDoor, minXFt: Double, maxXFt: Double, minYFt: Double, maxYFt: Double, thresholdSpanFt: Double
}

public enum PoodleTeaRoomClearance {
    public static let doorMinFt = 30.0
    public static let doorMaxFt = 40.0
    public static let corridorYFt = 200.0
    public static let corridorHalfFt = 18.0

    public static func circleAabbClearance(px: Double, py: Double, radius: Double, table t: PoodleTeaTable) -> Double {
        let cx = max(t.centerXFt - t.halfWFt, min(px, t.centerXFt + t.halfWFt))
        let cy = max(t.centerYFt - t.halfHFt, min(py, t.centerYFt + t.halfHFt))
        return hypot(px - cx, py - cy) - max(0.5, radius)
    }

    public static func tableRespectsCorridor(_ t: PoodleTeaTable, poodleRadiusFt: Double = 4.0) -> Bool {
        circleAabbClearance(px: t.centerXFt, py: corridorYFt, radius: max(1.0, poodleRadiusFt), table: t) >= 0.5 * corridorHalfFt
    }

    public static func doorwayValid(_ d: PoodleTeaDoorway) -> Bool {
        d.door != .none && d.thresholdSpanFt >= doorMinFt && d.thresholdSpanFt <= doorMaxFt && d.maxXFt > d.minXFt && d.maxYFt > d.minYFt
    }
}
