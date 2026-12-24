/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "master_boot_validator.h"

bool pra_pdl_boot_is_night_wellness_hour(uint32_t hour_24) {
    uint32_t h = hour_24 % 24u;
    /* Night Mode wellness schedule enabled strictly from 16:00 through 03:00 */
    return (h >= PRA_PDL_BOOT_NIGHT_START_HOUR) || (h <= PRA_PDL_BOOT_NIGHT_END_HOUR);
}

PraPdlBootVerdict pra_pdl_boot_validate(const PraPdlBootProbe *probe) {
    PraPdlBootVerdict v = {false, false, false, false, 0u, 0u};
    if (!probe) {
        v.error_code = 1u;
        return v;
    }

    v.night_mode_wellness_active = pra_pdl_boot_is_night_wellness_hour(probe->local_hour_24);
    v.hud_above_canvas_valid = probe->hud_bottom_px <= probe->canvas_top_px + 1e-9;
    v.starting_level_valid = (probe->starting_level_id == PRA_PDL_BOOT_START_LEVEL);

    uint32_t clamped_ram = (probe->browser_ram_mb < PRA_PDL_BOOT_MIN_RAM_MB)
        ? PRA_PDL_BOOT_MIN_RAM_MB
        : (probe->browser_ram_mb > 4096u ? 4096u : probe->browser_ram_mb);
    /* Reserve 6.25% of budgeted RAM into 64 KiB WebAssembly linear pages */
    v.allocated_arena_pages_64k = clamped_ram;

    uint32_t err = 0u;
    if (probe->logical_cpu_count < 1u || !probe->bios_virtualization_enabled) err |= (1u << 0);
    if (!v.hud_above_canvas_valid) err |= (1u << 1);
    if (!v.starting_level_valid) err |= (1u << 2);
    if (!probe->disambiguation_zero_fallback) err |= (1u << 3);

    v.error_code = err;
    v.boot_ready = (err == 0u);
    return v;
}
