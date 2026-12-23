// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy)]
pub struct Point2D {
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TriangleIdx {
    pub i0: usize,
    pub i1: usize,
    pub i2: usize,
}

fn cross2(a: Point2D, b: Point2D, c: Point2D) -> f64 {
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

pub fn cubic_bezier(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D, t: f64) -> Point2D {
    let u = t.clamp(0.0, 1.0);
    let om = 1.0 - u;
    let w0 = om * om * om;
    let w1 = 3.0 * om * om * u;
    let w2 = 3.0 * om * u * u;
    let w3 = u * u * u;
    Point2D {
        x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
        y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y,
    }
}

pub fn signed_area(verts: &[Point2D]) -> f64 {
    if verts.len() < 3 {
        return 0.0;
    }
    let mut sum = 0.0;
    for i in 0..verts.len() {
        let j = (i + 1) % verts.len();
        sum += verts[i].x * verts[j].y - verts[j].x * verts[i].y;
    }
    0.5 * sum
}

pub fn triangulate_ear_clip(verts: &[Point2D]) -> Vec<TriangleIdx> {
    let mut tris = Vec::new();
    if verts.len() < 3 {
        return tris;
    }
    let mut idx: Vec<usize> = (0..verts.len()).collect();
    let ccw = if signed_area(verts) >= 0.0 { 1.0 } else { -1.0 };
    let mut guard = verts.len() * verts.len();

    while idx.len() > 3 && guard > 0 {
        guard -= 1;
        let mut clipped = false;
        let rem = idx.len();
        for k in 0..rem {
            let pk = if k == 0 { rem - 1 } else { k - 1 };
            let nk = (k + 1) % rem;
            let (ia, ib, ic) = (idx[pk], idx[k], idx[nk]);
            if cross2(verts[ia], verts[ib], verts[ic]) * ccw <= 1e-10 {
                continue;
            }
            let mut inside = false;
            for m in 0..rem {
                if m == pk || m == k || m == nk {
                    continue;
                }
                let p = verts[idx[m]];
                let c1 = cross2(verts[ia], verts[ib], p);
                let c2 = cross2(verts[ib], verts[ic], p);
                let c3 = cross2(verts[ic], verts[ia], p);
                let has_neg = c1 < -1e-12 || c2 < -1e-12 || c3 < -1e-12;
                let has_pos = c1 > 1e-12 || c2 > 1e-12 || c3 > 1e-12;
                if !(has_neg && has_pos) {
                    inside = true;
                    break;
                }
            }
            if inside {
                continue;
            }
            tris.push(TriangleIdx { i0: ia, i1: ib, i2: ic });
            idx.remove(k);
            clipped = true;
            break;
        }
        if !clipped {
            break;
        }
    }
    if idx.len() == 3 {
        tris.push(TriangleIdx { i0: idx[0], i1: idx[1], i2: idx[2] });
    }
    tris
}
