/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Furniture Subsystem (System/Items/Objects/Furniture)
 * Provides typed furniture definitions and reusable 2-D orthographic & 3-D perspective
 * procedural draw helpers to eliminate room-level hardcoding.
 */

export interface Furniture {
  id: string;
  name: string;
  material: string;
  category: 'Table' | 'Chair' | 'Bed' | 'Storage' | 'Desk';
  dimensionsFeet?: { width: number; depth: number; height: number };
}

export const FURNITURE_REGISTRY: Furniture[] = [
  {
    id: 'grand_dining_table_1',
    name: 'Grand Dining Table (Oak)',
    material: 'Oak Wood',
    category: 'Table',
    dimensionsFeet: { width: 140, depth: 60, height: 3 },
  },
  {
    id: 'staff_reception_desk',
    name: 'Staff Reception & Check-In Desk',
    material: 'Polished Mahogany & Brass',
    category: 'Desk',
    dimensionsFeet: { width: 100, depth: 30, height: 3.5 },
  },
  {
    id: 'retro_lounge_armchair',
    name: 'Plush Retro Lounge Armchair',
    material: 'Sienna Velvet & Walnut Frame',
    category: 'Chair',
    dimensionsFeet: { width: 35, depth: 35, height: 3.2 },
  },
  {
    id: 'wooden_bookshelf',
    name: 'Carved Timber Bookshelf',
    material: 'Dark Walnut',
    category: 'Storage',
    dimensionsFeet: { width: 80, depth: 20, height: 7.5 },
  },
  {
    id: 'supervisor_bed',
    name: 'Supervisor Canopy Bed',
    material: 'Mahogany & Crimson Linen',
    category: 'Bed',
    dimensionsFeet: { width: 100, depth: 120, height: 3.0 },
  },
  {
    id: 'supervisor_writing_desk',
    name: 'Supervisor Mahogany Writing Desk',
    material: 'Mahogany',
    category: 'Desk',
    dimensionsFeet: { width: 80, depth: 40, height: 2.8 },
  },
];

export const drawReceptionDesk2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(1, h * 0.08);
  ctx.strokeRect(x, y, w, h);
  // Ledger pad
  ctx.fillStyle = '#fdf5e6';
  ctx.fillRect(x + w * 0.32, y + h * 0.25, w * 0.22, h * 0.5);
  // Brass desk bell
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.5, Math.max(1.5, h * 0.18), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawReceptionDesk3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number
): void => {
  ctx.save();
  const topH = h * 0.22;
  // Front mahogany facade
  const grad = ctx.createLinearGradient(cx - w / 2, baseY - h, cx - w / 2, baseY);
  grad.addColorStop(0, '#6d4c41');
  grad.addColorStop(1, '#3e2723');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - w / 2, baseY - h + topH, w, h - topH);
  // Gold inlay panel
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2 + 8, baseY - h + topH + 8, w - 16, h - topH - 16);
  // Countertop bevel
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(cx - w / 2 - 4, baseY - h, w + 8, topH);
  ctx.strokeStyle = '#ffd700';
  ctx.strokeRect(cx - w / 2 - 4, baseY - h, w + 8, topH);
  // Brass bell & ledger
  ctx.fillStyle = '#fdf5e6';
  ctx.fillRect(cx - w * 0.22, baseY - h - 5, w * 0.2, 6);
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(cx + w * 0.22, baseY - h - 4, 6, Math.PI, 0);
  ctx.fill();
  ctx.restore();
};

export const drawDiningTable2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  chairCount: number = 4
): void => {
  ctx.save();
  // Chairs around top and bottom edges
  ctx.fillStyle = '#6d4c41';
  const perSide = Math.max(1, Math.floor(chairCount / 2));
  const cw = w / (perSide * 2.1);
  const ch = Math.max(2, h * 0.22);
  for (let i = 0; i < perSide; i++) {
    const cx = x + (w / (perSide + 1)) * (i + 1) - cw / 2;
    ctx.fillRect(cx, y - ch - 1, cw, ch);
    ctx.fillRect(cx, y + h + 1, cw, ch);
  }
  // Oak table surface
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#4e2728';
  ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.04);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
};

export const drawDiningTable3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number
): void => {
  ctx.save();
  const topY = baseY - h;
  const legW = Math.max(4, w * 0.05);
  // Table legs
  ctx.fillStyle = '#4e2728';
  ctx.fillRect(cx - w * 0.44, topY + h * 0.18, legW, h * 0.82);
  ctx.fillRect(cx + w * 0.44 - legW, topY + h * 0.18, legW, h * 0.82);
  // Oak perspective tabletop
  ctx.fillStyle = '#a06935';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.44, topY);
  ctx.lineTo(cx + w * 0.44, topY);
  ctx.lineTo(cx + w * 0.5, topY + h * 0.24);
  ctx.lineTo(cx - w * 0.5, topY + h * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Front apron
  ctx.fillStyle = '#794a22';
  ctx.fillRect(cx - w * 0.5, topY + h * 0.24, w, h * 0.1);
  ctx.restore();
};

export const drawArmchair2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string = '#c05a28'
): void => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x, y, size, size * 0.25);
  ctx.strokeStyle = '#4e2728';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size, size);
  ctx.restore();
};

export const drawArmchair3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number,
  color: string = '#c05a28'
): void => {
  ctx.save();
  // Backrest
  ctx.fillStyle = color;
  ctx.fillRect(cx - w * 0.42, baseY - h, w * 0.84, h * 0.62);
  // Seat cushion
  ctx.fillStyle = '#d4703a';
  ctx.fillRect(cx - w * 0.46, baseY - h * 0.42, w * 0.92, h * 0.28);
  // Armrests
  ctx.fillStyle = color;
  ctx.fillRect(cx - w * 0.5, baseY - h * 0.58, w * 0.14, h * 0.45);
  ctx.fillRect(cx + w * 0.36, baseY - h * 0.58, w * 0.14, h * 0.45);
  // Walnut legs
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(cx - w * 0.42, baseY - h * 0.14, w * 0.1, h * 0.14);
  ctx.fillRect(cx + w * 0.32, baseY - h * 0.14, w * 0.1, h * 0.14);
  ctx.restore();
};

export const drawBookshelf2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  // Book spines strip
  const colors = ['#c62828', '#2e7d32', '#f9a825', '#1565c0', '#6a1b9a'];
  const count = 8;
  const bw = (w - 4) / count;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x + 2 + i * bw, y + h * 0.25, Math.max(1, bw - 1), h * 0.5);
  }
  ctx.restore();
};

export const drawBookshelf3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#4e342e';
  ctx.fillRect(cx - w / 2, baseY - h, w, h);
  ctx.strokeStyle = '#2d1b16';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, baseY - h, w, h);
  const rows = 4;
  const rowH = (h - 12) / rows;
  const bookColors = ['#b71c1c', '#1b5e20', '#fbc02d', '#0d47a1', '#6a1b9a', '#e65100'];
  for (let r = 0; r < rows; r++) {
    const sy = baseY - h + 6 + r * rowH;
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(cx - w / 2 + 4, sy + rowH - 4, w - 8, 4);
    const books = 7;
    const bw = (w - 14) / books;
    for (let b = 0; b < books; b++) {
      ctx.fillStyle = bookColors[(r * 3 + b) % bookColors.length];
      ctx.fillRect(cx - w / 2 + 7 + b * bw, sy + 4, bw - 2, rowH - 9);
    }
  }
  ctx.restore();
};

export const drawSupervisorBed2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#a03030';
  ctx.fillRect(x, y, w, h);
  // Headboard
  ctx.fillStyle = '#4e2728';
  ctx.fillRect(x, y, w, h * 0.1);
  // Pillows
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(x + w * 0.1, y + h * 0.12, w * 0.8, h * 0.22);
  ctx.strokeStyle = '#4e2728';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
};

export const drawSupervisorBed3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number
): void => {
  ctx.save();
  // Carved mahogany headboard
  ctx.fillStyle = '#4e2728';
  ctx.fillRect(cx - w * 0.46, baseY - h, w * 0.92, h * 0.46);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - w * 0.42, baseY - h + 6, w * 0.84, h * 0.34);
  // Pillows
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(cx - w * 0.36, baseY - h * 0.62, w * 0.32, h * 0.16);
  ctx.fillRect(cx + w * 0.04, baseY - h * 0.62, w * 0.32, h * 0.16);
  // Crimson blanket mattress
  ctx.fillStyle = '#a03030';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.46, baseY - h * 0.48);
  ctx.lineTo(cx + w * 0.46, baseY - h * 0.48);
  ctx.lineTo(cx + w * 0.52, baseY - h * 0.12);
  ctx.lineTo(cx - w * 0.52, baseY - h * 0.12);
  ctx.closePath();
  ctx.fill();
  // Bed base
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(cx - w * 0.52, baseY - h * 0.12, w * 1.04, h * 0.12);
  ctx.restore();
};

export const drawWritingDesk2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(x + w * 0.25, y + h * 0.2, w * 0.5, h * 0.55);
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
};

export const drawWritingDesk3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number
): void => {
  ctx.save();
  // Side drawer pedestals
  ctx.fillStyle = '#4e342e';
  ctx.fillRect(cx - w * 0.48, baseY - h * 0.85, w * 0.26, h * 0.85);
  ctx.fillRect(cx + w * 0.22, baseY - h * 0.85, w * 0.26, h * 0.85);
  // Desktop surface
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(cx - w * 0.5, baseY - h, w, h * 0.18);
  // Brass handles
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(cx - w * 0.39, baseY - h * 0.65, w * 0.08, 3);
  ctx.fillRect(cx - w * 0.39, baseY - h * 0.35, w * 0.08, 3);
  ctx.fillRect(cx + w * 0.31, baseY - h * 0.65, w * 0.08, 3);
  ctx.fillRect(cx + w * 0.31, baseY - h * 0.35, w * 0.08, 3);
  ctx.restore();
};
