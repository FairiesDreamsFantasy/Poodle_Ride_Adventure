// SPDX-License-Identifier: GPL-3.0-or-later
package telemetryinvariants

import (
	"encoding/binary"
	"math"
)

const (
	CRC32CPoly     uint32  = 0x82F63B78
	AbigayBarkGain float64 = 0.5125
	PetGainCore    float64 = 1.040
	PetGainAbigail float64 = 1.050
	GallopAMS      float64 = 400.0
	GallopAAMS     float64 = 300.0
	AnninneTailDeg float64 = 45.0
	SkyRampFT      float64 = 19.5
)

const (
	FaultNone           uint32 = 0
	FaultBarkGain       uint32 = 1 << 0
	FaultPetGain        uint32 = 1 << 1
	FaultGallopTiming   uint32 = 1 << 2
	FaultTailAngle      uint32 = 1 << 3
	FaultHeadStability  uint32 = 1 << 4
	FaultSkyRampDim     uint32 = 1 << 5
	FaultHudBelowCanvas uint32 = 1 << 6
	FaultBabylonLeak    uint32 = 1 << 7
)

type CraftTelemetry struct {
	AbigayBarkGain               float64
	CorePetGain                  float64
	AbigailPetGain               float64
	GallopAMS                    float64
	GallopAAMS                   float64
	AnninneTailDeg               float64
	PoodleY                      float64
	HeadY                        float64
	RiderLeanY                   float64
	SkyRampWidthFT               float64
	HudBottomY                   float64
	CanvasTopY                   float64
	BabylonianSharesCraftedAudio bool
}

type WelfordStats struct {
	Count  uint64
	Mean   float64
	m2     float64
	MinVal float64
	MaxVal float64
}

func NewWelfordStats() WelfordStats {
	return WelfordStats{MinVal: math.Inf(1), MaxVal: math.Inf(-1)}
}

func (w *WelfordStats) Push(x float64) {
	if math.IsNaN(x) || math.IsInf(x, 0) {
		return
	}
	w.Count++
	d := x - w.Mean
	w.Mean += d / float64(w.Count)
	w.m2 += d * (x - w.Mean)
	if x < w.MinVal {
		w.MinVal = x
	}
	if x > w.MaxVal {
		w.MaxVal = x
	}
}

func (w *WelfordStats) StdDev() float64 {
	if w.Count < 2 {
		return 0
	}
	return math.Sqrt(math.Max(0, w.m2/float64(w.Count-1)))
}

func Crc32c(seed uint32, data []byte) uint32 {
	crc := ^seed
	for _, b := range data {
		crc ^= uint32(b)
		for k := 0; k < 8; k++ {
			if (crc & 1) != 0 {
				crc = (crc >> 1) ^ CRC32CPoly
			} else {
				crc >>= 1
			}
		}
	}
	return ^crc
}

func TelemetryDigest(t CraftTelemetry) uint32 {
	buf := make([]byte, 12*8+1)
	vals := [12]float64{
		t.AbigayBarkGain, t.CorePetGain, t.AbigailPetGain,
		t.GallopAMS, t.GallopAAMS, t.AnninneTailDeg,
		t.PoodleY, t.HeadY, t.RiderLeanY,
		t.SkyRampWidthFT, t.HudBottomY, t.CanvasTopY,
	}
	for i, v := range vals {
		binary.LittleEndian.PutUint64(buf[i*8:(i+1)*8], math.Float64bits(v))
	}
	if t.BabylonianSharesCraftedAudio {
		buf[12*8] = 1
	}
	return Crc32c(0, buf)
}

func AuditTelemetry(t CraftTelemetry) uint32 {
	f := FaultNone
	if math.Abs(t.AbigayBarkGain-AbigayBarkGain) > 1e-6 {
		f |= FaultBarkGain
	}
	if math.Abs(t.CorePetGain-PetGainCore) > 1e-6 || math.Abs(t.AbigailPetGain-PetGainAbigail) > 1e-6 {
		f |= FaultPetGain
	}
	if math.Abs(t.GallopAMS-GallopAMS) > 1e-6 || math.Abs(t.GallopAAMS-GallopAAMS) > 1e-6 {
		f |= FaultGallopTiming
	}
	if math.Abs(t.AnninneTailDeg-AnninneTailDeg) > 1e-6 {
		f |= FaultTailAngle
	}
	if math.Abs(t.HeadY-t.PoodleY) > 1e-9 || math.IsNaN(t.RiderLeanY) || math.IsInf(t.RiderLeanY, 0) {
		f |= FaultHeadStability
	}
	if math.Abs(t.SkyRampWidthFT-SkyRampFT) > 1e-6 {
		f |= FaultSkyRampDim
	}
	if t.HudBottomY > t.CanvasTopY+1e-9 {
		f |= FaultHudBelowCanvas
	}
	if t.BabylonianSharesCraftedAudio {
		f |= FaultBabylonLeak
	}
	return f
}
