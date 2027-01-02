/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import type { GameState } from '../../Engine/Core/Types';
import { CourseGraphEngine, type PathLaneIndex } from '../../Engine/Computer_Science/Course_Graph';

/**
 * Canonical Collectible Coins Subsystem (Flattened & Finalized)
 * Houses coin generation along distance spines / Tea Room / courses,
 * radial pickup detection, and procedural spinning gold coin rendering.
 */

export interface Coin {
  id: string;
  x: number;
  y: number;
  area: string;
  collected: boolean;
  isCollected: boolean;
  value: number;
}

export const COIN_VISUAL_CONSTANTS = {
  fillColor: '#ffd700',
  strokeColor: '#daa520',
  gleamColor: '#ffffff',
  radiusFeet: 5,
  collectionRadiusFeet: 15,
  spinPeriodMs: 200,
} as const;

export const generateCoins = (area: string, height: number): Coin[] => {
  const coins: Coin[] = [];

  if (CourseGraphEngine.hasDistanceSpine(area)) {
    const totalLen = CourseGraphEngine.getTrackLengthFeet(area) ?? height;
    const lanes: PathLaneIndex[] = [-1, 0, 1];
    const coinInterval = Math.max(300, Math.floor(totalLen / 30));
    let s = 400;
    let idx = 0;
    while (s < totalLen - 300 && idx < 30) {
      const lane = lanes[idx % lanes.length];
      const pose = CourseGraphEngine.advanceAlongPath(area, s, 0, lane).pose;
      coins.push({
        id: `coin-${area}-${idx}`,
        x: Math.round(pose.x),
        y: Math.round(pose.y),
        area,
        collected: false,
        isCollected: false,
        value: 10,
      });
      s += coinInterval;
      idx++;
    }
    return coins;
  }

  if (area === 'PinkHouseTeaRoom') {
    const trCoins = [
      { x: 50, y: 50 }, { x: 350, y: 50 },
      { x: 50, y: 350 }, { x: 350, y: 350 },
      { x: 200, y: 50 }, { x: 200, y: 350 },
    ];
    trCoins.forEach((pos, i) => {
      coins.push({
        id: `coin-tr-${i}`,
        x: pos.x,
        y: pos.y,
        area,
        collected: false,
        isCollected: false,
        value: 10,
      });
    });
    return coins;
  }

  const count = 10;
  for (let i = 0; i < count; i++) {
    coins.push({
      id: `coin-${area}-${i}`,
      x: 50 + Math.random() * 300,
      y: 50 + Math.random() * (height - 100),
      area,
      collected: false,
      isCollected: false,
      value: 1,
    });
  }

  return coins;
};

export const checkCoinCollection = (
  state: GameState,
  coins: Coin[]
): { collected: boolean; updatedCoins: Coin[]; points: number } => {
  let points = 0;
  let collected = false;
  const currentArea = state.area;
  const updatedCoins = coins.map(coin => {
    if (!coin.isCollected && coin.area === currentArea) {
      const dx = state.gridX - coin.x;
      const dy = state.gridY - coin.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < COIN_VISUAL_CONSTANTS.collectionRadiusFeet) {
        collected = true;
        points += coin.value;
        return { ...coin, isCollected: true, collected: true };
      }
    }
    return coin;
  });

  return { collected, updatedCoins, points };
};

export const renderCoins = (
  ctx: CanvasRenderingContext2D,
  coins: Coin[],
  scale: number,
  time: number
): void => {
  ctx.save();
  coins.forEach(coin => {
    if (!coin.isCollected) {
      const x = coin.x * scale;
      const y = coin.y * scale;
      const spin = Math.sin(time / COIN_VISUAL_CONSTANTS.spinPeriodMs) * 0.5 + 0.5;

      ctx.fillStyle = COIN_VISUAL_CONSTANTS.fillColor;
      ctx.strokeStyle = COIN_VISUAL_CONSTANTS.strokeColor;

      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        COIN_VISUAL_CONSTANTS.radiusFeet * scale * spin,
        COIN_VISUAL_CONSTANTS.radiusFeet * scale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = COIN_VISUAL_CONSTANTS.gleamColor;
      ctx.beginPath();
      ctx.arc(x - 2 * scale * spin, y - 2 * scale, 1 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
};

export const GeneralCoins: React.FC<any> = (props) => (
  <div id="coins-general">{props.children}</div>
);

export const CoinsAnimations: React.FC<any> = () => null;
export const Coins2D: React.FC<any> = () => null;
export const Coins3D: React.FC<any> = () => null;
export const CoinsPolygons: React.FC<any> = () => null;
export const CoinsPixelations: React.FC<any> = () => null;
export const CoinsGeometry: React.FC<any> = () => null;
export const CoinsColorPalette: React.FC<any> = () => null;

export const Coins: React.FC<any> = (props) => (
  <GeneralCoins {...props}>{props.children}</GeneralCoins>
);
