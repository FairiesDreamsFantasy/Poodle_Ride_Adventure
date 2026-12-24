/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file hardware_virt_boot_verifier.h
 * @brief Ultra-scientific BIOS/Firmware boot sequence verifier, CPU/RAM
 *        hardware virtualization resource modeler, iPadOS Jetsam memory guard,
 *        and Zero-Fallback character disambiguation auditor.
 */

#ifndef PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_H
#define PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BOOT_STAGE_FIRMWARE_INIT    (1u << 0)
#define PRA_BOOT_STAGE_CPU_VIRT_ACTIVE  (1u << 1)
#define PRA_BOOT_STAGE_RAM_TOOL_READY   (1u << 2)
#define PRA_BOOT_STAGE_AUDIO_GUARD_OK   (1u << 3)
#define PRA_BOOT_STAGE_REGISTRY_VERIFIED (1u << 4)
#define PRA_BOOT_STAGE_HUD_ABOVE_CANVAS (1u << 5)
#define PRA_BOOT_STAGE_LEVEL0_LOCKED    (1u << 6)
#define PRA_BOOT_ALL_STAGES_MASK        0x7Fu

#define PRA_CHAR_ID_ABIGAY              1u
#define PRA_CHAR_ID_ANNINNE_AMELIA      2u
#define PRA_CHAR_ID_DYMOND              3u
#define PRA_CHAR_ID_ABIGAIL             4u
#define PRA_CHAR_ID_CLASSIC_WHITE       5u
#define PRA_CHAR_ID_OLGA_OLIVIA         90u
#define PRA_CHAR_ID_PRISCILLA           91u

#define PRA_BARK_ROUTE_MODERN_BOW       1u
#define PRA_BARK_ROUTE_CLASSIC_A        2u
#define PRA_BARK_ROUTE_BABYLONIAN_NOISE 9u
#define PRA_BARK_ROUTE_FORBIDDEN_FALLBACK 0u

#define PRA_NOSE_WARM_DRY               1u
#define PRA_NOSE_COLD_WET               2u

#define PRA_MEM_TIER_DESKTOP_FULL       0u
#define PRA_MEM_TIER_TABLET_BALANCED    1u
#define PRA_MEM_TIER_IPADOS_CONSERVATIVE 2u
#define PRA_MEM_TIER_CRITICAL_GUARD     3u

#define PRA_BOOT_ERR_OK                 0
#define PRA_BOOT_ERR_INVALID_ARG        (-1)
#define PRA_BOOT_ERR_FALLBACK_FORBIDDEN (-2)
#define PRA_BOOT_ERR_INVARIANT_FAILED   (-3)

typedef struct PraHardwareProfile {
    uint32_t logical_cpus;
    double   device_ram_mb;
    double   used_heap_mb;
    int32_t  is_ipados_or_ios;
    int32_t  hud_above_canvas;
    int32_t  level0_is_rasta_manor;
} PraHardwareProfile;

typedef struct PraVirtualizationBudget {
    uint32_t memory_tier;
    uint32_t max_audio_voices;
    uint32_t max_tts_stagger_ms;
    double   max_canvas_megapixels;
    double   cpu_frame_budget_ms;
    int32_t  cpu_virt_enabled;
    int32_t  ram_tool_enabled;
    uint32_t verified_stages_mask;
} PraVirtualizationBudget;

typedef struct PraDisambiguationRecord {
    uint32_t character_id;
    uint32_t default_bark_route;
    uint32_t nose_standard;
    uint32_t gallop_period_ms; /* 400=Std A, 300=Std AA, 0=non-gallop/Babylonian */
    double   petting_gain;     /* 1.040 or 1.050 for crafted; 0.0 for Babylonian */
    int32_t  uses_crafted_jump;
    int32_t  head_stability_locked;
} PraDisambiguationRecord;

int32_t pra_boot_execute_scientific_sequence(const PraHardwareProfile *hw,
                                             PraVirtualizationBudget *out_budget);

int32_t pra_boot_disambiguate_character(uint32_t character_id,
                                        PraDisambiguationRecord *out_rec);

int32_t pra_boot_verify_zero_fallback_audit(void);

double  pra_boot_estimate_canvas_ram_mb(double width_px,
                                        double height_px,
                                        double dpr,
                                        uint32_t buffer_count);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_HARDWARE_VIRT_BOOT_VERIFIER_H */
