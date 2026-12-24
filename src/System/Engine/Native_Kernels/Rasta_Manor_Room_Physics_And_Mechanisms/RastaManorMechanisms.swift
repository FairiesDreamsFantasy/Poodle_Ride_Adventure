// SPDX-License-Identifier: GPL-3.0-or-later
// RastaManorMechanisms.swift — Swift Level 0 Dishwasher hydraulics & Tea Room auditor

import Foundation

public enum RastaManorMechanisms {
    public static let teaRoomDoorMinFt: Double = 30.0
    public static let teaRoomDoorMaxFt: Double = 40.0
    public static let teaRoomCorridorYFt: Double = 200.0

    public static func valveLabel(hotWaterOn: Bool) -> String {
        hotWaterOn ? "ON" : "OFF"
    }

    public static func auditTeaRoomDoors(eastDoorFt: Double, southDoorFt: Double) -> Bool {
        (teaRoomDoorMinFt...teaRoomDoorMaxFt).contains(eastDoorFt)
            && (teaRoomDoorMinFt...teaRoomDoorMaxFt).contains(southDoorFt)
    }

    public static func tableClearsY200(tableCenterYFt: Double, radiusFt: Double) -> Bool {
        abs(tableCenterYFt - teaRoomCorridorYFt) >= radiusFt + 12.0
    }
}
