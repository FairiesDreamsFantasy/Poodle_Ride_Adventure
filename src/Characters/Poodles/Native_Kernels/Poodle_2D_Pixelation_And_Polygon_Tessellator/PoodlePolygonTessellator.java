// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.poly2d;

import java.util.ArrayList;
import java.util.List;

public final class PoodlePolygonTessellator {
    public record Point2D(double x, double y) {}
    public record TriangleIdx(int i0, int i1, int i2) {}

    private static double cross2(Point2D a, Point2D b, Point2D c) {
        return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    }

    public static Point2D cubicBezier(Point2D p0, Point2D p1, Point2D p2, Point2D p3, double t) {
        double u = Math.max(0.0, Math.min(1.0, t));
        double om = 1.0 - u;
        return new Point2D(
            om * om * om * p0.x + 3 * om * om * u * p1.x + 3 * om * u * u * p2.x + u * u * u * p3.x,
            om * om * om * p0.y + 3 * om * om * u * p1.y + 3 * om * u * u * p2.y + u * u * u * p3.y
        );
    }

    public static double signedArea(List<Point2D> verts) {
        if (verts.size() < 3) return 0.0;
        double sum = 0.0;
        for (int i = 0; i < verts.size(); i++) {
            int j = (i + 1) % verts.size();
            sum += verts.get(i).x * verts.get(j).y - verts.get(j).x * verts.get(i).y;
        }
        return 0.5 * sum;
    }

    public static List<TriangleIdx> triangulateEarClip(List<Point2D> verts) {
        List<TriangleIdx> tris = new ArrayList<>();
        if (verts.size() < 3) return tris;
        List<Integer> idx = new ArrayList<>(verts.size());
        for (int i = 0; i < verts.size(); i++) idx.add(i);
        double ccw = signedArea(verts) >= 0.0 ? 1.0 : -1.0;

        int guard = verts.size() * verts.size();
        while (idx.size() > 3 && guard-- > 0) {
            boolean clipped = false;
            int rem = idx.size();
            for (int k = 0; k < rem; k++) {
                int pk = (k + rem - 1) % rem;
                int nk = (k + 1) % rem;
                int ia = idx.get(pk), ib = idx.get(k), ic = idx.get(nk);
                if (cross2(verts.get(ia), verts.get(ib), verts.get(ic)) * ccw <= 1e-10) continue;
                boolean hit = false;
                for (int m = 0; m < rem; m++) {
                    if (m == pk || m == k || m == nk) continue;
                    Point2D p = verts.get(idx.get(m));
                    double c1 = cross2(verts.get(ia), verts.get(ib), p);
                    double c2 = cross2(verts.get(ib), verts.get(ic), p);
                    double c3 = cross2(verts.get(ic), verts.get(ia), p);
                    if (!((c1 < -1e-12 || c2 < -1e-12 || c3 < -1e-12) && (c1 > 1e-12 || c2 > 1e-12 || c3 > 1e-12))) {
                        hit = true;
                        break;
                    }
                }
                if (hit) continue;
                tris.add(new TriangleIdx(ia, ib, ic));
                idx.remove(k);
                clipped = true;
                break;
            }
            if (!clipped) break;
        }
        if (idx.size() == 3) tris.add(new TriangleIdx(idx.get(0), idx.get(1), idx.get(2)));
        return tris;
    }
}
