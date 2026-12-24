// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (Go)

package linearalgebra

import "math"

type Vec2 struct{ X, Y float64 }
type Vec3 struct{ X, Y, Z float64 }
type Quat struct{ W, X, Y, Z float64 }
type Mat4 [16]float64

func (a Vec3) Add(b Vec3) Vec3       { return Vec3{a.X + b.X, a.Y + b.Y, a.Z + b.Z} }
func (a Vec3) Sub(b Vec3) Vec3       { return Vec3{a.X - b.X, a.Y - b.Y, a.Z - b.Z} }
func (a Vec3) Scale(s float64) Vec3  { return Vec3{a.X * s, a.Y * s, a.Z * s} }
func (a Vec3) Dot(b Vec3) float64    { return a.X*b.X + a.Y*b.Y + a.Z*b.Z }
func (a Vec3) Cross(b Vec3) Vec3     { return Vec3{a.Y*b.Z - a.Z*b.Y, a.Z*b.X - a.X*b.Z, a.X*b.Y - a.Y*b.X} }
func (a Vec3) Length() float64       { return math.Sqrt(a.Dot(a)) }
func (a Vec3) Normalize() Vec3 {
	if l := a.Length(); l > 1e-12 {
		return a.Scale(1.0 / l)
	}
	return Vec3{}
}

func (q Quat) Normalize() Quat {
	n := math.Sqrt(q.W*q.W + q.X*q.X + q.Y*q.Y + q.Z*q.Z)
	if n > 1e-12 {
		return Quat{q.W / n, q.X / n, q.Y / n, q.Z / n}
	}
	return Quat{W: 1}
}

func QuatFromAxisAngle(axis Vec3, angleRad float64) Quat {
	a := axis.Normalize()
	h := angleRad * 0.5
	s := math.Sin(h)
	return Quat{math.Cos(h), a.X * s, a.Y * s, a.Z * s}.Normalize()
}

func (q Quat) Rotate(v Vec3) Vec3 {
	u := q.Normalize()
	qv := Vec3{u.X, u.Y, u.Z}
	t := qv.Cross(v).Scale(2.0)
	return v.Add(t.Scale(u.W)).Add(qv.Cross(t))
}

func Mat4Identity() Mat4 {
	var r Mat4
	r[0], r[5], r[10], r[15] = 1, 1, 1, 1
	return r
}

func Mat4Mul(a, b Mat4) Mat4 {
	var r Mat4
	for col := 0; col < 4; col++ {
		for row := 0; row < 4; row++ {
			s := 0.0
			for k := 0; k < 4; k++ {
				s += a[k*4+row] * b[col*4+k]
			}
			r[col*4+row] = s
		}
	}
	return r
}

func PointInPolygonWinding(p Vec2, verts []Vec2) bool {
	if len(verts) < 3 {
		return false
	}
	wn := 0
	for i := 0; i < len(verts); i++ {
		a, b := verts[i], verts[(i+1)%len(verts)]
		side := (b.X-a.X)*(p.Y-a.Y) - (p.X-a.X)*(b.Y-a.Y)
		if a.Y <= p.Y {
			if b.Y > p.Y && side > 0 {
				wn++
			}
		} else if b.Y <= p.Y && side < 0 {
			wn--
		}
	}
	return wn != 0
}

func BezierCubicEval(p0, p1, p2, p3 Vec3, t float64) Vec3 {
	u := math.Max(0.0, math.Min(1.0, t))
	iu := 1.0 - u
	return p0.Scale(iu * iu * iu).
		Add(p1.Scale(3 * iu * iu * u)).
		Add(p2.Scale(3 * iu * u * u)).
		Add(p3.Scale(u * u * u))
}
