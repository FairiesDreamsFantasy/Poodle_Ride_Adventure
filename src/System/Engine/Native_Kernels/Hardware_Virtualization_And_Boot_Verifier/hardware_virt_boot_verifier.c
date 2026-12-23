/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file hardware_virt_boot_verifier.c
 * @brief Deterministic C11 scientific boot verifier, iPadOS Jetsam RAM guard,
 *        and Zero-Fallback character disambiguation auditor.
 */

#include "hardware_virt_boot_verifier.h"
#include <string.h>

int32_t pra_boot_disambiguate_character(uint32_t character_id,
                                        PraDisambiguationRecord *out_rec) {
    if (!out_rec) {
        return PRA_BOOT_ERR_INVALID_ARG;
    }
    memset(out_rec, 0, sizeof(*out_rec));
    out_rec->character_id = character_id;

    switch (character_id) {
        case PRA_CHAR_ID_ABIGAY:
            out_rec->default_bark_route = PRA_BARK_ROUTE_MODERN_BOW;
            out_rec->nose_standard = PRA_NOSE_WARM_DRY;
            out_rec->gallop_period_ms = 400u;
            out_rec->petting_gain = 1.040;
            out_rec->uses_crafted_jump = 1;
            out_rec->head_stability_locked = 1;
            return PRA_BOOT_ERR_OK;

        case PRA_CHAR_ID_ANNINNE_AMELIA:
            out_rec->default_bark_route = PRA_BARK_ROUTE_MODERN_BOW;
            out_rec->nose_standard = PRA_NOSE_WARM_DRY;
            out_rec->gallop_period_ms = 400u;
            out_rec->petting_gain = 1.040;
            out_rec->uses_crafted_jump = 1;
            out_rec->head_stability_locked = 1;
            return PRA_BOOT_ERR_OK;

        case PRA_CHAR_ID_DYMOND:
            out_rec->default_bark_route = PRA_BARK_ROUTE_MODERN_BOW;
            out_rec->nose_standard = PRA_NOSE_WARM_DRY;
            out_rec->gallop_period_ms = 400u;
            out_rec->petting_gain = 1.040;
            out_rec->uses_crafted_jump = 1;
            out_rec->head_stability_locked = 1;
            return PRA_BOOT_ERR_OK;

        case PRA_CHAR_ID_ABIGAIL:
            out_rec->default_bark_route = PRA_BARK_ROUTE_MODERN_BOW;
            out_rec->nose_standard = PRA_NOSE_WARM_DRY;
            out_rec->gallop_period_ms = 300u; /* Standardization "AA" */
            out_rec->petting_gain = 1.050;    /* 5% louder standardized */
            out_rec->uses_crafted_jump = 1;
            out_rec->head_stability_locked = 1;
            return PRA_BOOT_ERR_OK;

        case PRA_CHAR_ID_CLASSIC_WHITE:
            /* Classic white poodles MUST route to Classic_A, never modern BOW */
            out_rec->default_bark_route = PRA_BARK_ROUTE_CLASSIC_A;
            out_rec->nose_standard = PRA_NOSE_WARM_DRY;
            out_rec->gallop_period_ms = 400u;
            out_rec->petting_gain = 1.040;
            out_rec->uses_crafted_jump = 1;
            out_rec->head_stability_locked = 1;
            return PRA_BOOT_ERR_OK;

        case PRA_CHAR_ID_OLGA_OLIVIA:
        case PRA_CHAR_ID_PRISCILLA:
            /* Babylonian characters share ZERO gallop, bark, or jump architecture with crafted poodles */
            out_rec->default_bark_route = PRA_BARK_ROUTE_BABYLONIAN_NOISE;
            out_rec->nose_standard = PRA_NOSE_COLD_WET; /* Standardization "C" */
            out_rec->gallop_period_ms = 0u;
            out_rec->petting_gain = 0.0;
            out_rec->uses_crafted_jump = 0;
            out_rec->head_stability_locked = 0;
            return PRA_BOOT_ERR_OK;

        default:
            /* Zero-Fallback Policy: unknown IDs are rejected rather than mapped to a generic fallback */
            out_rec->default_bark_route = PRA_BARK_ROUTE_FORBIDDEN_FALLBACK;
            return PRA_BOOT_ERR_FALLBACK_FORBIDDEN;
    }
}

int32_t pra_boot_verify_zero_fallback_audit(void) {
    static const uint32_t KNOWN_IDS[7] = {
        PRA_CHAR_ID_ABIGAY,
        PRA_CHAR_ID_ANNINNE_AMELIA,
        PRA_CHAR_ID_DYMOND,
        PRA_CHAR_ID_ABIGAIL,
        PRA_CHAR_ID_CLASSIC_WHITE,
        PRA_CHAR_ID_OLGA_OLIVIA,
        PRA_CHAR_ID_PRISCILLA
    };
    for (int i = 0; i < 7; ++i) {
        PraDisambiguationRecord rec;
        if (pra_boot_disambiguate_character(KNOWN_IDS[i], &rec) != PRA_BOOT_ERR_OK) {
            return 0;
        }
        if (rec.default_bark_route == PRA_BARK_ROUTE_FORBIDDEN_FALLBACK) {
            return 0;
        }
    }
    PraDisambiguationRecord unknown;
    if (pra_boot_disambiguate_character(9999u, &unknown) != PRA_BOOT_ERR_FALLBACK_FORBIDDEN) {
        return 0;
    }
    return 1;
}

int32_t pra_boot_execute_scientific_sequence(const PraHardwareProfile *hw,
                                             PraVirtualizationBudget *out_budget) {
    if (!hw || !out_budget) {
        return PRA_BOOT_ERR_INVALID_ARG;
    }
    memset(out_budget, 0, sizeof(*out_budget));

    uint32_t stages = PRA_BOOT_STAGE_FIRMWARE_INIT;
    out_budget->cpu_virt_enabled = 1;
    out_budget->ram_tool_enabled = 1;
    stages |= PRA_BOOT_STAGE_CPU_VIRT_ACTIVE | PRA_BOOT_STAGE_RAM_TOOL_READY;

    double usage_ratio = (hw->device_ram_mb > 1.0) ? (hw->used_heap_mb / hw->device_ram_mb) : 0.85;
    if (usage_ratio > 0.80) {
        out_budget->memory_tier = PRA_MEM_TIER_CRITICAL_GUARD;
        out_budget->max_audio_voices = 8u;
        out_budget->max_tts_stagger_ms = 220u;
        out_budget->max_canvas_megapixels = 1.0;
        out_budget->cpu_frame_budget_ms = 12.0;
    } else if (hw->is_ipados_or_ios || hw->device_ram_mb <= 4096.0) {
        out_budget->memory_tier = PRA_MEM_TIER_IPADOS_CONSERVATIVE;
        out_budget->max_audio_voices = 12u;
        out_budget->max_tts_stagger_ms = 180u;
        out_budget->max_canvas_megapixels = 1.45;
        out_budget->cpu_frame_budget_ms = 14.0;
    } else if (hw->logical_cpus <= 2u || hw->device_ram_mb <= 6144.0) {
        out_budget->memory_tier = PRA_MEM_TIER_TABLET_BALANCED;
        out_budget->max_audio_voices = 20u;
        out_budget->max_tts_stagger_ms = 120u;
        out_budget->max_canvas_megapixels = 2.2;
        out_budget->cpu_frame_budget_ms = 15.5;
    } else {
        out_budget->memory_tier = PRA_MEM_TIER_DESKTOP_FULL;
        out_budget->max_audio_voices = 32u;
        out_budget->max_tts_stagger_ms = 60u;
        out_budget->max_canvas_megapixels = 4.0;
        out_budget->cpu_frame_budget_ms = 16.666;
    }

    stages |= PRA_BOOT_STAGE_AUDIO_GUARD_OK;

    if (pra_boot_verify_zero_fallback_audit()) {
        stages |= PRA_BOOT_STAGE_REGISTRY_VERIFIED;
    }
    if (hw->hud_above_canvas) {
        stages |= PRA_BOOT_STAGE_HUD_ABOVE_CANVAS;
    }
    if (hw->level0_is_rasta_manor) {
        stages |= PRA_BOOT_STAGE_LEVEL0_LOCKED;
    }

    out_budget->verified_stages_mask = stages;
    return (stages == PRA_BOOT_ALL_STAGES_MASK) ? PRA_BOOT_ERR_OK : PRA_BOOT_ERR_INVARIANT_FAILED;
}

double pra_boot_estimate_canvas_ram_mb(double width_px,
                                       double height_px,
                                       double dpr,
                                       uint32_t buffer_count) {
    if (width_px <= 0.0 || height_px <= 0.0 || dpr <= 0.0 || buffer_count == 0u) {
        return 0.0;
    }
    double bytes = (width_px * dpr) * (height_px * dpr) * 4.0 * (double)buffer_count;
    return bytes / (1024.0 * 1024.0);
}
