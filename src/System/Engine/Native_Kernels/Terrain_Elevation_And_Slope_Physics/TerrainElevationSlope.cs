// SPDX-License-Identifier: GPL-3.0-or-later
// TerrainElevationSlope.cs — C# 12 Heightfield Interpolation, Slope Physics, & 19.5-ft Sky Ramp

using System;

namespace PoodleRideAdventure.Engine.Terrain
{
    public readonly record struct TerrainSample(double ElevationFt, double Nx, double Ny, double Nz, double SlopeDeg, double GradePercent, bool Climbable);
    public readonly record struct SkyRampQuery(bool OnRamp, bool InsideTarcistBand, double Progress, double ElevationFt, double InclineDeg);

    public sealed class HeightfieldTerrain
    {
        public const double SkyRampWidthFt = 19.5;
        public const double MaxClimbableSlopeDeg = 38.0;

        private readonly double[] _heights;
        public int Cols { get; }
        public int Rows { get; }
        public double CellSizeFt { get; }
        public double OriginXFt { get; }
        public double OriginYFt { get; }

        public HeightfieldTerrain(int cols, int rows, double cellSizeFt = 8.0, double originX = 0.0, double originY = 0.0)
        {
            Cols = Math.Max(2, cols);
            Rows = Math.Max(2, rows);
            CellSizeFt = Math.Max(1e-6, cellSizeFt);
            OriginXFt = originX;
            OriginYFt = originY;
            _heights = new double[Cols * Rows];
        }

        public void SetHeight(int cx, int cy, double zFt)
        {
            if (cx >= 0 && cy >= 0 && cx < Cols && cy < Rows)
                _heights[cy * Cols + cx] = zFt;
        }

        public double GetHeight(int cx, int cy)
        {
            int x = Math.Clamp(cx, 0, Cols - 1);
            int y = Math.Clamp(cy, 0, Rows - 1);
            return _heights[y * Cols + x];
        }

        public TerrainSample Sample(double wx, double wy)
        {
            double gx = Math.Clamp((wx - OriginXFt) / CellSizeFt, 0.0, Cols - 1);
            double gy = Math.Clamp((wy - OriginYFt) / CellSizeFt, 0.0, Rows - 1);
            int x0 = (int)Math.Floor(gx), y0 = (int)Math.Floor(gy);
            int x1 = Math.Min(x0 + 1, Cols - 1), y1 = Math.Min(y0 + 1, Rows - 1);
            double u = gx - x0, v = gy - y0;

            double z00 = GetHeight(x0, y0), z10 = GetHeight(x1, y0);
            double z01 = GetHeight(x0, y1), z11 = GetHeight(x1, y1);
            double elev = (z00 + (z10 - z00) * u) * (1.0 - v) + (z01 + (z11 - z01) * u) * v;

            double dzDx = ((z10 - z00) * (1.0 - v) + (z11 - z01) * v) / CellSizeFt;
            double dzDy = ((z01 - z00) * (1.0 - u) + (z11 - z10) * u) / CellSizeFt;
            double len = Math.Sqrt(dzDx * dzDx + dzDy * dzDy + 1.0);
            double nx = -dzDx / len, ny = -dzDy / len, nz = 1.0 / len;
            double slopeDeg = Math.Acos(Math.Clamp(nz, -1.0, 1.0)) * (180.0 / Math.PI);
            return new TerrainSample(elev, nx, ny, nz, slopeDeg, Math.Hypot(dzDx, dzDy) * 100.0, slopeDeg <= MaxClimbableSlopeDeg);
        }

        public static SkyRampQuery QuerySkyRamp(
            double centerX, double startY, double endY, double baseZ, double topZ, double wx, double wy)
        {
            double dy = endY - startY;
            double t = Math.Abs(dy) > 1e-9 ? (wy - startY) / dy : 0.0;
            bool inX = Math.Abs(wx - centerX) <= 0.5 * SkyRampWidthFt;
            bool inY = t >= 0.0 && t <= 1.0;
            double tc = Math.Clamp(t, 0.0, 1.0);
            double elev = baseZ + (topZ - baseZ) * tc;
            double incline = Math.Atan2(Math.Abs(topZ - baseZ), Math.Max(1e-9, Math.Abs(dy))) * (180.0 / Math.PI);
            return new SkyRampQuery(inX && inY, inX && t >= 0.85 && t <= 1.0, tc, elev, incline);
        }
    }
}
