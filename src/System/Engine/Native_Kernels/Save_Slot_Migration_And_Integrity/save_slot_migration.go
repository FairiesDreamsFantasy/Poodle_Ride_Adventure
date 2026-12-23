// SPDX-License-Identifier: GPL-3.0-or-later
package savemigration

import (
	"encoding/binary"
	"math"
)

const (
	SaveMagic       uint32 = 0x53415250
	SchemaV1        uint32 = 1
	SchemaV3        uint32 = 3
	Level0UnlockBit uint64 = 1
)

type BarkRoute uint8

const (
	BarkRouteBowCrafted         BarkRoute = 0
	BarkRouteClassicA           BarkRoute = 1
	BarkRouteClassicAA          BarkRoute = 2
	BarkRouteBabylonianIsolated BarkRoute = 3
)

type StorybookTheme uint8

const (
	ThemeWhite StorybookTheme = 0
	ThemeCream StorybookTheme = 1
	ThemeNight StorybookTheme = 2
)

type SaveEnvelopeV1 struct {
	Magic             uint32
	Version           uint32
	Revision          uint32
	RiderID           uint32
	PoodleID          uint32
	AreaID            uint32
	Coins             int32
	PosX              float64
	PosY              float64
	FacingDeg         float64
	PreferClassicBark bool
	CRC32C            uint32
}

type SaveEnvelopeV3 struct {
	Magic                uint32
	Version              uint32
	Revision             uint32
	RiderID              uint32
	PoodleID             uint32
	PreStorybookPoodleID uint32
	AreaID               uint32
	Coins                int32
	PosX                 float64
	PosY                 float64
	FacingDeg            float64
	BarkRoute            BarkRoute
	PreferClassicBark    bool
	StorybookTheme       StorybookTheme
	AutoNightWellness    bool
	TouchDeckExpanded    bool
	HasSavedReturnPoodle bool
	UnlockedAreasMask    uint64
	CRC32C               uint32
}

type PingPongChoice struct {
	ActiveSlot     int
	NextWriteSlot  int
	ChosenRevision uint32
	SlotAValid     bool
	SlotBValid     bool
}

func CRC32C(data []byte) uint32 {
	crc := uint32(0xFFFFFFFF)
	for _, b := range data {
		crc ^= uint32(b)
		for bit := 0; bit < 8; bit++ {
			if (crc & 1) != 0 {
				crc = (crc >> 1) ^ 0x82F63B78
			} else {
				crc >>= 1
			}
		}
	}
	return ^crc
}

func IsValidPoodleID(id uint32) bool {
	return id <= 6
}

func ResolveBarkRoute(poodleID uint32, preferClassic bool) BarkRoute {
	switch poodleID {
	case 0, 1, 2, 3:
		if preferClassic {
			return BarkRouteClassicA
		}
		return BarkRouteBowCrafted
	case 4:
		return BarkRouteClassicA
	case 5:
		return BarkRouteClassicAA
	case 6:
		return BarkRouteBabylonianIsolated
	default:
		return BarkRouteClassicA
	}
}

func NormalizeDegrees(deg float64) float64 {
	if math.IsNaN(deg) || math.IsInf(deg, 0) {
		return 0
	}
	r := math.Mod(deg, 360.0)
	if r < 0 {
		r += 360.0
	}
	return r
}

func boolByte(v bool) byte {
	if v {
		return 1
	}
	return 0
}

func ComputeV3CRC(e SaveEnvelopeV3) uint32 {
	var buf [70]byte
	binary.LittleEndian.PutUint32(buf[0:4], e.Magic)
	binary.LittleEndian.PutUint32(buf[4:8], e.Version)
	binary.LittleEndian.PutUint32(buf[8:12], e.Revision)
	binary.LittleEndian.PutUint32(buf[12:16], e.RiderID)
	binary.LittleEndian.PutUint32(buf[16:20], e.PoodleID)
	binary.LittleEndian.PutUint32(buf[20:24], e.PreStorybookPoodleID)
	binary.LittleEndian.PutUint32(buf[24:28], e.AreaID)
	binary.LittleEndian.PutUint32(buf[28:32], uint32(e.Coins))
	binary.LittleEndian.PutUint64(buf[32:40], math.Float64bits(e.PosX))
	binary.LittleEndian.PutUint64(buf[40:48], math.Float64bits(e.PosY))
	binary.LittleEndian.PutUint64(buf[48:56], math.Float64bits(e.FacingDeg))
	buf[56] = byte(e.BarkRoute)
	buf[57] = boolByte(e.PreferClassicBark)
	buf[58] = byte(e.StorybookTheme)
	buf[59] = boolByte(e.AutoNightWellness)
	buf[60] = boolByte(e.TouchDeckExpanded)
	buf[61] = boolByte(e.HasSavedReturnPoodle)
	binary.LittleEndian.PutUint64(buf[62:70], e.UnlockedAreasMask)
	return CRC32C(buf[:])
}

func MigrateV1ToV3(src SaveEnvelopeV1) (SaveEnvelopeV3, bool) {
	if src.Magic != SaveMagic || src.Version != SchemaV1 || !IsValidPoodleID(src.PoodleID) {
		return SaveEnvelopeV3{}, false
	}
	coins := src.Coins
	if coins < 0 {
		coins = 0
	}
	posX := src.PosX
	if math.IsNaN(posX) || math.IsInf(posX, 0) {
		posX = 0
	}
	posY := src.PosY
	if math.IsNaN(posY) || math.IsInf(posY, 0) {
		posY = 0
	}
	mask := Level0UnlockBit
	if src.AreaID < 64 {
		mask |= uint64(1) << src.AreaID
	}
	out := SaveEnvelopeV3{
		Magic:                SaveMagic,
		Version:              SchemaV3,
		Revision:             src.Revision,
		RiderID:              src.RiderID,
		PoodleID:             src.PoodleID,
		PreStorybookPoodleID: src.PoodleID,
		AreaID:               src.AreaID,
		Coins:                coins,
		PosX:                 posX,
		PosY:                 posY,
		FacingDeg:            NormalizeDegrees(src.FacingDeg),
		BarkRoute:            ResolveBarkRoute(src.PoodleID, src.PreferClassicBark),
		PreferClassicBark:    src.PreferClassicBark,
		StorybookTheme:       ThemeCream,
		AutoNightWellness:    true,
		TouchDeckExpanded:    false,
		HasSavedReturnPoodle: false,
		UnlockedAreasMask:    mask,
	}
	out.CRC32C = ComputeV3CRC(out)
	return out, true
}

func SelectPingPongSlot(slotA, slotB SaveEnvelopeV3) PingPongChoice {
	aOk := slotA.Magic == SaveMagic && slotA.Version == SchemaV3 &&
		IsValidPoodleID(slotA.PoodleID) && ComputeV3CRC(slotA) == slotA.CRC32C
	bOk := slotB.Magic == SaveMagic && slotB.Version == SchemaV3 &&
		IsValidPoodleID(slotB.PoodleID) && ComputeV3CRC(slotB) == slotB.CRC32C

	if aOk && bOk {
		if slotB.Revision > slotA.Revision {
			return PingPongChoice{ActiveSlot: 1, NextWriteSlot: 0, ChosenRevision: slotB.Revision, SlotAValid: true, SlotBValid: true}
		}
		return PingPongChoice{ActiveSlot: 0, NextWriteSlot: 1, ChosenRevision: slotA.Revision, SlotAValid: true, SlotBValid: true}
	}
	if aOk {
		return PingPongChoice{ActiveSlot: 0, NextWriteSlot: 1, ChosenRevision: slotA.Revision, SlotAValid: true}
	}
	if bOk {
		return PingPongChoice{ActiveSlot: 1, NextWriteSlot: 0, ChosenRevision: slotB.Revision, SlotBValid: true}
	}
	return PingPongChoice{ActiveSlot: -1, NextWriteSlot: 0}
}
