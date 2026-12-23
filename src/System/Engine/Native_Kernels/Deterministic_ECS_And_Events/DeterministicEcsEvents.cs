// SPDX-License-Identifier: GPL-3.0-or-later
// DeterministicEcsEvents.cs — C# 12 Generational ECS Registry & Event Ring Bus

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Ecs
{
    [Flags]
    public enum ComponentMask : ulong
    {
        None = 0,
        Transform = 1UL << 0,
        Velocity = 1UL << 1,
        Poodle = 1UL << 2,
        Rider = 1UL << 3,
        Collider = 1UL << 4,
        AudioEmitter = 1UL << 5,
        Portal = 1UL << 6,
        Interactable = 1UL << 7,
        HeadStable = 1UL << 8
    }

    public readonly record struct EntityHandle(uint Raw)
    {
        public static readonly EntityHandle Invalid = new(uint.MaxValue);
        public ushort Index => (ushort)(Raw & 0xFFFFu);
        public ushort Generation => (ushort)((Raw >> 16) & 0xFFFFu);
        public static EntityHandle Create(ushort idx, ushort gen) => new(((uint)gen << 16) | idx);
    }

    public struct TransformComponent
    {
        public double LocalX, LocalY, LocalZ, LocalYaw;
        public double WorldX, WorldY, WorldZ, WorldYaw;
        public EntityHandle Parent;
        public bool Dirty;
    }

    public struct VelocityComponent
    {
        public double Vx, Vy, Vz, YawRate;
    }

    public readonly record struct EngineEvent(
        uint SequenceId, ushort EventType, ushort Priority,
        EntityHandle Source, EntityHandle Target,
        double TimestampSec, double PayloadA, double PayloadB);

    public sealed class DeterministicEcsWorld
    {
        public const int MaxEntities = 256;
        private readonly ushort[] _gen = new ushort[MaxEntities];
        private readonly bool[] _alive = new bool[MaxEntities];
        private readonly ComponentMask[] _masks = new ComponentMask[MaxEntities];
        private readonly TransformComponent[] _transforms = new TransformComponent[MaxEntities];
        private readonly VelocityComponent[] _velocities = new VelocityComponent[MaxEntities];
        private readonly Stack<ushort> _free = new(MaxEntities);

        public DeterministicEcsWorld()
        {
            for (int i = MaxEntities - 1; i >= 0; i--)
            {
                _gen[i] = 1;
                _transforms[i].Parent = EntityHandle.Invalid;
                _free.Push((ushort)i);
            }
        }

        public bool IsAlive(EntityHandle h) =>
            h.Raw != uint.MaxValue && h.Index < MaxEntities && _alive[h.Index] && _gen[h.Index] == h.Generation;

        public EntityHandle Spawn(ComponentMask mask)
        {
            if (_free.Count == 0) return EntityHandle.Invalid;
            ushort idx = _free.Pop();
            _alive[idx] = true;
            _masks[idx] = mask;
            _transforms[idx] = new TransformComponent { Parent = EntityHandle.Invalid, Dirty = true };
            _velocities[idx] = default;
            return EntityHandle.Create(idx, _gen[idx]);
        }

        public bool Destroy(EntityHandle h)
        {
            if (!IsAlive(h)) return false;
            ushort idx = h.Index;
            _alive[idx] = false;
            _masks[idx] = ComponentMask.None;
            _gen[idx] = (ushort)(_gen[idx] == ushort.MaxValue ? 1 : _gen[idx] + 1);
            _free.Push(idx);
            for (int i = 0; i < MaxEntities; i++)
            {
                if (_alive[i] && _transforms[i].Parent == h)
                {
                    _transforms[i].Parent = EntityHandle.Invalid;
                    _transforms[i].Dirty = true;
                }
            }
            return true;
        }

        public bool SetLocalTransform(EntityHandle h, double x, double y, double z, double yaw)
        {
            if (!IsAlive(h)) return false;
            ref var t = ref _transforms[h.Index];
            t.LocalX = x; t.LocalY = y; t.LocalZ = z; t.LocalYaw = yaw;
            t.Dirty = true;
            return true;
        }

        public bool SetParent(EntityHandle child, EntityHandle parent)
        {
            if (!IsAlive(child) || child == parent) return false;
            if (parent != EntityHandle.Invalid && !IsAlive(parent)) return false;
            var cur = parent;
            for (int d = 0; d < MaxEntities && cur != EntityHandle.Invalid; d++)
            {
                if (cur == child) return false;
                cur = IsAlive(cur) ? _transforms[cur.Index].Parent : EntityHandle.Invalid;
            }
            _transforms[child.Index].Parent = parent;
            _transforms[child.Index].Dirty = true;
            return true;
        }

        public void PropagateTransforms()
        {
            var resolved = new bool[MaxEntities];
            for (int i = 0; i < MaxEntities; i++)
            {
                if (_alive[i] && (_masks[i] & ComponentMask.Transform) != 0)
                    Resolve(i, resolved, 0);
            }
        }

        private void Resolve(int idx, bool[] resolved, int depth)
        {
            if (resolved[idx] || depth > 16) return;
            ref var t = ref _transforms[idx];
            if (t.Parent == EntityHandle.Invalid || !IsAlive(t.Parent))
            {
                t.WorldX = t.LocalX; t.WorldY = t.LocalY; t.WorldZ = t.LocalZ; t.WorldYaw = t.LocalYaw;
            }
            else
            {
                int pIdx = t.Parent.Index;
                Resolve(pIdx, resolved, depth + 1);
                var p = _transforms[pIdx];
                double c = Math.Cos(p.WorldYaw), s = Math.Sin(p.WorldYaw);
                t.WorldX = p.WorldX + t.LocalX * c - t.LocalY * s;
                t.WorldY = p.WorldY + t.LocalX * s + t.LocalY * c;
                t.WorldZ = p.WorldZ + t.LocalZ;
                t.WorldYaw = p.WorldYaw + t.LocalYaw;
            }
            t.Dirty = false;
            resolved[idx] = true;
        }

        public List<EntityHandle> Query(ComponentMask required, ComponentMask excluded = ComponentMask.None)
        {
            var result = new List<EntityHandle>();
            for (ushort i = 0; i < MaxEntities; i++)
            {
                if (_alive[i] && (_masks[i] & required) == required && (_masks[i] & excluded) == 0)
                    result.Add(EntityHandle.Create(i, _gen[i]));
            }
            return result;
        }
    }
}
