// SPDX-License-Identifier: GPL-3.0-or-later
// NavigationPathfinding.cs — C# 12 Weighted A*, Bresenham Supercover LOS, and Steering

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Navigation
{
    public enum NavCellFlags : byte
    {
        Walkable = 0,
        Blocked = 1,
        SlowMud = 2,
        Doorway = 3
    }

    public readonly record struct GridCoord(int X, int Y);
    public readonly record struct SteeringForce(double Ax, double Ay, double DistanceFt, bool Arrived);

    public sealed class NavigationGrid2D
    {
        private const double Sqrt2 = 1.4142135623730950488;
        private readonly NavCellFlags[] _cells;

        public int Width { get; }
        public int Height { get; }
        public double CellSizeFt { get; }
        public double OriginXFt { get; }
        public double OriginYFt { get; }

        public NavigationGrid2D(int width, int height, double cellSizeFt = 4.0, double originXFt = 0.0, double originYFt = 0.0)
        {
            if (width <= 0 || height <= 0 || cellSizeFt <= 1e-9)
                throw new ArgumentOutOfRangeException(nameof(width));
            Width = width;
            Height = height;
            CellSizeFt = cellSizeFt;
            OriginXFt = originXFt;
            OriginYFt = originYFt;
            _cells = new NavCellFlags[width * height];
        }

        public bool InBounds(int x, int y) => x >= 0 && y >= 0 && x < Width && y < Height;

        public void SetCell(int x, int y, NavCellFlags flag)
        {
            if (InBounds(x, y)) _cells[y * Width + x] = flag;
        }

        public NavCellFlags GetCell(int x, int y) =>
            InBounds(x, y) ? _cells[y * Width + x] : NavCellFlags.Blocked;

        public static double OctileHeuristic(GridCoord a, GridCoord b)
        {
            int dx = Math.Abs(b.X - a.X);
            int dy = Math.Abs(b.Y - a.Y);
            int mn = Math.Min(dx, dy);
            int mx = Math.Max(dx, dy);
            return (mx - mn) + Sqrt2 * mn;
        }

        public bool HasLineOfSight(GridCoord a, GridCoord b)
        {
            if (!InBounds(a.X, a.Y) || !InBounds(b.X, b.Y)) return false;
            if (GetCell(a.X, a.Y) == NavCellFlags.Blocked || GetCell(b.X, b.Y) == NavCellFlags.Blocked) return false;
            int dx = b.X - a.X;
            int dy = b.Y - a.Y;
            int sx = dx >= 0 ? 1 : -1;
            int sy = dy >= 0 ? 1 : -1;
            int adx = Math.Abs(dx);
            int ady = Math.Abs(dy);
            int x = a.X, y = a.Y;

            if (adx >= ady)
            {
                int err = adx, prevErr = adx, ddx = adx * 2, ddy = ady * 2;
                for (int i = 0; i < adx; i++)
                {
                    x += sx;
                    err += ddy;
                    if (err > ddx)
                    {
                        y += sy;
                        err -= ddx;
                        if (err + prevErr < ddx)
                        {
                            if (GetCell(x, y - sy) == NavCellFlags.Blocked) return false;
                        }
                        else if (err + prevErr > ddx)
                        {
                            if (GetCell(x - sx, y) == NavCellFlags.Blocked) return false;
                        }
                        else
                        {
                            if (GetCell(x, y - sy) == NavCellFlags.Blocked || GetCell(x - sx, y) == NavCellFlags.Blocked)
                                return false;
                        }
                    }
                    if (GetCell(x, y) == NavCellFlags.Blocked) return false;
                    prevErr = err;
                }
            }
            else
            {
                int err = ady, prevErr = ady, ddx = adx * 2, ddy = ady * 2;
                for (int i = 0; i < ady; i++)
                {
                    y += sy;
                    err += ddx;
                    if (err > ddy)
                    {
                        x += sx;
                        err -= ddy;
                        if (err + prevErr < ddy)
                        {
                            if (GetCell(x - sx, y) == NavCellFlags.Blocked) return false;
                        }
                        else if (err + prevErr > ddy)
                        {
                            if (GetCell(x, y - sy) == NavCellFlags.Blocked) return false;
                        }
                        else
                        {
                            if (GetCell(x - sx, y) == NavCellFlags.Blocked || GetCell(x, y - sy) == NavCellFlags.Blocked)
                                return false;
                        }
                    }
                    if (GetCell(x, y) == NavCellFlags.Blocked) return false;
                    prevErr = err;
                }
            }
            return true;
        }

        public List<GridCoord> FindPathAStar(GridCoord start, GridCoord goal, double heuristicWeight = 1.0, bool smooth = true)
        {
            if (GetCell(start.X, start.Y) == NavCellFlags.Blocked || GetCell(goal.X, goal.Y) == NavCellFlags.Blocked)
                return new List<GridCoord>();

            int total = Width * Height;
            var gScore = new double[total];
            var cameFrom = new int[total];
            var closed = new bool[total];
            Array.Fill(gScore, double.PositiveInfinity);
            Array.Fill(cameFrom, -1);

            int startIdx = start.Y * Width + start.X;
            int goalIdx = goal.Y * Width + goal.X;
            gScore[startIdx] = 0.0;

            var pq = new PriorityQueue<int, double>();
            pq.Enqueue(startIdx, heuristicWeight * OctileHeuristic(start, goal));

            ReadOnlySpan<int> dx = stackalloc int[] { 1, -1, 0, 0, 1, 1, -1, -1 };
            ReadOnlySpan<int> dy = stackalloc int[] { 0, 0, 1, -1, 1, -1, 1, -1 };
            ReadOnlySpan<double> dc = stackalloc double[] { 1, 1, 1, 1, Sqrt2, Sqrt2, Sqrt2, Sqrt2 };

            while (pq.Count > 0)
            {
                int cur = pq.Dequeue();
                if (closed[cur]) continue;
                closed[cur] = true;
                if (cur == goalIdx) break;

                int cx = cur % Width, cy = cur / Width;
                for (int d = 0; d < 8; d++)
                {
                    int nx = cx + dx[d], ny = cy + dy[d];
                    var flag = GetCell(nx, ny);
                    if (flag == NavCellFlags.Blocked) continue;
                    if (d >= 4 && (GetCell(cx + dx[d], cy) == NavCellFlags.Blocked || GetCell(cx, cy + dy[d]) == NavCellFlags.Blocked))
                        continue;

                    int nidx = ny * Width + nx;
                    if (closed[nidx]) continue;
                    double terrain = flag == NavCellFlags.SlowMud ? 1.85 : (flag == NavCellFlags.Doorway ? 0.95 : 1.0);
                    double tentative = gScore[cur] + dc[d] * terrain;
                    if (tentative + 1e-9 < gScore[nidx])
                    {
                        cameFrom[nidx] = cur;
                        gScore[nidx] = tentative;
                        double f = tentative + heuristicWeight * OctileHeuristic(new GridCoord(nx, ny), goal);
                        pq.Enqueue(nidx, f);
                    }
                }
            }

            if (double.IsPositiveInfinity(gScore[goalIdx])) return new List<GridCoord>();
            var raw = new List<GridCoord>();
            for (int t = goalIdx; t != -1; t = cameFrom[t])
            {
                raw.Add(new GridCoord(t % Width, t / Width));
                if (t == startIdx) break;
            }
            raw.Reverse();
            if (!smooth || raw.Count <= 2) return raw;

            var smoothed = new List<GridCoord> { raw[0] };
            int anchor = 0;
            while (anchor < raw.Count - 1)
            {
                int next = anchor + 1;
                for (int probe = raw.Count - 1; probe > anchor + 1; probe--)
                {
                    if (HasLineOfSight(raw[anchor], raw[probe]))
                    {
                        next = probe;
                        break;
                    }
                }
                smoothed.Add(raw[next]);
                anchor = next;
            }
            return smoothed;
        }

        public static SteeringForce ComputeArrive(
            double x, double y, double vx, double vy,
            double targetX, double targetY,
            double maxSpeed, double maxForce, double arrivalRadius, double stopRadius, double mass = 1.0)
        {
            double dx = targetX - x;
            double dy = targetY - y;
            double dist = Math.Hypot(dx, dy);
            double invMass = mass > 1e-9 ? 1.0 / mass : 1.0;
            if (dist <= stopRadius || dist <= 1e-9)
            {
                double fx = -vx, fy = -vy;
                double m = Math.Hypot(fx, fy);
                if (m > maxForce && m > 1e-9) { fx *= maxForce / m; fy *= maxForce / m; }
                return new SteeringForce(fx * invMass, fy * invMass, dist, true);
            }
            double speed = maxSpeed;
            if (arrivalRadius > stopRadius && dist < arrivalRadius)
                speed *= (dist - stopRadius) / (arrivalRadius - stopRadius);
            double fx2 = (dx / dist) * speed - vx;
            double fy2 = (dy / dist) * speed - vy;
            double mag = Math.Hypot(fx2, fy2);
            if (mag > maxForce && mag > 1e-9) { fx2 *= maxForce / mag; fy2 *= maxForce / mag; }
            return new SteeringForce(fx2 * invMass, fy2 * invMass, dist, false);
        }
    }
}
