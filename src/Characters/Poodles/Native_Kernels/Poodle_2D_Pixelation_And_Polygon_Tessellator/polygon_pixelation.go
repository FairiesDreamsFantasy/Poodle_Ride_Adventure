// SPDX-License-Identifier: GPL-3.0-or-later
package polygonpixelation

import "math"

type Point2D struct {
	X, Y float64
}

type TriangleIdx struct {
	I0, I1, I2 int
}

func cross2(a, b, c Point2D) float64 {
	return (b.X-a.X)*(c.Y-a.Y) - (b.Y-a.Y)*(c.X-a.X)
}

func CubicBezier(p0, p1, p2, p3 Point2D, t float64) Point2D {
	u := math.Max(0.0, math.Min(1.0, t))
	om := 1.0 - u
	w0 := om * om * om
	w1 := 3.0 * om * om * u
	w2 := 3.0 * om * u * u
	w3 := u * u * u
	return Point2D{
		X: w0*p0.X + w1*p1.X + w2*p2.X + w3*p3.X,
		Y: w0*p0.Y + w1*p1.Y + w2*p2.Y + w3*p3.Y,
	}
}

func SignedArea(verts []Point2D) float64 {
	if len(verts) < 3 {
		return 0.0
	}
	sum := 0.0
	for i := range verts {
		j := (i + 1) % len(verts)
		sum += verts[i].X*verts[j].Y - verts[j].X*verts[i].Y
	}
	return 0.5 * sum
}

func TriangulateEarClip(verts []Point2D) []TriangleIdx {
	if len(verts) < 3 {
		return nil
	}
	idx := make([]int, len(verts))
	for i := range idx {
		idx[i] = i
	}
	ccw := 1.0
	if SignedArea(verts) < 0 {
		ccw = -1.0
	}
	var tris []TriangleIdx
	guard := len(verts) * len(verts)
	for len(idx) > 3 && guard > 0 {
		guard--
		clipped := false
		rem := len(idx)
		for k := 0; k < rem; k++ {
			pk := (k + rem - 1) % rem
			nk := (k + 1) % rem
			ia, ib, ic := idx[pk], idx[k], idx[nk]
			if cross2(verts[ia], verts[ib], verts[ic])*ccw <= 1e-10 {
				continue
			}
			hit := false
			for m := 0; m < rem; m++ {
				if m == pk || m == k || m == nk {
					continue
				}
				p := verts[idx[m]]
				c1, c2, c3 := cross2(verts[ia], verts[ib], p), cross2(verts[ib], verts[ic], p), cross2(verts[ic], verts[ia], p)
				if !((c1 < -1e-12 || c2 < -1e-12 || c3 < -1e-12) && (c1 > 1e-12 || c2 > 1e-12 || c3 > 1e-12)) {
					hit = true
					break
				}
			}
			if hit {
				continue
			}
			tris = append(tris, TriangleIdx{ia, ib, ic})
			idx = append(idx[:k], idx[k+1:]...)
			clipped = true
			break
		}
		if !clipped {
			break
		}
	}
	if len(idx) == 3 {
		tris = append(tris, TriangleIdx{idx[0], idx[1], idx[2]})
	}
	return tris
}
