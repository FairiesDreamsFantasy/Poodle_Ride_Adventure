/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (C++20)
 */
#include "pra_ai_reg_zero_fallback.hpp"

#include <array>
#include <bit>
#include <cmath>

namespace pra::ai::registry {

namespace {

constexpr std::uint64_t fnv_mix(std::uint64_t h, std::uint64_t v) noexcept {
    return (h ^ v) * 1099511628211ULL;
}

}  // namespace

std::optional<CharacterProfile> ZeroFallbackRegistry::lookup(CharacterId id) noexcept {
    switch (id) {
        case CharacterId::Abigay:
            return CharacterProfile{
                id, Lineage::CraftedPrimary, NoseStandard::WarmDry,
                0.5125, 1.040, 400.0, 150.0, 300.0, 1.000, 38.0,
                true, true, true, true, false, true, BarkRoute::ClassicA
            };
        case CharacterId::AnninneAmelia:
            return CharacterProfile{
                id, Lineage::CraftedPrimary, NoseStandard::WarmDry,
                0.5000, 1.040, 400.0, 120.0, 250.0, 1.065, 45.0,
                true, true, true, true, false, true, BarkRoute::ClassicA
            };
        case CharacterId::Dymond:
            return CharacterProfile{
                id, Lineage::CraftedPrimary, NoseStandard::WarmDry,
                0.5000, 1.040, 400.0, 150.0, 300.0, 0.940, 40.0,
                true, true, true, true, false, true, BarkRoute::ClassicAA
            };
        case CharacterId::Abigail:
            return CharacterProfile{
                id, Lineage::CraftedAlly, NoseStandard::WarmDry,
                0.5000, 1.050, 300.0, 150.0, 300.0, 1.115, 42.0,
                true, true, true, true, false, true, BarkRoute::ClassicA
            };
        case CharacterId::ClassicWhiteA:
            return CharacterProfile{
                id, Lineage::ClassicWhite, NoseStandard::WarmDry,
                0.5000, 1.000, 400.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute::ClassicA
            };
        case CharacterId::ClassicWhiteAA:
            return CharacterProfile{
                id, Lineage::ClassicWhite, NoseStandard::WarmDry,
                0.5000, 1.000, 300.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute::ClassicAA
            };
        case CharacterId::OlgaOlivia:
            return CharacterProfile{
                id, Lineage::Babylonian, NoseStandard::ColdWet,
                0.0, 0.720, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute::Babylonian
            };
        case CharacterId::Priscilla:
            return CharacterProfile{
                id, Lineage::Babylonian, NoseStandard::None,
                0.0, 0.650, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute::Babylonian
            };
        case CharacterId::None:
        default:
            return std::nullopt;
    }
}

BarkResolution ZeroFallbackRegistry::resolve_bark(CharacterId id, BarkPreference pref) noexcept {
    const auto prof = lookup(id);
    if (!prof.has_value()) {
        return BarkResolution{};
    }
    if (prof->is_babylonian) {
        return BarkResolution{true, BarkRoute::Babylonian, 0.0, 0.0, 0.0, true};
    }
    if (prof->lineage == Lineage::ClassicWhite) {
        return BarkResolution{
            true, prof->classic_bark_route, prof->bow_pitch_scale,
            prof->echo_delay_1_ms, prof->echo_delay_2_ms, false
        };
    }
    const BarkRoute route = (pref == BarkPreference::Classic) ? prof->classic_bark_route : BarkRoute::Bow;
    return BarkResolution{
        true, route, prof->bow_pitch_scale,
        prof->echo_delay_1_ms, prof->echo_delay_2_ms, false
    };
}

bool ZeroFallbackRegistry::can_use_crafted_jump(CharacterId id) noexcept {
    const auto prof = lookup(id);
    return prof.has_value() && prof->uses_crafted_jump && !prof->is_babylonian;
}

bool ZeroFallbackRegistry::can_use_elegant_gallop(CharacterId id) noexcept {
    const auto prof = lookup(id);
    return prof.has_value() && prof->uses_elegant_gallop && prof->uses_16_unit_step && !prof->is_babylonian;
}

bool ZeroFallbackRegistry::validate_sky_ramp_width(double width_feet) noexcept {
    return std::abs(width_feet - 19.5) <= 1e-6;
}

bool ZeroFallbackRegistry::validate_abigay_yip_gain(double gain) noexcept {
    return std::abs(gain - 0.5125) <= 1e-6;
}

bool ZeroFallbackRegistry::validate_petting_gain(CharacterId id, double gain) noexcept {
    const auto prof = lookup(id);
    return prof.has_value() && std::abs(gain - prof->petting_gain) <= 1e-6;
}

std::uint64_t ZeroFallbackRegistry::checksum(const CharacterProfile& p) noexcept {
    std::uint64_t h = 14695981039346656037ULL;
    h = fnv_mix(h, static_cast<std::uint64_t>(p.char_id));
    h = fnv_mix(h, static_cast<std::uint64_t>(p.lineage));
    h = fnv_mix(h, static_cast<std::uint64_t>(p.nose_standard));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.main_yip_gain));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.petting_gain));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.gallop_step_ms));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.echo_delay_1_ms));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.echo_delay_2_ms));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.bow_pitch_scale));
    h = fnv_mix(h, std::bit_cast<std::uint64_t>(p.tail_angle_deg));
    h = fnv_mix(h, p.uses_crafted_jump ? 1ULL : 0ULL);
    h = fnv_mix(h, p.is_babylonian ? 1ULL : 0ULL);
    return h;
}

RegistryAuditReport ZeroFallbackRegistry::audit_all() noexcept {
    RegistryAuditReport report{};
    report.all_invariants_valid = true;
    report.scientific_checksum = 14695981039346656037ULL;

    constexpr std::array<CharacterId, 8> roster = {
        CharacterId::Abigay, CharacterId::AnninneAmelia,
        CharacterId::Dymond, CharacterId::Abigail,
        CharacterId::ClassicWhiteA, CharacterId::ClassicWhiteAA,
        CharacterId::OlgaOlivia, CharacterId::Priscilla
    };

    for (CharacterId id : roster) {
        const auto prof = lookup(id);
        if (!prof.has_value()) {
            report.all_invariants_valid = false;
            continue;
        }
        report.scientific_checksum = fnv_mix(report.scientific_checksum, checksum(*prof));
        if (prof->lineage == Lineage::CraftedPrimary || prof->lineage == Lineage::CraftedAlly) {
            ++report.crafted_count;
            if (prof->nose_standard != NoseStandard::WarmDry || !prof->head_locked_to_poodle || !prof->allows_bow_bark) {
                report.all_invariants_valid = false;
            }
        } else if (prof->lineage == Lineage::ClassicWhite) {
            ++report.classic_count;
            const auto br = resolve_bark(id, BarkPreference::DefaultBow);
            if (prof->allows_bow_bark || br.route == BarkRoute::Bow) {
                report.all_invariants_valid = false;
            }
        } else if (prof->lineage == Lineage::Babylonian) {
            ++report.babylonian_count;
            if (prof->uses_crafted_jump || prof->uses_elegant_gallop || prof->uses_16_unit_step || prof->allows_bow_bark) {
                report.all_invariants_valid = false;
            }
        }
    }
    if (lookup(CharacterId::None).has_value()) {
        report.all_invariants_valid = false;
    }
    return report;
}

}  // namespace pra::ai::registry
