// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (Go)

package statecodec

import (
	"encoding/binary"
	"math"
)

const (
	StateMagic    uint32 = 0x32415250
	SchemaVersion uint32 = 2
)

type StateSnapshot struct {
	Tick                               uint64
	AreaID, PoodleID, RiderID, GaitMode int32
	XFt, YFt, ZFt                      float64
	Flags, ChecksumCrc32c              uint32
}

func Crc32c(data []byte) uint32 {
	crc := uint32(0xFFFFFFFF)
	for _, b := range data {
		crc ^= uint32(b)
		for i := 0; i < 8; i++ {
			if (crc & 1) != 0 {
				crc = (crc >> 1) ^ 0x82F63B78
			} else {
				crc >>= 1
			}
		}
	}
	return ^crc
}

func Fnv1a64(data []byte) uint64 {
	h := uint64(14695981039346656037)
	for _, b := range data {
		h ^= uint64(b)
		h *= 1099511628211
	}
	return h
}

func EncodeSnapshot(s StateSnapshot) [64]byte {
	var out [64]byte
	binary.LittleEndian.PutUint32(out[0:4], StateMagic)
	binary.LittleEndian.PutUint32(out[4:8], SchemaVersion)
	binary.LittleEndian.PutUint64(out[8:16], s.Tick)
	binary.LittleEndian.PutUint32(out[16:20], uint32(s.AreaID))
	binary.LittleEndian.PutUint32(out[20:24], uint32(s.PoodleID))
	binary.LittleEndian.PutUint32(out[24:28], uint32(s.RiderID))
	binary.LittleEndian.PutUint32(out[28:32], uint32(s.GaitMode))
	binary.LittleEndian.PutUint64(out[32:40], math.Float64bits(s.XFt))
	binary.LittleEndian.PutUint64(out[40:48], math.Float64bits(s.YFt))
	binary.LittleEndian.PutUint64(out[48:56], math.Float64bits(s.ZFt))
	binary.LittleEndian.PutUint32(out[56:60], s.Flags)
	binary.LittleEndian.PutUint32(out[60:64], Crc32c(out[0:60]))
	return out
}

func DecodeSnapshot(buf []byte) (StateSnapshot, bool) {
	if len(buf) < 64 {
		return StateSnapshot{}, false
	}
	if binary.LittleEndian.Uint32(buf[0:4]) != StateMagic || binary.LittleEndian.Uint32(buf[4:8]) != SchemaVersion {
		return StateSnapshot{}, false
	}
	stored := binary.LittleEndian.Uint32(buf[60:64])
	if stored != Crc32c(buf[0:60]) {
		return StateSnapshot{}, false
	}
	return StateSnapshot{
		Tick:           binary.LittleEndian.Uint64(buf[8:16]),
		AreaID:         int32(binary.LittleEndian.Uint32(buf[16:20])),
		PoodleID:       int32(binary.LittleEndian.Uint32(buf[20:24])),
		RiderID:        int32(binary.LittleEndian.Uint32(buf[24:28])),
		GaitMode:       int32(binary.LittleEndian.Uint32(buf[28:32])),
		XFt:            math.Float64frombits(binary.LittleEndian.Uint64(buf[32:40])),
		YFt:            math.Float64frombits(binary.LittleEndian.Uint64(buf[40:48])),
		ZFt:            math.Float64frombits(binary.LittleEndian.Uint64(buf[48:56])),
		Flags:          binary.LittleEndian.Uint32(buf[56:60]),
		ChecksumCrc32c: stored,
	}, true
}
