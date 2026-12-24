// SPDX-License-Identifier: GPL-3.0-or-later
//! rasta_manor_mechanisms.rs — Rust Rasta-Manor Dishwasher hydraulics, Elevator, & Tea Room audit

pub const TEA_ROOM_DOOR_MIN_FT: f64 = 30.0;
pub const TEA_ROOM_DOOR_MAX_FT: f64 = 40.0;
pub const TEA_ROOM_CORRIDOR_Y_FT: f64 = 200.0;
pub const TEA_ROOM_CORRIDOR_HALF_W_FT: f64 = 12.0;

#[derive(Debug, Clone, Copy)]
pub struct TeaRoomTable {
    pub table_id: u32,
    pub center_x_ft: f64,
    pub center_y_ft: f64,
    pub radius_ft: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct TeaRoomAudit {
    pub east_door_valid: bool,
    pub south_door_valid: bool,
    pub corridor_y200_clear: bool,
    pub conflicts: usize,
    pub passed: bool,
}

pub fn audit_tea_room(east_door_ft: f64, south_door_ft: f64, tables: &[TeaRoomTable]) -> TeaRoomAudit {
    let east_ok = (TEA_ROOM_DOOR_MIN_FT..=TEA_ROOM_DOOR_MAX_FT).contains(&east_door_ft);
    let south_ok = (TEA_ROOM_DOOR_MIN_FT..=TEA_ROOM_DOOR_MAX_FT).contains(&south_door_ft);
    let conflicts = tables.iter()
        .filter(|t| (t.center_y_ft - TEA_ROOM_CORRIDOR_Y_FT).abs() < t.radius_ft + TEA_ROOM_CORRIDOR_HALF_W_FT)
        .count();
    let clear = conflicts == 0;
    TeaRoomAudit { east_door_valid: east_ok, south_door_valid: south_ok, corridor_y200_clear: clear, conflicts, passed: east_ok && south_ok && clear }
}

pub struct DishwasherRoom {
    pub hot_water_valve_on: bool,
    pub supply_temp_f: f64,
    pub supply_pressure_psi: f64,
    pub ambient_temp_f: f64,
}

impl DishwasherRoom {
    pub fn new() -> Self {
        Self { hot_water_valve_on: true, supply_temp_f: 135.0, supply_pressure_psi: 55.0, ambient_temp_f: 70.0 }
    }

    pub fn valve_label(&self) -> &'static str {
        if self.hot_water_valve_on { "ON" } else { "OFF" }
    }

    pub fn solve_bay(&self, pipe_len_ft: f64, insulation_in: f64, active_bays: usize) -> (f64, f64, f64) {
        if !self.hot_water_valve_on || active_bays == 0 {
            return (0.0, 0.0, self.ambient_temp_f);
        }
        let load = if active_bays > 1 { 1.0 / (1.0 + 0.08 * (active_bays - 1) as f64) } else { 1.0 };
        let psi = (self.supply_pressure_psi * load - 0.14 * pipe_len_ft).max(5.0);
        let flow = 1.65 * (psi / 55.0).sqrt();
        let insul = 1.0 / (1.0 + 2.4 * insulation_in.max(0.1));
        let decay = 0.0085 * insul / flow.max(0.25);
        let temp = self.ambient_temp_f + (self.supply_temp_f - self.ambient_temp_f) * (-decay * pipe_len_ft).exp();
        (psi, flow, temp)
    }
}
