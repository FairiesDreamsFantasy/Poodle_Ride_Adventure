/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_MASTER_BOOT_VALIDATOR_H
#define PRA_PDL_MASTER_BOOT_VALIDATOR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_BOOT_START_LEVEL       0u
#define PRA_PDL_BOOT_NIGHT_START_HOUR  16u
#define PRA_PDL_BOOT_NIGHT_END_HOUR    3u
#define PRA_PDL_BOOT_MIN_RAM_MB        256u

typedef struct PraPdlBootProbe {
    uint32_t logical_cpu_count;
    uint32_t browser_ram_mb;
    uint32_t starting_level_id;
    uint32_t local_hour_24;
    double hud_bottom_px;
    double canvas_top_px;
    bool bios_virtualization_enabled;
    bool disambiguation_zero_fallback;
} PraPdlBootProbe;

typedef struct PraPdlBootVerdict {
    bool boot_ready;
    bool night_mode_wellness_active;
    bool hud_above_canvas_valid;
    bool starting_level_valid;
    uint32_t allocated_arena_pages_64k;
    uint32_t error_code;
} PraPdlBootVerdict;

bool pra_pdl_boot_is_night_wellness_hour(uint32_t hour_24);
PraPdlBootVerdict pra_pdl_boot_validate(const PraPdlBootProbe *probe);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_MASTER_BOOT_VALIDATOR_H */
