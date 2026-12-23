// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.manor;

/**
 * Rasta-Manor Level 0 Dishwasher Room hydraulics & Tea Room 30-40ft doorway auditor.
 */
public final class RastaManorMechanisms {
    public static final double TEA_ROOM_DOOR_MIN_FT = 30.0;
    public static final double TEA_ROOM_DOOR_MAX_FT = 40.0;
    public static final double TEA_ROOM_CORRIDOR_Y_FT = 200.0;

    private RastaManorMechanisms() {}

    public static String valveLabel(boolean hotWaterValveOn) {
        return hotWaterValveOn ? "ON" : "OFF";
    }

    public static boolean auditTeaRoomDoors(double eastDoorFt, double southDoorFt) {
        return eastDoorFt >= TEA_ROOM_DOOR_MIN_FT && eastDoorFt <= TEA_ROOM_DOOR_MAX_FT
            && southDoorFt >= TEA_ROOM_DOOR_MIN_FT && southDoorFt <= TEA_ROOM_DOOR_MAX_FT;
    }

    public static boolean tableClearsY200(double tableCenterYFt, double radiusFt) {
        return Math.abs(tableCenterYFt - TEA_ROOM_CORRIDOR_Y_FT) >= radiusFt + 12.0;
    }
}
