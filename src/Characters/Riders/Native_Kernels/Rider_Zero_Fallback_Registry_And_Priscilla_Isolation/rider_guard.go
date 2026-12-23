// SPDX-License-Identifier: GPL-3.0-or-later
package riderguard

import "strings"

type ResolvedRiderKey int

const (
	KeyUnknown               ResolvedRiderKey = -1
	KeyFairyRider            ResolvedRiderKey = 0
	KeyMary                  ResolvedRiderKey = 1
	KeyEdward                ResolvedRiderKey = 2
	KeyGeorgeBlake           ResolvedRiderKey = 3
	KeyAngelaBlake           ResolvedRiderKey = 4
	KeySeanWhite             ResolvedRiderKey = 5
	KeyShannonWhite          ResolvedRiderKey = 6
	KeyFemmy                 ResolvedRiderKey = 7
	KeyPhilipUncategorized   ResolvedRiderKey = 8
	KeyPriscillaQuarantined  ResolvedRiderKey = 99
)

type RiderGuardVerdict struct {
	Key                      ResolvedRiderKey
	Fnv1aHash                uint64
	IsSelectable             bool
	IsBabylonFree            bool
	IsUncategorizedPreserved bool
	IsBabylonianQuarantined  bool
	AllowPrimaryPov          bool
	AllowPrimaryMount        bool
}

func Fnv1aASCIILower(name string) uint64 {
	var h uint64 = 14695981039346656037
	for i := 0; i < len(name); i++ {
		c := name[i]
		if c >= 'A' && c <= 'Z' {
			c += 32
		}
		h ^= uint64(c)
		h *= 1099511628211
	}
	return h
}

func Disambiguate(nameOrID string) RiderGuardVerdict {
	norm := strings.ToLower(strings.TrimSpace(nameOrID))
	hash := Fnv1aASCIILower(norm)
	var key ResolvedRiderKey
	switch norm {
	case "fairy-rider", "fairy_rider", "fairy rider":
		key = KeyFairyRider
	case "mary":
		key = KeyMary
	case "edward":
		key = KeyEdward
	case "george", "george_blake", "george blake":
		key = KeyGeorgeBlake
	case "angela", "angela_blake", "angela blake":
		key = KeyAngelaBlake
	case "sean", "sean_white", "sean white":
		key = KeySeanWhite
	case "shannon", "shannon_white", "shannon white":
		key = KeyShannonWhite
	case "femmy":
		key = KeyFemmy
	case "philip":
		return RiderGuardVerdict{
			Key:                      KeyPhilipUncategorized,
			Fnv1aHash:                hash,
			IsSelectable:             true,
			IsBabylonFree:            false,
			IsUncategorizedPreserved: true,
			AllowPrimaryPov:          true,
			AllowPrimaryMount:        true,
		}
	case "priscilla":
		return RiderGuardVerdict{
			Key:                     KeyPriscillaQuarantined,
			Fnv1aHash:               hash,
			IsSelectable:            false,
			IsBabylonFree:           false,
			IsBabylonianQuarantined: true,
			AllowPrimaryPov:         false,
			AllowPrimaryMount:       false,
		}
	default:
		return RiderGuardVerdict{Key: KeyUnknown, Fnv1aHash: hash}
	}

	return RiderGuardVerdict{
		Key:               key,
		Fnv1aHash:         hash,
		IsSelectable:      true,
		IsBabylonFree:     true,
		AllowPrimaryPov:   true,
		AllowPrimaryMount: true,
	}
}

func VerifyIsolation(v RiderGuardVerdict) bool {
	if v.Key == KeyPriscillaQuarantined {
		return v.IsBabylonianQuarantined && !v.IsBabylonFree && !v.AllowPrimaryPov && !v.AllowPrimaryMount
	}
	if v.Key == KeyPhilipUncategorized {
		return v.IsUncategorizedPreserved && !v.IsBabylonFree && !v.IsBabylonianQuarantined
	}
	if v.Key >= KeyFairyRider && v.Key <= KeyFemmy {
		return v.IsBabylonFree && !v.IsBabylonianQuarantined
	}
	return v.Key == KeyUnknown && !v.IsSelectable
}
