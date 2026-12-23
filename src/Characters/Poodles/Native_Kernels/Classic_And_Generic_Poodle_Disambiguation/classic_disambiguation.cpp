// SPDX-License-Identifier: GPL-3.0-or-later
#include "classic_disambiguation.hpp"

#include <string>

namespace pra::poodles::disambiguation {

namespace {

std::string normalizeAscii(std::string_view in) {
    std::string out;
    out.reserve(in.size());
    for (unsigned char ch : in) {
        if (ch >= 'A' && ch <= 'Z') out.push_back(static_cast<char>(ch + ('a' - 'A')));
        else if (ch == ' ' || ch == '-') out.push_back('_');
        else out.push_back(static_cast<char>(ch));
    }
    return out;
}

} // namespace

PoodleToken ClassicAndGenericDisambiguator::disambiguateSlug(std::string_view slug) noexcept {
    if (slug.empty()) return PoodleToken::Unresolved;
    const auto s = normalizeAscii(slug);
    if (s == "abigay_rose_kone" || s == "abigay") return PoodleToken::AbigayRoseKone;
    if (s == "anninne_amelia_rose_julisus" || s == "anninne_amelia") return PoodleToken::AnninneAmelia;
    if (s == "dymond_daisy_qin_reynolds" || s == "dymond") return PoodleToken::DymondDaisy;
    if (s == "abigail_marigold_kenyatta" || s == "abigail") return PoodleToken::AbigailMarigold;
    if (s == "classic_white_a" || s == "classic_white_poodle") return PoodleToken::ClassicWhiteA;
    if (s == "classic_white_aa") return PoodleToken::ClassicWhiteAA;
    if (s == "generic_small" || s == "small_poodle") return PoodleToken::GenericSmall;
    if (s == "generic_yellow" || s == "yellow_poodle") return PoodleToken::GenericYellow;
    return PoodleToken::Unresolved;
}

IdentityProfile ClassicAndGenericDisambiguator::resolveProfile(PoodleToken token) noexcept {
    switch (token) {
        case PoodleToken::AbigayRoseKone:
            return {token, BarkRoutingRule::BowToggleable, 0xF8F4F0u, 0xE8B4B8u, 0xEEC4A8u, 400.0, 1.040, 43.5, true};
        case PoodleToken::AnninneAmelia:
            return {token, BarkRoutingRule::BowToggleable, 0xEDE0D4u, 0xB83A14u, 0xD2A072u, 400.0, 1.040, 42.0, true};
        case PoodleToken::DymondDaisy:
            return {token, BarkRoutingRule::BowToggleable, 0xF7EDE2u, 0xF2D479u, 0xFED6AAu, 400.0, 1.040, 41.5, true};
        case PoodleToken::AbigailMarigold:
            return {token, BarkRoutingRule::BowToggleable, 0xF3E2BAu, 0xE2A83Cu, 0xFFD5B8u, 300.0, 1.050, 40.5, true};
        case PoodleToken::ClassicWhiteA:
            return {token, BarkRoutingRule::ClassicALocked, 0xFAFAFAu, 0xE0E0E0u, 0xF2C8B0u, 400.0, 1.000, 42.0, false};
        case PoodleToken::ClassicWhiteAA:
            return {token, BarkRoutingRule::ClassicAALocked, 0xF8F8FAu, 0xD8DCE4u, 0xF2C8B0u, 300.0, 1.000, 41.0, false};
        case PoodleToken::GenericSmall:
            return {token, BarkRoutingRule::GenericSynth, 0xE8E4DFu, 0xC8C0B8u, 0xE8BEA6u, 380.0, 1.000, 31.0, false};
        case PoodleToken::GenericYellow:
            return {token, BarkRoutingRule::GenericSynth, 0xF4DA78u, 0xDFB848u, 0xE8BEA6u, 410.0, 1.000, 39.0, false};
        case PoodleToken::Unresolved:
        default:
            return {};
    }
}

bool ClassicAndGenericDisambiguator::classicLockedNonBow(const IdentityProfile& p) noexcept {
    if (p.token == PoodleToken::ClassicWhiteA) {
        return !p.allowBowSynthesis && p.barkRule == BarkRoutingRule::ClassicALocked;
    }
    if (p.token == PoodleToken::ClassicWhiteAA) {
        return !p.allowBowSynthesis && p.barkRule == BarkRoutingRule::ClassicAALocked;
    }
    return true;
}

} // namespace pra::poodles::disambiguation
