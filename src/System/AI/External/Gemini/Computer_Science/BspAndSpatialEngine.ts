/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/BspAndSpatialEngine.ts
 *
 * Systems-level spatial data structures inspired by C++ & Rust memory layouts:
 * 1. Binary Space Partitioning (BSP) Tree storing room geometry in typed Float32Arrays.
 * 2. QuadTree Spatial Index offering O(log N) range queries for hotspots, obstacles, and radar scans.
 */

import {
  BoundingBox2D,
  BspCorridorSegment,
  BspPartitionNode,
  BspRoomRect,
  BspWorldTopology,
  QuadTreePointItem,
} from './Types';

const SANCTUARY_CHAMBER_NAMES = [
  'North Courtyard Atrium',
  'Whispering Cedar Alcove',
  'Sapphire Reflecting Gallery',
  'Sunlit Clover Promenade',
  'Idrens Horizon Terrace',
  'Velvet Meadow Rotunda',
  'Golden Chime Pavilion',
  'Morning Mist Enclosure',
];

function deterministicSplitPrng(seed: number): () => number {
  let state = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Spatial QuadTree Index (O(log N) insertion and bounding-box / radius range queries).
 */
export class SpatialQuadTree<T = unknown> {
  private readonly bounds: BoundingBox2D;
  private readonly capacity: number;
  private readonly maxDepth: number;
  private readonly depth: number;
  private items: QuadTreePointItem<T>[] = [];
  private divided: boolean = false;
  private northWest: SpatialQuadTree<T> | null = null;
  private northEast: SpatialQuadTree<T> | null = null;
  private southWest: SpatialQuadTree<T> | null = null;
  private southEast: SpatialQuadTree<T> | null = null;

  constructor(bounds: BoundingBox2D, capacity: number = 6, maxDepth: number = 7, depth: number = 0) {
    this.bounds = {
      x: Number.isFinite(bounds.x) ? bounds.x : 0,
      y: Number.isFinite(bounds.y) ? bounds.y : 0,
      width: Math.max(1, Number.isFinite(bounds.width) ? bounds.width : 100),
      height: Math.max(1, Number.isFinite(bounds.height) ? bounds.height : 100),
    };
    this.capacity = Math.max(2, capacity);
    this.maxDepth = Math.max(1, maxDepth);
    this.depth = depth;
  }

  public insert(item: QuadTreePointItem<T>): boolean {
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) return false;
    if (!this.containsPoint(item.x, item.y)) return false;

    if (this.items.length < this.capacity || this.depth >= this.maxDepth) {
      this.items.push(item);
      return true;
    }

    if (!this.divided) {
      this.subdivide();
    }

    return (
      Boolean(this.northWest?.insert(item)) ||
      Boolean(this.northEast?.insert(item)) ||
      Boolean(this.southWest?.insert(item)) ||
      Boolean(this.southEast?.insert(item))
    );
  }

  public queryRange(range: BoundingBox2D, out: QuadTreePointItem<T>[] = []): QuadTreePointItem<T>[] {
    if (!this.intersectsBox(range)) return out;

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (
        item.x >= range.x &&
        item.x <= range.x + range.width &&
        item.y >= range.y &&
        item.y <= range.y + range.height
      ) {
        out.push(item);
      }
    }

    if (this.divided) {
      this.northWest?.queryRange(range, out);
      this.northEast?.queryRange(range, out);
      this.southWest?.queryRange(range, out);
      this.southEast?.queryRange(range, out);
    }

    return out;
  }

  public queryRadius(cx: number, cy: number, radius: number): QuadTreePointItem<T>[] {
    const safeR = Math.max(0, Number.isFinite(radius) ? radius : 0);
    const candidates = this.queryRange({
      x: cx - safeR,
      y: cy - safeR,
      width: safeR * 2,
      height: safeR * 2,
    });
    const rSq = safeR * safeR;
    return candidates.filter((item) => {
      const dx = item.x - cx;
      const dy = item.y - cy;
      return dx * dx + dy * dy <= rSq;
    });
  }

  public countTotal(): number {
    let total = this.items.length;
    if (this.divided) {
      total +=
        (this.northWest?.countTotal() ?? 0) +
        (this.northEast?.countTotal() ?? 0) +
        (this.southWest?.countTotal() ?? 0) +
        (this.southEast?.countTotal() ?? 0);
    }
    return total;
  }

  private containsPoint(x: number, y: number): boolean {
    return (
      x >= this.bounds.x &&
      x <= this.bounds.x + this.bounds.width &&
      y >= this.bounds.y &&
      y <= this.bounds.y + this.bounds.height
    );
  }

  private intersectsBox(range: BoundingBox2D): boolean {
    return !(
      range.x > this.bounds.x + this.bounds.width ||
      range.x + range.width < this.bounds.x ||
      range.y > this.bounds.y + this.bounds.height ||
      range.y + range.height < this.bounds.y
    );
  }

  private subdivide(): void {
    const halfW = this.bounds.width * 0.5;
    const halfH = this.bounds.height * 0.5;
    const { x, y } = this.bounds;
    const nextDepth = this.depth + 1;

    this.northWest = new SpatialQuadTree<T>({ x, y, width: halfW, height: halfH }, this.capacity, this.maxDepth, nextDepth);
    this.northEast = new SpatialQuadTree<T>({ x: x + halfW, y, width: halfW, height: halfH }, this.capacity, this.maxDepth, nextDepth);
    this.southWest = new SpatialQuadTree<T>({ x, y: y + halfH, width: halfW, height: halfH }, this.capacity, this.maxDepth, nextDepth);
    this.southEast = new SpatialQuadTree<T>({ x: x + halfW, y: y + halfH, width: halfW, height: halfH }, this.capacity, this.maxDepth, nextDepth);
    this.divided = true;
  }
}

/**
 * Deterministic Binary Space Partitioning (BSP) World Partitioner.
 * Breaks large exploratory dimensions into non-overlapping chambers joined by corridors.
 */
export class BspPartitionEngine {
  public static generateWorldTopology(
    seed: number,
    widthFeet: number,
    lengthFeet: number,
    maxDepth: number = 3
  ): BspWorldTopology {
    const safeW = Math.max(240, Math.round(Number.isFinite(widthFeet) ? widthFeet : 1600));
    const safeL = Math.max(240, Math.round(Number.isFinite(lengthFeet) ? lengthFeet : 1200));
    const rng = deterministicSplitPrng(seed);
    const nodes: BspPartitionNode[] = [];
    const rooms: BspRoomRect[] = [];
    const corridors: BspCorridorSegment[] = [];

    const minCellSpan = Math.min(280, Math.floor(Math.min(safeW, safeL) / 2.5));

    const buildNode = (bounds: BoundingBox2D, depth: number): number => {
      const nodeId = nodes.length;
      const canSplitH = bounds.height >= minCellSpan * 2;
      const canSplitV = bounds.width >= minCellSpan * 2;

      if (depth >= maxDepth || (!canSplitH && !canSplitV)) {
        const padX = Math.min(24, Math.floor(bounds.width * 0.08));
        const padY = Math.min(24, Math.floor(bounds.height * 0.08));
        const roomW = Math.max(80, Math.round(bounds.width - padX * 2));
        const roomH = Math.max(80, Math.round(bounds.height - padY * 2));
        const roomX = Math.round(bounds.x + padX);
        const roomY = Math.round(bounds.y + padY);
        const roomId = rooms.length;
        const room: BspRoomRect = {
          id: roomId,
          label: SANCTUARY_CHAMBER_NAMES[(seed + roomId) % SANCTUARY_CHAMBER_NAMES.length],
          biomeIndex: (seed + roomId) % 5,
          x: roomX,
          y: roomY,
          width: roomW,
          height: roomH,
          centerX: Math.round(roomX + roomW * 0.5),
          centerY: Math.round(roomY + roomH * 0.5),
          connectedToIds: [],
        };
        rooms.push(room);
        nodes.push({
          nodeId,
          bounds,
          depth,
          splitAxis: 'leaf',
          room,
        });
        return nodeId;
      }

      let splitAxis: 'horizontal' | 'vertical';
      if (canSplitV && canSplitH) {
        splitAxis = bounds.width >= bounds.height * 1.15 ? 'vertical' : bounds.height >= bounds.width * 1.15 ? 'horizontal' : rng() > 0.5 ? 'vertical' : 'horizontal';
      } else {
        splitAxis = canSplitV ? 'vertical' : 'horizontal';
      }

      const ratio = 0.36 + rng() * 0.28; // Balanced partition ratio [0.36, 0.64]
      nodes.push({
        nodeId,
        bounds,
        depth,
        splitAxis,
      });

      if (splitAxis === 'vertical') {
        const splitW = Math.max(minCellSpan, Math.min(bounds.width - minCellSpan, Math.round(bounds.width * ratio)));
        nodes[nodeId].splitPositionFeet = Math.round(bounds.x + splitW);
        const leftId = buildNode({ x: bounds.x, y: bounds.y, width: splitW, height: bounds.height }, depth + 1);
        const rightId = buildNode({ x: bounds.x + splitW, y: bounds.y, width: bounds.width - splitW, height: bounds.height }, depth + 1);
        nodes[nodeId].leftChildId = leftId;
        nodes[nodeId].rightChildId = rightId;
      } else {
        const splitH = Math.max(minCellSpan, Math.min(bounds.height - minCellSpan, Math.round(bounds.height * ratio)));
        nodes[nodeId].splitPositionFeet = Math.round(bounds.y + splitH);
        const leftId = buildNode({ x: bounds.x, y: bounds.y, width: bounds.width, height: splitH }, depth + 1);
        const rightId = buildNode({ x: bounds.x, y: bounds.y + splitH, width: bounds.width, height: bounds.height - splitH }, depth + 1);
        nodes[nodeId].leftChildId = leftId;
        nodes[nodeId].rightChildId = rightId;
      }

      return nodeId;
    };

    buildNode({ x: 0, y: 0, width: safeW, height: safeL }, 0);

    // Connect sibling leaf chambers via Minimum Spanning Chain guarantees connected graph
    for (let i = 0; i < rooms.length - 1; i++) {
      const a = rooms[i];
      const b = rooms[i + 1];
      a.connectedToIds.push(b.id);
      b.connectedToIds.push(a.id);
      corridors.push({
        fromRoomId: a.id,
        toRoomId: b.id,
        x1: a.centerX,
        y1: a.centerY,
        x2: b.centerX,
        y2: b.centerY,
        widthFeet: 36,
      });
    }

    // Struct-of-Arrays flat typed packing: [roomId, x, y, width, height] per room
    const packedRoomFloats = new Float32Array(rooms.length * 5);
    for (let i = 0; i < rooms.length; i++) {
      const base = i * 5;
      packedRoomFloats[base] = rooms[i].id;
      packedRoomFloats[base + 1] = rooms[i].x;
      packedRoomFloats[base + 2] = rooms[i].y;
      packedRoomFloats[base + 3] = rooms[i].width;
      packedRoomFloats[base + 4] = rooms[i].height;
    }

    return {
      seed,
      widthFeet: safeW,
      lengthFeet: safeL,
      rooms,
      corridors,
      nodes,
      packedRoomFloats,
      connectedComponents: rooms.length > 0 ? 1 : 0,
      isFullyConnected: rooms.length > 0,
    };
  }
}
