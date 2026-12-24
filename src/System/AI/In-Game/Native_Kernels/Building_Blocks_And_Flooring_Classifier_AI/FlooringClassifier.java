// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (Java)

package com.poodlerideadventure.ai.flooring;

import java.util.ArrayList;
import java.util.List;

public final class FlooringClassifier {
    public static final double TEAROOM_DOOR_MIN_FT = 30.0;
    public static final double TEAROOM_DOOR_MAX_FT = 40.0;
    public static final double TEAROOM_PATH_Y = 200.0;
    public static final double TEAROOM_PATH_HALF_W = 14.0;

    public enum FloorMaterial {
        UNKNOWN, HARDWOOD_OAK, MARBLE_POLISHED, CERAMIC_TILE,
        PLUSH_CARPET, WOVEN_RUG, ELEVATOR_STEEL, GLASS_SKY_RAMP,
        LINOLEUM, SHORT_GRASS, PACKED_DIRT, GRAVEL,
        SAND, COBBLESTONE, WOOD_PORCH, BRIDGE_PLANK, SNOW, ICE
    }

    public enum BiomeKind {
        MANOR_INDOOR, BOTANICAL, COASTAL, HIGHLAND_STONE, ALPINE_WINTER, FOREST_TRAIL
    }

    public record FloorZone(
        int zoneId, double minX, double minY, double maxX, double maxY,
        int layerPriority, FloorMaterial material, boolean outdoor
    ) {}

    public record FloorClassification(FloorMaterial material, boolean outdoor) {}
    public record TeaRoomTable(double centerX, double centerY, double halfWidth, double halfDepth) {}
    public record DishwasherRoomSpec(int unitCount, int insulatedPipesConnected, boolean redValvePresent, boolean valveIsOn) {}

    private final List<FloorZone> zones = new ArrayList<>();

    public boolean addZone(FloorZone zone) {
        if (zone.maxX() < zone.minX() || zone.maxY() < zone.minY()) return false;
        zones.add(zone);
        return true;
    }

    public FloorClassification classify(double x, double y) {
        FloorZone best = null;
        for (FloorZone z : zones) {
            if (x >= z.minX() && x <= z.maxX() && y >= z.minY() && y <= z.maxY()) {
                if (best == null || z.layerPriority() >= best.layerPriority()) {
                    best = z;
                }
            }
        }
        return best == null
            ? new FloorClassification(FloorMaterial.UNKNOWN, false)
            : new FloorClassification(best.material(), best.outdoor());
    }

    public static boolean auditTeaRoomDoor(double doorWidthFt) {
        return doorWidthFt >= TEAROOM_DOOR_MIN_FT && doorWidthFt <= TEAROOM_DOOR_MAX_FT;
    }

    public static boolean auditTeaRoomTables(List<TeaRoomTable> tables) {
        double pMin = TEAROOM_PATH_Y - TEAROOM_PATH_HALF_W;
        double pMax = TEAROOM_PATH_Y + TEAROOM_PATH_HALF_W;
        for (TeaRoomTable t : tables) {
            double tMin = t.centerY() - Math.abs(t.halfDepth());
            double tMax = t.centerY() + Math.abs(t.halfDepth());
            if (tMax > pMin && tMin < pMax) return false;
        }
        return true;
    }

    public static boolean auditDishwasherRoom(DishwasherRoomSpec spec) {
        return spec.unitCount() > 0 && spec.insulatedPipesConnected() >= spec.unitCount()
            && spec.redValvePresent() && spec.valveIsOn();
    }

    public static FloorMaterial inferBiomeMaterial(BiomeKind biome, double elevationFt, double moisture01, boolean onBridge) {
        if (onBridge) return FloorMaterial.BRIDGE_PLANK;
        return switch (biome) {
            case MANOR_INDOOR -> elevationFt >= 12.0 ? FloorMaterial.MARBLE_POLISHED : FloorMaterial.HARDWOOD_OAK;
            case BOTANICAL -> moisture01 > 0.65 ? FloorMaterial.PACKED_DIRT : FloorMaterial.SHORT_GRASS;
            case COASTAL -> elevationFt < 6.0 ? FloorMaterial.SAND : FloorMaterial.COBBLESTONE;
            case HIGHLAND_STONE -> elevationFt > 30.0 ? FloorMaterial.COBBLESTONE : FloorMaterial.GRAVEL;
            case ALPINE_WINTER -> moisture01 > 0.72 ? FloorMaterial.ICE : FloorMaterial.SNOW;
            case FOREST_TRAIL -> moisture01 > 0.55 ? FloorMaterial.PACKED_DIRT : FloorMaterial.GRAVEL;
        };
    }
}
