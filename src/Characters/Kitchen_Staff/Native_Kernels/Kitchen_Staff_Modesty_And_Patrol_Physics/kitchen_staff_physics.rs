// SPDX-License-Identifier: GPL-3.0-or-later

pub const COOK_COUNT: usize = 8;

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KitchenStaffRole {
    FemaleCook = 0,
    GeneralStaff = 1,
}

#[derive(Clone, Copy, Debug)]
pub struct KitchenStaffRenderState {
    pub idle_bob_px: f64,
    pub dress_width_px: f64,
    pub dress_height_px: f64,
    pub apron_width_px: f64,
    pub apron_height_px: f64,
    pub apron_hex_rgb: u32,
    pub has_rastafarian_headwrap: bool,
    pub is_babylon_free: bool,
    pub north_wall_pipe_safe: bool,
}

pub fn eval_pose(
    role: KitchenStaffRole,
    scale: f64,
    time_ms: f64,
    dist_to_dishwasher_north_wall_ft: f64,
) -> KitchenStaffRenderState {
    let s = scale.max(0.1);
    match role {
        KitchenStaffRole::FemaleCook => KitchenStaffRenderState {
            idle_bob_px: (time_ms * 0.005).sin() * 2.0,
            dress_width_px: 40.0 * s,
            dress_height_px: 50.0 * s,
            apron_width_px: 24.0 * s,
            apron_height_px: 40.0 * s,
            apron_hex_rgb: 0x4B0082,
            has_rastafarian_headwrap: true,
            is_babylon_free: true,
            north_wall_pipe_safe: dist_to_dishwasher_north_wall_ft >= 3.0,
        },
        KitchenStaffRole::GeneralStaff => KitchenStaffRenderState {
            idle_bob_px: (time_ms * 0.004).cos() * 2.0,
            dress_width_px: 30.0 * s,
            dress_height_px: 45.0 * s,
            apron_width_px: 0.0,
            apron_height_px: 0.0,
            apron_hex_rgb: 0xFFFFFF,
            has_rastafarian_headwrap: false,
            is_babylon_free: true,
            north_wall_pipe_safe: dist_to_dishwasher_north_wall_ft >= 3.0,
        },
    }
}

pub fn verify_eight_cooks_compliant() -> bool {
    (0..COOK_COUNT).all(|i| {
        let st = eval_pose(KitchenStaffRole::FemaleCook, 1.0, (i as f64) * 125.0, 4.5);
        st.is_babylon_free && st.has_rastafarian_headwrap && st.apron_hex_rgb == 0x4B0082
    })
}
