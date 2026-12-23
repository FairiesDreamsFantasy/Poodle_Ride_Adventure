// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.Flooring
{
    public enum FloorMaterial : byte
    {
        Unknown = 0, HardwoodOak = 1, MarblePolished = 2, CeramicTile = 3,
        PlushCarpet = 4, WovenRug = 5, ElevatorSteel = 6, GlassSkyRamp = 7,
        Linoleum = 8, ShortGrass = 9, PackedDirt = 10, Gravel = 11,
        Sand = 12, Cobblestone = 13, WoodPorch = 14, BridgePlank = 15,
        Snow = 16, Ice = 17
    }

    public enum BiomeKind : byte
    {
        ManorIndoor = 0, Botanical = 1, Coastal = 2,
        HighlandStone = 3, AlpineWinter = 4, ForestTrail = 5
    }

    public readonly record struct FloorZone(
        uint ZoneId, double MinX, double MinY, double MaxX, double MaxY,
        int LayerPriority, FloorMaterial Material, bool IsOutdoor);

    public readonly record struct FloorClassification(FloorMaterial Material, bool IsOutdoor);
    public readonly record struct TeaRoomTable(double CenterX, double CenterY, double HalfWidth, double HalfDepth);
    public readonly record struct DishwasherRoomSpec(uint UnitCount, uint InsulatedPipesConnected, bool RedValvePresent, bool ValveIsOn);

    public sealed class FlooringClassifier
    {
        public const double TeaRoomDoorMinFt = 30.0;
        public const double TeaRoomDoorMaxFt = 40.0;
        public const double TeaRoomPathY = 200.0;
        public const double TeaRoomPathHalfW = 14.0;

        private readonly List<FloorZone> _zones = new();

        public bool AddZone(FloorZone zone)
        {
            if (zone.MaxX < zone.MinX || zone.MaxY < zone.MinY) return false;
            _zones.Add(zone);
            return true;
        }

        public FloorClassification Classify(double x, double y)
        {
            bool found = false;
            int bestPrio = int.MinValue;
            FloorMaterial bestMat = FloorMaterial.Unknown;
            bool bestOutdoor = false;

            foreach (var z in _zones)
            {
                if (x >= z.MinX && x <= z.MaxX && y >= z.MinY && y <= z.MaxY)
                {
                    if (!found || z.LayerPriority >= bestPrio)
                    {
                        found = true;
                        bestPrio = z.LayerPriority;
                        bestMat = z.Material;
                        bestOutdoor = z.IsOutdoor;
                    }
                }
            }
            return new FloorClassification(bestMat, bestOutdoor);
        }

        public static bool AuditTeaRoomDoor(double doorWidthFt) =>
            doorWidthFt >= TeaRoomDoorMinFt && doorWidthFt <= TeaRoomDoorMaxFt;

        public static bool AuditTeaRoomTables(IReadOnlyList<TeaRoomTable> tables)
        {
            double pathMinY = TeaRoomPathY - TeaRoomPathHalfW;
            double pathMaxY = TeaRoomPathY + TeaRoomPathHalfW;
            foreach (var t in tables)
            {
                double tMin = t.CenterY - Math.Abs(t.HalfDepth);
                double tMax = t.CenterY + Math.Abs(t.HalfDepth);
                if (tMax > pathMinY && tMin < pathMaxY) return false;
            }
            return true;
        }

        public static bool AuditDishwasherRoom(DishwasherRoomSpec spec) =>
            spec.UnitCount > 0U && spec.InsulatedPipesConnected >= spec.UnitCount && spec.RedValvePresent && spec.ValveIsOn;

        public static FloorMaterial InferBiomeMaterial(BiomeKind biome, double elevationFt, double moisture01, bool onBridge)
        {
            if (onBridge) return FloorMaterial.BridgePlank;
            return biome switch
            {
                BiomeKind.ManorIndoor => elevationFt >= 12.0 ? FloorMaterial.MarblePolished : FloorMaterial.HardwoodOak,
                BiomeKind.Botanical => moisture01 > 0.65 ? FloorMaterial.PackedDirt : FloorMaterial.ShortGrass,
                BiomeKind.Coastal => elevationFt < 6.0 ? FloorMaterial.Sand : FloorMaterial.Cobblestone,
                BiomeKind.HighlandStone => elevationFt > 30.0 ? FloorMaterial.Cobblestone : FloorMaterial.Gravel,
                BiomeKind.AlpineWinter => moisture01 > 0.72 ? FloorMaterial.Ice : FloorMaterial.Snow,
                BiomeKind.ForestTrail => moisture01 > 0.55 ? FloorMaterial.PackedDirt : FloorMaterial.Gravel,
                _ => FloorMaterial.Unknown
            };
        }
    }
}
