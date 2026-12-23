// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.SystemAI.NavigationAStar
{
    public readonly record struct GridPoint(int X, int Y);
    public readonly record struct ObstacleCircle(double CenterX, double CenterY, double RadiusFt);

    public readonly record struct PathResult(
        bool Found,
        int ExpandedNodes,
        double TotalCost,
        IReadOnlyList<GridPoint> Path);

    public readonly record struct SteeringState(
        double HeadingDeg,
        int SectorIndex,
        bool AnnounceSectorChange,
        double VelX,
        double VelY);

    public sealed class NavGridPlanner
    {
        public const double CedellaDegPerSec = 180.0;
        public const double SectorStepDeg = 45.0;
        public const double SkyRampWidthFt = 19.5;
        private const double Sqrt2 = 1.4142135623730951;

        private readonly int _width;
        private readonly int _height;
        private readonly bool[] _blocked;

        public NavGridPlanner(int width, int height)
        {
            _width = Math.Max(1, width);
            _height = Math.Max(1, height);
            _blocked = new bool[_width * _height];
        }

        public void SetBlocked(int x, int y, bool blocked)
        {
            if (x < 0 || y < 0 || x >= _width || y >= _height) return;
            _blocked[y * _width + x] = blocked;
        }

        public bool IsWalkable(int x, int y) =>
            x >= 0 && y >= 0 && x < _width && y < _height && !_blocked[y * _width + x];

        public static double OctileHeuristic(GridPoint a, GridPoint b)
        {
            double dx = Math.Abs(b.X - a.X);
            double dy = Math.Abs(b.Y - a.Y);
            return Math.Max(dx, dy) + (Sqrt2 - 1.0) * Math.Min(dx, dy);
        }

        public bool HasLineOfSight(GridPoint a, GridPoint b)
        {
            int x0 = a.X, y0 = a.Y;
            int dx = Math.Abs(b.X - a.X), dy = Math.Abs(b.Y - a.Y);
            int sx = a.X < b.X ? 1 : -1;
            int sy = a.Y < b.Y ? 1 : -1;
            int err = dx - dy;

            while (true)
            {
                if (!IsWalkable(x0, y0)) return false;
                if (x0 == b.X && y0 == b.Y) return true;
                int e2 = 2 * err;
                bool stepX = e2 > -dy;
                bool stepY = e2 < dx;
                if (stepX && stepY && (!IsWalkable(x0 + sx, y0) || !IsWalkable(x0, y0 + sy)))
                {
                    return false;
                }
                if (stepX) { err -= dy; x0 += sx; }
                if (stepY) { err += dx; y0 += sy; }
            }
        }

        public PathResult FindPath(GridPoint start, GridPoint goal)
        {
            if (!IsWalkable(start.X, start.Y) || !IsWalkable(goal.X, goal.Y))
            {
                return new PathResult(false, 0, 0.0, Array.Empty<GridPoint>());
            }
            int total = _width * _height;
            int startIdx = start.Y * _width + start.X;
            int goalIdx = goal.Y * _width + goal.X;

            double[] gScore = new double[total];
            int[] cameFrom = new int[total];
            bool[] closed = new bool[total];
            Array.Fill(gScore, double.MaxValue);
            Array.Fill(cameFrom, -1);

            var open = new PriorityQueue<int, double>();
            gScore[startIdx] = 0.0;
            open.Enqueue(startIdx, OctileHeuristic(start, goal));

            (int dx, int dy)[] dirs =
            {
                (1, 0), (-1, 0), (0, 1), (0, -1),
                (1, 1), (1, -1), (-1, 1), (-1, -1)
            };

            int expanded = 0;
            while (open.Count > 0)
            {
                int cur = open.Dequeue();
                if (closed[cur]) continue;
                closed[cur] = true;
                expanded++;

                if (cur == goalIdx)
                {
                    var path = new List<GridPoint>();
                    int node = goalIdx;
                    while (node >= 0)
                    {
                        path.Add(new GridPoint(node % _width, node / _width));
                        if (node == startIdx) break;
                        node = cameFrom[node];
                    }
                    path.Reverse();
                    return new PathResult(true, expanded, gScore[goalIdx], path);
                }

                int cx = cur % _width, cy = cur / _width;
                foreach (var (dx, dy) in dirs)
                {
                    int nx = cx + dx, ny = cy + dy;
                    if (!IsWalkable(nx, ny)) continue;
                    if (dx != 0 && dy != 0 && (!IsWalkable(cx + dx, cy) || !IsWalkable(cx, cy + dy)))
                        continue;
                    int nIdx = ny * _width + nx;
                    if (closed[nIdx]) continue;
                    double step = (dx != 0 && dy != 0) ? Sqrt2 : 1.0;
                    double tentative = gScore[cur] + step;
                    if (tentative < gScore[nIdx])
                    {
                        cameFrom[nIdx] = cur;
                        gScore[nIdx] = tentative;
                        open.Enqueue(nIdx, tentative + OctileHeuristic(new GridPoint(nx, ny), goal));
                    }
                }
            }
            return new PathResult(false, expanded, 0.0, Array.Empty<GridPoint>());
        }

        public static double NormalizeDeg(double deg)
        {
            double r = deg % 360.0;
            return r < 0.0 ? r + 360.0 : r;
        }

        public static int HeadingSector(double deg) =>
            (int)Math.Floor((NormalizeDeg(deg) + 22.5) / SectorStepDeg) % 8;

        public static SteeringState StepCedellaJoystick(
            double currentHeadingDeg, int rotateDir, double forwardInput, double speedFtS, double dtSec)
        {
            double prev = NormalizeDeg(currentHeadingDeg);
            int prevSec = HeadingSector(prev);
            int dir = Math.Sign(rotateDir);
            double next = NormalizeDeg(prev + dir * CedellaDegPerSec * Math.Max(0.0, dtSec));
            int nextSec = HeadingSector(next);
            double rad = next * (Math.PI / 180.0);
            double fwd = Math.Clamp(forwardInput, -1.0, 1.0);
            return new SteeringState(next, nextSec, nextSec != prevSec, Math.Sin(rad) * fwd * speedFtS, -Math.Cos(rad) * fwd * speedFtS);
        }

        public static SteeringState StepDiscreteArrow(double currentHeadingDeg, int turnSteps, double stepUnits)
        {
            int prevSec = HeadingSector(currentHeadingDeg);
            double snapped = NormalizeDeg((prevSec + turnSteps) * SectorStepDeg);
            int nextSec = HeadingSector(snapped);
            double rad = snapped * (Math.PI / 180.0);
            return new SteeringState(snapped, nextSec, nextSec != prevSec, Math.Sin(rad) * stepUnits, -Math.Cos(rad) * stepUnits);
        }

        public static bool VerifyTeaRoomClearance(IReadOnlyList<ObstacleCircle> tables, double doorwayThresholdFt, double corridorY = 200.0)
        {
            if (doorwayThresholdFt < 30.0 || doorwayThresholdFt > 40.0) return false;
            foreach (var t in tables)
            {
                if (Math.Abs(t.CenterY - corridorY) < t.RadiusFt + 4.0) return false;
            }
            return true;
        }

        public static bool PointOnSkyRamp(double relXFt, double rampWidthFt) =>
            Math.Abs(rampWidthFt - SkyRampWidthFt) <= 1e-6 && Math.Abs(relXFt) <= 0.5 * rampWidthFt;
    }
}
