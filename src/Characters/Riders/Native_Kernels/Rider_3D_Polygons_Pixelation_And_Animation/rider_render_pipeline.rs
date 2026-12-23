// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RiderCategory {
    PrimaryBabylonFree = 0,
    UncategorizedPreserved = 1,
    BabylonianQuarantined = 2,
}

#[derive(Clone, Copy, Debug)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct Vec2 {
    pub x: f64,
    pub y: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct RenderProjectionInput {
    pub world_point: Vec3,
    pub camera_origin: Vec3,
    pub yaw_rad: f64,
    pub pitch_rad: f64,
    pub focal_length_px: f64,
    pub viewport_center_x: f64,
    pub viewport_center_y: f64,
    pub pixel_grid_size: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct ProjectedPixelPoint {
    pub screen_x: f64,
    pub screen_y: f64,
    pub quantized_x: f64,
    pub quantized_y: f64,
    pub camera_depth: f64,
    pub in_front_of_camera: bool,
}

#[derive(Clone, Copy, Debug)]
pub struct PhilipGeometrySpec {
    pub canonical_id: &'static str,
    pub preserved_category: RiderCategory,
    pub is_babylon_free: bool,
    pub camera_height_offset: f64,
    pub eye_level_offset: f64,
    pub field_of_view_deg: f64,
}

fn quantize_to_pixel_grid(v: f64, grid: f64) -> f64 {
    let g = grid.max(1.0);
    (v / g + 0.5).floor() * g
}

pub fn project_and_pixelate(input: &RenderProjectionInput) -> ProjectedPixelPoint {
    let dx = input.world_point.x - input.camera_origin.x;
    let dy = input.world_point.y - input.camera_origin.y;
    let dz = input.world_point.z - input.camera_origin.z;

    let (sin_y, cos_y) = input.yaw_rad.sin_cos();
    let (sin_p, cos_p) = input.pitch_rad.sin_cos();

    let vx = dx * cos_y - dz * sin_y;
    let vz_yaw = dx * sin_y + dz * cos_y;
    let vy = dy * cos_p - vz_yaw * sin_p;
    let vz = dy * sin_p + vz_yaw * cos_p;

    if vz <= 0.1 {
        return ProjectedPixelPoint {
            screen_x: 0.0,
            screen_y: 0.0,
            quantized_x: 0.0,
            quantized_y: 0.0,
            camera_depth: vz,
            in_front_of_camera: false,
        };
    }

    let f = input.focal_length_px.max(50.0);
    let sx = input.viewport_center_x + (vx / vz) * f;
    let sy = input.viewport_center_y - (vy / vz) * f;
    ProjectedPixelPoint {
        screen_x: sx,
        screen_y: sy,
        quantized_x: quantize_to_pixel_grid(sx, input.pixel_grid_size),
        quantized_y: quantize_to_pixel_grid(sy, input.pixel_grid_size),
        camera_depth: vz,
        in_front_of_camera: true,
    }
}

pub fn polygon_signed_area(vertices: &[Vec2]) -> f64 {
    if vertices.len() < 3 {
        return 0.0;
    }
    let mut twice = 0.0;
    for i in 0..vertices.len() {
        let j = (i + 1) % vertices.len();
        twice += vertices[i].x * vertices[j].y - vertices[j].x * vertices[i].y;
    }
    0.5 * twice
}

pub fn is_ccw_winding(vertices: &[Vec2]) -> bool {
    polygon_signed_area(vertices) > 1e-9
}

pub fn blend_limb_angle_deg(
    base_deg: f64,
    stride_amp_deg: f64,
    phase_rad: f64,
    lean_01: f64,
) -> f64 {
    let l = lean_01.clamp(0.0, 1.0);
    base_deg + stride_amp_deg * phase_rad.sin() + l * 14.0
}

pub fn get_philip_preserved_spec() -> PhilipGeometrySpec {
    PhilipGeometrySpec {
        canonical_id: "philip",
        preserved_category: RiderCategory::UncategorizedPreserved,
        is_babylon_free: false,
        camera_height_offset: 66.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
    }
}
