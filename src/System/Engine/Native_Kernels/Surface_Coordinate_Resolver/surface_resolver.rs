// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (Rust)

#[repr(usize)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum SurfaceMaterial {
    Hardwood = 0, PolishedMarble = 1, PorcelainTile = 2, PlushCarpet = 3,
    AreaRug = 4, Limestone = 5, WetTile = 6, SteelGrate = 7,
    Concrete = 8, DampEarth = 9, ShortGrass = 10, TallMeadow = 11,
    Gravel = 12, WetMud = 13, PackedDirt = 14, FineSand = 15,
    Cobblestone = 16, Asphalt = 17, TimberDeck = 18, WoodenBridge = 19,
    BrickPaver = 20, Slate = 21, Snow = 22, Ice = 23,
    ShallowWater = 24, Puddle = 25, StoneSteps = 26, RubberMat = 27,
    Moss = 28, Straw = 29, Clay = 30, SyntheticTurf = 31,
}

const FRICTION: [f64; 32] = [
    0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
    0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
    0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
    0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82,
];

const RESTITUTION: [f64; 32] = [
    0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
    0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
    0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
    0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36,
];

#[derive(Copy, Clone, Debug)]
pub enum ZoneShape { Rect { min_x: f64, min_y: f64, max_x: f64, max_y: f64 }, Circle { cx: f64, cy: f64, radius: f64 } }

#[derive(Clone, Debug)]
pub struct SurfaceZone {
    pub area_id: i32,
    pub priority: i32,
    pub shape: ZoneShape,
    pub material: SurfaceMaterial,
    pub indoor: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct SurfaceQueryResult {
    pub material: SurfaceMaterial,
    pub indoor: bool,
    pub matched_zone_index: Option<usize>,
    pub edge_distance_ft: f64,
    pub friction_mu: f64,
    pub restitution_e: f64,
}

pub struct SurfaceBlueprintMap {
    defaults: [SurfaceMaterial; 16],
    indoors: [bool; 16],
    zones: Vec<SurfaceZone>,
}

impl SurfaceBlueprintMap {
    pub fn new() -> Self {
        let mut defaults = [SurfaceMaterial::Hardwood; 16];
        let mut indoors = [true; 16];
        defaults[0] = SurfaceMaterial::PolishedMarble;
        defaults[3] = SurfaceMaterial::PorcelainTile;
        defaults[4] = SurfaceMaterial::PackedDirt; indoors[4] = false;
        defaults[5] = SurfaceMaterial::ShortGrass; indoors[5] = false;
        defaults[6] = SurfaceMaterial::Limestone;
        defaults[7] = SurfaceMaterial::PlushCarpet;
        defaults[8] = SurfaceMaterial::ShortGrass; indoors[8] = false;
        defaults[9] = SurfaceMaterial::Cobblestone; indoors[9] = false;
        Self { defaults, indoors, zones: Vec::new() }
    }

    pub fn add_rect(&mut self, area_id: i32, priority: i32, material: SurfaceMaterial, indoor: bool,
                    min_x: f64, min_y: f64, max_x: f64, max_y: f64) -> usize {
        self.zones.push(SurfaceZone {
            area_id, priority, material, indoor,
            shape: ZoneShape::Rect { min_x: min_x.min(max_x), min_y: min_y.min(max_y), max_x: min_x.max(max_x), max_y: min_y.max(max_y) },
        });
        self.zones.len() - 1
    }

    pub fn add_circle(&mut self, area_id: i32, priority: i32, material: SurfaceMaterial, indoor: bool,
                      cx: f64, cy: f64, radius: f64) -> usize {
        self.zones.push(SurfaceZone {
            area_id, priority, material, indoor,
            shape: ZoneShape::Circle { cx, cy, radius: radius.max(0.01) },
        });
        self.zones.len() - 1
    }

    pub fn resolve(&self, area_id: i32, x_ft: f64, y_ft: f64) -> SurfaceQueryResult {
        let safe = if (0..16).contains(&area_id) { area_id as usize } else { 0 };
        let mut mat = self.defaults[safe];
        let mut indoor = self.indoors[safe];
        let mut matched = None;
        let mut edge_dist = 1000.0;
        let mut best_prio = i32::MIN;
        for (i, z) in self.zones.iter().enumerate() {
            if z.area_id != area_id || z.priority < best_prio { continue; }
            match z.shape {
                ZoneShape::Rect { min_x, min_y, max_x, max_y } => {
                    if x_ft >= min_x && x_ft <= max_x && y_ft >= min_y && y_ft <= max_y {
                        best_prio = z.priority; mat = z.material; indoor = z.indoor; matched = Some(i);
                        edge_dist = (x_ft - min_x).min(max_x - x_ft).min(y_ft - min_y).min(max_y - y_ft);
                    }
                }
                ZoneShape::Circle { cx, cy, radius } => {
                    let d = (x_ft - cx).hypot(y_ft - cy);
                    if d <= radius {
                        best_prio = z.priority; mat = z.material; indoor = z.indoor; matched = Some(i);
                        edge_dist = radius - d;
                    }
                }
            }
        }
        SurfaceQueryResult { material: mat, indoor, matched_zone_index: matched, edge_distance_ft: edge_dist,
                             friction_mu: FRICTION[mat as usize], restitution_e: RESTITUTION[mat as usize] }
    }
}
