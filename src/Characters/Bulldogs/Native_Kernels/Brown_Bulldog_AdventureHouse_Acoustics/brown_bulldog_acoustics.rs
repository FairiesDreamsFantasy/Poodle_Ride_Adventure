// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BLD_HEIGHT_INCHES: f64 = 15.0;
pub const PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT: f64 = 200.0;
pub const PRA_BLD_DOOR_THRESHOLD_MIN_FT: f64 = 30.0;
pub const PRA_BLD_DOOR_THRESHOLD_MAX_FT: f64 = 40.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBldNpcAcousticProfile {
    pub shoulder_height_ft: f64,
    pub chest_bark_f0_hz: f64,
    pub throat_formant_hz: f64,
    pub nose_moisture_wet_01: f64,
    pub nose_specular_glint: f64,
    pub tea_room_y200_path_clear: bool,
    pub separate_from_poodle_bow: bool,
}

pub fn pra_bld_brown_eval_npc(
    npc_y_ft: f64,
    excitation_01: f64,
    room_absorption_alpha: f64,
) -> PraBldNpcAcousticProfile {
    let exc = excitation_01.clamp(0.0, 1.0);
    let alpha = room_absorption_alpha.clamp(0.05, 0.98);

    PraBldNpcAcousticProfile {
        shoulder_height_ft: PRA_BLD_HEIGHT_INCHES / 12.0,
        chest_bark_f0_hz: 320.0 + exc * 45.0,
        throat_formant_hz: 640.0 + exc * 90.0,
        nose_moisture_wet_01: 0.88,
        nose_specular_glint: 0.82 * (1.0 - alpha * 0.15),
        tea_room_y200_path_clear: (npc_y_ft - PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT).abs() >= 18.0,
        separate_from_poodle_bow: true,
    }
}

pub fn pra_bld_brown_verify_invariants() -> bool {
    let sample = pra_bld_brown_eval_npc(150.0, 0.5, 0.25);
    (PRA_BLD_HEIGHT_INCHES - 15.0).abs() <= 1e-9
        && sample.separate_from_poodle_bow
        && sample.tea_room_y200_path_clear
        && sample.nose_moisture_wet_01 >= 0.8
}
