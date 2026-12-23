// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Characters.Poodles.Poly2D
{
    public readonly record struct Point2D(double X, double Y);
    public readonly record struct TriangleIdx(int I0, int I1, int I2);

    public static class PolygonPixelationSolver
    {
        private static double Cross2(Point2D a, Point2D b, Point2D c) =>
            (b.X - a.X) * (c.Y - a.Y) - (b.Y - a.Y) * (c.X - a.X);

        public static Point2D CubicBezier(Point2D p0, Point2D p1, Point2D p2, Point2D p3, double t)
        {
            double u = Math.Clamp(t, 0.0, 1.0);
            double om = 1.0 - u;
            return new(
                om * om * om * p0.X + 3 * om * om * u * p1.X + 3 * om * u * u * p2.X + u * u * u * p3.X,
                om * om * om * p0.Y + 3 * om * om * u * p1.Y + 3 * om * u * u * p2.Y + u * u * u * p3.Y);
        }

        public static double SignedArea(IReadOnlyList<Point2D> verts)
        {
            if (verts.Count < 3) return 0.0;
            double sum = 0.0;
            for (int i = 0; i < verts.Count; i++)
            {
                int j = (i + 1) % verts.Count;
                sum += verts[i].X * verts[j].Y - verts[j].X * verts[i].Y;
            }
            return 0.5 * sum;
        }

        public static List<TriangleIdx> TriangulateEarClip(IReadOnlyList<Point2D> verts)
        {
            var tris = new List<TriangleIdx>();
            if (verts.Count < 3) return tris;
            var idx = new List<int>(verts.Count);
            for (int i = 0; i < verts.Count; i++) idx.Add(i);
            double ccw = SignedArea(verts) >= 0.0 ? 1.0 : -1.0;

            int guard = verts.Count * verts.Count;
            while (idx.Count > 3 && guard-- > 0)
            {
                bool clipped = false;
                for (int k = 0; k < idx.Count; k++)
                {
                    int pk = k == 0 ? idx.Count - 1 : k - 1;
                    int nk = (k + 1) % idx.Count;
                    int ia = idx[pk], ib = idx[k], ic = idx[nk];
                    if (Cross2(verts[ia], verts[ib], verts[ic]) * ccw <= 1e-10) continue;

                    bool hit = false;
                    for (int m = 0; m < idx.Count; m++)
                    {
                        if (m == pk || m == k || m == nk) continue;
                        var p = verts[idx[m]];
                        double c1 = Cross2(verts[ia], verts[ib], p);
                        double c2 = Cross2(verts[ib], verts[ic], p);
                        double c3 = Cross2(verts[ic], verts[ia], p);
                        if (!((c1 < -1e-12 || c2 < -1e-12 || c3 < -1e-12) && (c1 > 1e-12 || c2 > 1e-12 || c3 > 1e-12)))
                        {
                            hit = true;
                            break;
                        }
                    }
                    if (hit) continue;

                    tris.Add(new(ia, ib, ic));
                    idx.RemoveAt(k);
                    clipped = true;
                    break;
                }
                if (!clipped) break;
            }
            if (idx.Count == 3) tris.Add(new(idx[0], idx[1], idx[2]));
            return tris;
        }
    }
}
