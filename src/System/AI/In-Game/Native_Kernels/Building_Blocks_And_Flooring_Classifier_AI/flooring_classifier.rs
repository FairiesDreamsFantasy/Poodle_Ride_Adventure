// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (Rust)

pub const TEAROOM_DOOR_MIN_FT: f64 = 30.0;
pub const TEAROOM_DOOR_MAX_FT: f64 = 40.0;
pub const TEAROOM_PATH_Y: f64 = 200.0;
pub const TEAROOM_PATH_HALF_W: f64 = 14.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FloorMaterial {
    Unknown, HardwoodOak, MarblePolished, CeramicTile,
    PlushCarpet, WovenRug, ElevatorSteel, GlassSkyRamp,
    Linoleum, ShortGrass, PackedDirt, Gravel,
    Sand, Cobblestone, WoodPorch, BridgePlank,
    Snow, Ice,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BiomeKind {
    ManorIndoor, Botanical, Coastal, HighlandStone, AlpineWinter, ForestTrail,
}

#[derive(Debug, Clone, Copy)]
pub struct FloorZone {
    pub zone_id: u32,
    pub min_x: f64,
    pub min_y: f64,
    pub max_x: f64,
    pub max_y: f64,
    pub layer_priority: i32,
    pub material: FloorMaterial,
    pub is_outdoor: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct TeaRoomTable {
    pub center_x: f64,
    pub center_y: f64,
    pub half_width: f64,
    pub half_depth: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct DishwasherRoomSpec {
    pub unit_count: u32,
    pub insulated_pipes_connected: u32,
    pub red_valve_present: bool,
    pub valve_is_on: bool,
}

#[derive(Default)]
pub struct FlooringClassifier {
    zones: Vec<FloorZone>,
}

impl FlooringClassifier {
    pub fn add_zone(&mut self, zone: FloorZone) -> bool {
        if zone.max_x < zone.min_x || zone.max_y < zone.min_y {
            return false;
        }
        self.zones.push(zone);
        true
    }

    pub fn classify(&self, x: f64, y: f64) -> (FloorMaterial, bool) {
        let mut best: Option<&FloorZone> = None;
        for z in &self.zones {
            if x >= z.min_x && x <= z.max_x && y >= z.min_y && y <= z.max_y {
                if best.map_or(true, |b| z.layer_priority >= b.layer_priority) {
                    best = Some(z);
                }
            }
        }
        best.map_or((FloorMaterial::Unknown, false), |z| (z.material, z.is_outdoor))
    }

    pub fn audit_tearoom_door(door_width_ft: f64) -> bool {
        (TEAROOM_DOOR_MIN_FT..=TEAROOM_DOOR_MAX_FT).contains(&door_width_ft)
    }

    pub fn audit_tearoom_tables(tables: &[TeaRoomTable]) -> bool {
        let pmin = TEAROOM_PATH_Y - TEAROOM_PATH_HALF_W;
        let pmax = TEAROOM_PATH_Y + TEAROOM_PATH_HALF_W;
        for t in tables {
            let tmin = t.center_y - t.half_depth.abs();
            let tmax = t.center_y + t.half_depth.abs();
            if tmax > pmin && tmin < pmax {
                return false;
            }
        }
        true
    }

    pub fn audit_dishwasher_room(spec: &DishwasherRoomSpec) -> bool {
        spec.unit_count > 0
            && spec.insulated_pipes_connected >= spec.unit_count
            && spec.red_valve_present
            && spec.valve_is_on
    }

    pub fn infer_biome_material(biome: BiomeKind, elevation_ft: f64, moisture_01: f64, on_bridge: bool) -> FloorMaterial {
        if on_bridge {
            return FloorMaterial::BridgePlank;
        }
        match biome {
            BiomeKind::ManorIndoor => if elevation_ft >= 12.0 { FloorMaterial::MarblePolished } else { FloorMaterial::HardwoodOak },
            BiomeKind::Botanical => if moisture_01 > 0.65 { FloorMaterial::PackedDirt } else { FloorMaterial::ShortGrass },
            BiomeKind::Coastal => if elevation_ft < 6.0 { FloorMaterial::Sand } else { FloorMaterial::Cobblestone },
            BiomeKind::HighlandStone => if elevation_ft > 30.0 { FloorMaterial::Cobblestone } else { FloorMaterial::Gravel },
            BiomeKind::AlpineWinter => if moisture_01 > 0.72 { FloorMaterial::Ice } else { FloorMaterial::Snow },
            BiomeKind::ForestTrail => if moisture_01 > 0.55 { FloorMaterial::PackedDirt } else { FloorMaterial::Gravel },
        }
    }
}
