// SPDX-License-Identifier: GPL-3.0-or-later
// DeterministicEcsWorld.swift — Swift generational ECS & hierarchy propagator

import Foundation

public struct EntityHandle: Equatable, Hashable {
    public let index: UInt16
    public let generation: UInt16
}

public struct TransformComponent {
    public var localX: Double = 0
    public var localY: Double = 0
    public var localZ: Double = 0
    public var localYaw: Double = 0
    public var worldX: Double = 0
    public var worldY: Double = 0
    public var worldZ: Double = 0
    public var worldYaw: Double = 0
    public var parent: EntityHandle? = nil
}

public final class DeterministicEcsWorld {
    public static let maxEntities = 256
    public static let compTransform: UInt64 = 1 << 0
    public static let compVelocity: UInt64 = 1 << 1
    public static let compPoodle: UInt64 = 1 << 2
    public static let compRider: UInt64 = 1 << 3

    private var generations: [UInt16]
    private var alive: [Bool]
    private var masks: [UInt64]
    private var transforms: [TransformComponent]
    private var freeList: [UInt16]

    public init() {
        self.generations = Array(repeating: 1, count: Self.maxEntities)
        self.alive = Array(repeating: false, count: Self.maxEntities)
        self.masks = Array(repeating: 0, count: Self.maxEntities)
        self.transforms = Array(repeating: TransformComponent(), count: Self.maxEntities)
        self.freeList = (0..<Self.maxEntities).reversed().map { UInt16($0) }
    }

    public func isAlive(_ h: EntityHandle) -> Bool {
        let i = Int(h.index)
        return i < Self.maxEntities && alive[i] && generations[i] == h.generation
    }

    public func spawn(mask: UInt64 = DeterministicEcsWorld.compTransform) -> EntityHandle? {
        guard let idx = freeList.popLast() else { return nil }
        let i = Int(idx)
        alive[i] = true
        masks[i] = mask
        transforms[i] = TransformComponent()
        return EntityHandle(index: idx, generation: generations[i])
    }

    public func destroy(_ h: EntityHandle) -> Bool {
        guard isAlive(h) else { return false }
        let i = Int(h.index)
        alive[i] = false
        masks[i] = 0
        generations[i] = generations[i] == UInt16.max ? 1 : generations[i] + 1
        freeList.append(h.index)
        for k in 0..<Self.maxEntities where alive[k] && transforms[k].parent == h {
            transforms[k].parent = nil
        }
        return true
    }

    public func propagateTransforms() {
        var resolved = Array(repeating: false, count: Self.maxEntities)
        func resolve(_ idx: Int, _ depth: Int) {
            if resolved[idx] || depth > 16 { return }
            if let p = transforms[idx].parent, isAlive(p) {
                let pi = Int(p.index)
                resolve(pi, depth + 1)
                let pt = transforms[pi]
                let c = cos(pt.worldYaw), s = sin(pt.worldYaw)
                transforms[idx].worldX = pt.worldX + transforms[idx].localX * c - transforms[idx].localY * s
                transforms[idx].worldY = pt.worldY + transforms[idx].localX * s + transforms[idx].localY * c
                transforms[idx].worldZ = pt.worldZ + transforms[idx].localZ
                transforms[idx].worldYaw = pt.worldYaw + transforms[idx].localYaw
            } else {
                transforms[idx].worldX = transforms[idx].localX
                transforms[idx].worldY = transforms[idx].localY
                transforms[idx].worldZ = transforms[idx].localZ
                transforms[idx].worldYaw = transforms[idx].localYaw
            }
            resolved[idx] = true
        }
        for i in 0..<Self.maxEntities where alive[i] && (masks[i] & Self.compTransform) != 0 {
            resolve(i, 0)
        }
    }
}
