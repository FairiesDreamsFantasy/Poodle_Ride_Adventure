// SPDX-License-Identifier: GPL-3.0-or-later
// EconomyLedger.swift — Swift double-entry ledger with FNV-1a 64-bit digest

import Foundation

public final class EconomyLedger {
    private static let fnvOffset64: UInt64 = 14695981039346656037
    private static let fnvPrime64: UInt64 = 1099511628211

    private let startingCoins: Int64
    public private(set) var balanceCoins: Int64
    public private(set) var lifetimeEarned: Int64 = 0
    public private(set) var lifetimeSpent: Int64 = 0
    private var nextTxId: UInt64 = 1
    public private(set) var rollingDigest: UInt64

    public init(startingCoins: Int64 = 0) {
        self.startingCoins = max(0, startingCoins)
        self.balanceCoins = self.startingCoins
        self.rollingDigest = Self.mix(Self.fnvOffset64, UInt64(bitPattern: self.startingCoins))
    }

    private static func mix(_ hash: UInt64, _ val: UInt64) -> UInt64 {
        var h = hash
        for i in 0..<8 {
            h ^= (val >> (i * 8)) & 0xFF
            h = h &* fnvPrime64
        }
        return h
    }

    @discardableResult
    public func credit(_ amount: Int64, reasonCode: UInt32, itemId: UInt32 = 0) -> Bool {
        guard amount > 0 else { return false }
        let (nb, ov1) = balanceCoins.addingReportingOverflow(amount)
        let (ne, ov2) = lifetimeEarned.addingReportingOverflow(amount)
        guard !ov1 && !ov2 else { return false }
        balanceCoins = nb
        lifetimeEarned = ne
        record(delta: amount, reasonCode: reasonCode, itemId: itemId)
        return true
    }

    @discardableResult
    public func debit(_ amount: Int64, reasonCode: UInt32, itemId: UInt32 = 0) -> Bool {
        guard amount > 0, balanceCoins >= amount else { return false }
        balanceCoins -= amount
        lifetimeSpent += amount
        record(delta: -amount, reasonCode: reasonCode, itemId: itemId)
        return true
    }

    public func verifyInvariant() -> Bool {
        balanceCoins >= 0 && balanceCoins == startingCoins + lifetimeEarned - lifetimeSpent
    }

    private func record(delta: Int64, reasonCode: UInt32, itemId: UInt32) {
        var d = Self.mix(rollingDigest, nextTxId)
        nextTxId += 1
        d = Self.mix(d, UInt64(bitPattern: delta))
        d = Self.mix(d, UInt64(bitPattern: balanceCoins))
        rollingDigest = Self.mix(d, (UInt64(reasonCode) << 32) | UInt64(itemId))
    }
}
