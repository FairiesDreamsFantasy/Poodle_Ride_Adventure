// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Engine.NativeKernels.SurfaceCoordinateResolver
{
    public enum SurfaceMaterial
    {
        Hardwood = 0, PolishedMarble = 1, PorcelainTile = 2, PlushCarpet = 3,
        AreaRug = 4, Limestone = 5, WetTile = 6, SteelGrate = 7,
        Concrete = 8, DampEarth = 9, ShortGrass = 10, TallMeadow = 11,
        Gravel = 12, WetMud = 13, PackedDirt = 14, FineSand = 15,
        Cobblestone = 16, Asphalt = 17, TimberDeck = 18, WoodenBridge = 19,
        BrickPaver = 20, Slate = 21, Snow = 22, Ice = 23,
        ShallowWater = 24, Puddle = 25, StoneSteps = 26, RubberMat = 27,
        Moss = 28, Straw = 29, Clay = 30, SyntheticTurf = 31
    }

    public readonly record struct SurfaceZone(int AreaId, int Priority, bool IsCircle, SurfaceMaterial Material, bool Indoor, double X0, double Y0, double X1, double Y1);
    public readonly record struct SurfaceQueryResult(SurfaceMaterial Material, bool Indoor, int MatchedZoneIndex, double EdgeDistanceFt, double FrictionMu, double RestitutionE);

    public sealed class SurfaceBlueprintMap
    {
        private static readonly double[] Friction =
        {
            0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
            0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
            0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
            0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82
        };
        private static readonly double[] Restitution =
        {
            0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
            0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
            0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
            0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36
        };

        private readonly SurfaceMaterial[] _defaults = new SurfaceMaterial[16];
        private readonly bool[] _indoors = new bool[16];
        private readonly List<SurfaceZone> _zones = new();

        public SurfaceBlueprintMap()
        {
            Array.Fill(_defaults, SurfaceMaterial.Hardwood);
            Array.Fill(_indoors, true);
            _defaults[0] = SurfaceMaterial.PolishedMarble;
            _defaults[3] = SurfaceMaterial.PorcelainTile;
            _defaults[4] = SurfaceMaterial.PackedDirt; _indoors[4] = false;
            _defaults[5] = SurfaceMaterial.ShortGrass; _indoors[5] = false;
            _defaults[6] = SurfaceMaterial.Limestone;
            _defaults[7] = SurfaceMaterial.PlushCarpet;
            _defaults[8] = SurfaceMaterial.ShortGrass; _indoors[8] = false;
            _defaults[9] = SurfaceMaterial.Cobblestone; _indoors[9] = false;
        }

        public int AddRect(int areaId, int priority, SurfaceMaterial mat, bool indoor, double minX, double minY, double maxX, double maxY)
        {
            _zones.Add(new SurfaceZone(areaId, priority, false, mat, indoor, Math.Min(minX, maxX), Math.Min(minY, maxY), Math.Max(minX, maxX), Math.Max(minY, maxY)));
            return _zones.Count - 1;
        }

        public int AddCircle(int areaId, int priority, SurfaceMaterial mat, bool indoor, double cx, double cy, double radius)
        {
            _zones.Add(new SurfaceZone(areaId, priority, true, mat, indoor, cx, cy, Math.Max(0.01, radius), 0));
            return _zones.Count - 1;
        }

        public SurfaceQueryResult Resolve(int areaId, double xFt, double yFt)
        {
            int safe = (areaId >= 0 && areaId < 16) ? areaId : 0;
            var mat = _defaults[safe];
            bool indoor = _indoors[safe];
            int matched = -1;
            double edgeDist = 1000.0;
            int bestPrio = int.MinValue;
            for (int i = 0; i < _zones.Count; i++)
            {
                var z = _zones[i];
                if (z.AreaId != areaId || z.Priority < bestPrio) continue;
                if (!z.IsCircle)
                {
                    if (xFt >= z.X0 && xFt <= z.X1 && yFt >= z.Y0 && yFt <= z.Y1)
                    {
                        bestPrio = z.Priority; mat = z.Material; indoor = z.Indoor; matched = i;
                        edgeDist = Math.Min(Math.Min(xFt - z.X0, z.X1 - xFt), Math.Min(yFt - z.Y0, z.Y1 - yFt));
                    }
                }
                else
                {
                    double d = Math.Hypot(xFt - z.X0, yFt - z.Y0);
                    if (d <= z.X1) { bestPrio = z.Priority; mat = z.Material; indoor = z.Indoor; matched = i; edgeDist = z.X1 - d; }
                }
            }
            int idx = (int)mat;
            return new SurfaceQueryResult(mat, indoor, matched, edgeDist, Friction[idx], Restitution[idx]);
        }
    }
}
