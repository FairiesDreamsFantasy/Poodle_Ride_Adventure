// SPDX-License-Identifier: GPL-3.0-or-later
package accessorieskinematics

import "math"

const (
	GravityMps2   = 9.80665
	DiamondAspect = 1.6250
	MaxClaspLoadN = 280.0
)

type CharmGeometry int

const (
	GeomRoundTag CharmGeometry = iota
	GeomHorizontalDiamond
	GeomHeartMedallion
	GeomMarigoldCrest
)

type CharmSolver struct {
	Geom          CharmGeometry
	PivotLenM     float64
	MassKg        float64
	DragCoeff     float64
	AngleRad      float64
	OmegaRadS     float64
	ClaspTensionN float64
}

func NewCharmSolver(geom CharmGeometry, pivotLenM, massKg float64) *CharmSolver {
	cd := 1.05
	if geom == GeomHorizontalDiamond {
		cd = 1.12
	}
	return &CharmSolver{
		Geom:      geom,
		PivotLenM: math.Max(0.02, math.Min(0.25, pivotLenM)),
		MassKg:    math.Max(0.005, math.Min(0.50, massKg)),
		DragCoeff: cd,
	}
}

func (c *CharmSolver) alpha(th, om, ax, ay, wind float64) float64 {
	gEff := math.Max(1.0, GravityMps2+ay)
	relV := c.PivotLenM*om - wind*math.Cos(th)
	aero := (0.5 * 1.225 * c.DragCoeff * 0.00038 * relV * math.Abs(relV)) / (c.MassKg * c.PivotLenM)
	return -(gEff/c.PivotLenM)*math.Sin(th) - (ax/c.PivotLenM)*math.Cos(th) - aero - 4.2*om
}

func (c *CharmSolver) StepRK4(dtSec, ax, ay, wind, gripN float64) float64 {
	dt := math.Max(1e-6, math.Min(0.05, dtSec))
	th, om := c.AngleRad, c.OmegaRadS
	k1t, k1o := om, c.alpha(th, om, ax, ay, wind)
	k2t := om + 0.5*dt*k1o
	k2o := c.alpha(th+0.5*dt*k1t, k2t, ax, ay, wind)
	k3t := om + 0.5*dt*k2o
	k3o := c.alpha(th+0.5*dt*k2t, k3t, ax, ay, wind)
	k4t := om + dt*k3o
	k4o := c.alpha(th+dt*k3t, k4t, ax, ay, wind)
	c.AngleRad = math.Max(-1.35, math.Min(1.35, th+(dt/6.0)*(k1t+2*k2t+2*k3t+k4t)))
	c.OmegaRadS = om + (dt/6.0)*(k1o+2*k2o+2*k3o+k4o)
	vsq := (c.PivotLenM * c.OmegaRadS) * (c.PivotLenM * c.OmegaRadS)
	c.ClaspTensionN = math.Max(0.0, c.MassKg*(GravityMps2*math.Cos(c.AngleRad)+vsq/c.PivotLenM)) + math.Max(0.0, gripN)
	return c.AngleRad
}
