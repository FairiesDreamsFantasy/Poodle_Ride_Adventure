/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Computer_Science/Data_Structures/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * High-Performance Algorithmic Data Structures:
 * - Binary Min-Heap PriorityQueue (O(log N))
 * - SpatialHashGrid (O(1) spatial neighborhood queries)
 * - DisjointSetUnion with path compression & union by rank (O(alpha(N)))
 * - Fixed-capacity RingBuffer (O(1) circular history)
 * - 1D SegmentTree (O(log N) range queries for course obstacle/elevation segments)
 */

export class PriorityQueue<T> {
  private heap: Array<{ item: T; priority: number }> = [];

  public enqueue(item: T, priority: number): void {
    this.heap.push({ item, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  public dequeue(): T | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0].item;
    const end = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this.sinkDown(0);
    }
    return min;
  }

  public peek(): T | undefined {
    return this.heap[0]?.item;
  }

  public size(): number {
    return this.heap.length;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  private bubbleUp(idx: number): void {
    const entry = this.heap[idx];
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      const parent = this.heap[parentIdx];
      if (entry.priority >= parent.priority) break;
      this.heap[parentIdx] = entry;
      this.heap[idx] = parent;
      idx = parentIdx;
    }
  }

  private sinkDown(idx: number): void {
    const length = this.heap.length;
    const entry = this.heap[idx];
    while (true) {
      const leftIdx = (idx << 1) + 1;
      const rightIdx = leftIdx + 1;
      let swapIdx = -1;

      if (leftIdx < length && this.heap[leftIdx].priority < entry.priority) {
        swapIdx = leftIdx;
      }
      if (
        rightIdx < length &&
        this.heap[rightIdx].priority <
          (swapIdx === -1 ? entry.priority : this.heap[swapIdx].priority)
      ) {
        swapIdx = rightIdx;
      }
      if (swapIdx === -1) break;
      this.heap[idx] = this.heap[swapIdx];
      this.heap[swapIdx] = entry;
      idx = swapIdx;
    }
  }
}

export class SpatialHashGrid<T extends { x: number; y: number }> {
  private cellSize: number;
  private cells: Map<string, T[]> = new Map();

  constructor(cellSize: number = 50) {
    this.cellSize = Math.max(1, cellSize);
  }

  private getKey(x: number, y: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    return `${cx},${cy}`;
  }

  public insert(item: T): void {
    const key = this.getKey(item.x, item.y);
    const bucket = this.cells.get(key);
    if (bucket) {
      bucket.push(item);
    } else {
      this.cells.set(key, [item]);
    }
  }

  public clear(): void {
    this.cells.clear();
  }

  public queryRadius(cx: number, cy: number, radius: number): T[] {
    const minCellX = Math.floor((cx - radius) / this.cellSize);
    const maxCellX = Math.floor((cx + radius) / this.cellSize);
    const minCellY = Math.floor((cy - radius) / this.cellSize);
    const maxCellY = Math.floor((cy + radius) / this.cellSize);

    const results: T[] = [];
    const rSq = radius * radius;

    for (let x = minCellX; x <= maxCellX; x++) {
      for (let y = minCellY; y <= maxCellY; y++) {
        const bucket = this.cells.get(`${x},${y}`);
        if (!bucket) continue;
        for (const item of bucket) {
          const dx = item.x - cx;
          const dy = item.y - cy;
          if (dx * dx + dy * dy <= rSq) {
            results.push(item);
          }
        }
      }
    }
    return results;
  }
}

export class DisjointSetUnion<T> {
  private parent: Map<T, T> = new Map();
  private rank: Map<T, number> = new Map();

  public makeSet(x: T): void {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      this.rank.set(x, 0);
    }
  }

  public find(x: T): T {
    this.makeSet(x);
    const p = this.parent.get(x)!;
    if (p !== x) {
      const root = this.find(p);
      this.parent.set(x, root);
      return root;
    }
    return x;
  }

  public union(a: T, b: T): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;

    const rankA = this.rank.get(rootA) ?? 0;
    const rankB = this.rank.get(rootB) ?? 0;

    if (rankA < rankB) {
      this.parent.set(rootA, rootB);
    } else if (rankA > rankB) {
      this.parent.set(rootB, rootA);
    } else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
    }
    return true;
  }

  public connected(a: T, b: T): boolean {
    return this.find(a) === this.find(b);
  }
}

export class RingBuffer<T> {
  private buffer: Array<T | undefined>;
  private head: number = 0;
  private count: number = 0;
  public readonly capacity: number;

  constructor(capacity: number) {
    this.capacity = Math.max(1, capacity);
    this.buffer = new Array<T | undefined>(this.capacity);
  }

  public push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    if (this.count < this.capacity) {
      this.count++;
    }
  }

  public toArray(): T[] {
    const result: T[] = [];
    const start = (this.head - this.count + this.capacity) % this.capacity;
    for (let i = 0; i < this.count; i++) {
      const val = this.buffer[(start + i) % this.capacity];
      if (val !== undefined) result.push(val);
    }
    return result;
  }

  public length(): number {
    return this.count;
  }

  public clear(): void {
    this.buffer.fill(undefined);
    this.head = 0;
    this.count = 0;
  }
}

export class NumericSegmentTree {
  private n: number;
  private tree: Float64Array;
  private readonly combine: (a: number, b: number) => number;
  private readonly identity: number;

  constructor(
    values: readonly number[],
    combine: (a: number, b: number) => number = (a, b) => a + b,
    identity: number = 0
  ) {
    this.n = values.length;
    this.combine = combine;
    this.identity = identity;
    this.tree = new Float64Array(Math.max(2, this.n * 2));
    this.tree.fill(this.identity);
    for (let i = 0; i < this.n; i++) {
      this.tree[this.n + i] = values[i];
    }
    for (let i = this.n - 1; i > 0; i--) {
      this.tree[i] = this.combine(this.tree[i << 1], this.tree[(i << 1) | 1]);
    }
  }

  public queryRange(left: number, rightInclusive: number): number {
    if (this.n === 0) return this.identity;
    let l = Math.max(0, left) + this.n;
    let r = Math.min(this.n - 1, rightInclusive) + this.n;
    let accLeft = this.identity;
    let accRight = this.identity;

    while (l <= r) {
      if ((l & 1) === 1) {
        accLeft = this.combine(accLeft, this.tree[l++]);
      }
      if ((r & 1) === 0) {
        accRight = this.combine(this.tree[r--], accRight);
      }
      l >>= 1;
      r >>= 1;
    }
    return this.combine(accLeft, accRight);
  }
}
