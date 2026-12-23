// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.economy;

/**
 * Double-entry coin economy ledger with rolling FNV-1a 64-bit integrity digest.
 */
public final class EconomyLedger {
    private static final long FNV_OFFSET_64 = 0xcbf29ce484222325L;
    private static final long FNV_PRIME_64 = 0x100000001b3L;

    private final long startingCoins;
    private long balanceCoins;
    private long lifetimeEarned;
    private long lifetimeSpent;
    private long nextTxId = 1L;
    private long rollingDigest;

    public EconomyLedger(long startingCoins) {
        this.startingCoins = Math.max(0L, startingCoins);
        this.balanceCoins = this.startingCoins;
        this.rollingDigest = fnv64Mix(FNV_OFFSET_64, this.startingCoins);
    }

    private static long fnv64Mix(long h, long v) {
        for (int i = 0; i < 8; i++) {
            h ^= (v >>> (i * 8)) & 0xFFL;
            h *= FNV_PRIME_64;
        }
        return h;
    }

    public boolean credit(long amount, int reasonCode, int itemId) {
        if (amount <= 0L || balanceCoins > Long.MAX_VALUE - amount) return false;
        balanceCoins += amount;
        lifetimeEarned += amount;
        record(amount, reasonCode, itemId);
        return true;
    }

    public boolean debit(long amount, int reasonCode, int itemId) {
        if (amount <= 0L || balanceCoins < amount) return false;
        balanceCoins -= amount;
        lifetimeSpent += amount;
        record(-amount, reasonCode, itemId);
        return true;
    }

    public boolean verifyInvariant() {
        return balanceCoins >= 0L && balanceCoins == (startingCoins + lifetimeEarned - lifetimeSpent);
    }

    public long getBalanceCoins() { return balanceCoins; }
    public long getRollingDigest() { return rollingDigest; }

    private void record(long delta, int reasonCode, int itemId) {
        long d = fnv64Mix(rollingDigest, nextTxId++);
        d = fnv64Mix(d, delta);
        d = fnv64Mix(d, balanceCoins);
        rollingDigest = fnv64Mix(d, ((reasonCode & 0xFFFFFFFFL) << 32) | (itemId & 0xFFFFFFFFL));
    }
}
