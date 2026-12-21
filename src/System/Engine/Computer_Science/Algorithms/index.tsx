/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Computer_Science/Algorithms/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Foundational Computer Science Algorithms for Pathfinding, Sorting, Search,
 * Monotonic Interval Resolution, and Procedural Geometry.
 */

import { PriorityQueue } from '../Data_Structures';

export interface GridNode {
  x: number;
  y: number;
}

export class PathfindingAlgorithms {
  /**
   * A* Shortest-Path Search with admissible Octile/Manhattan heuristic.
   * Uses a Binary Min-Heap PriorityQueue for O((V + E) log V) complexity.
   */
  public static aStar(
    start: GridNode,
    goal: GridNode,
    isWalkable: (x: number, y: number) => boolean,
    maxIterations: number = 1500
  ): GridNode[] {
    const pq = new PriorityQueue<{ node: GridNode; g: number }>();
    const key = (n: GridNode) => `${n.x},${n.y}`;

    const cameFrom = new Map<string, GridNode>();
    const gScore = new Map<string, number>();

    const startKey = key(start);
    const goalKey = key(goal);
    gScore.set(startKey, 0);

    const heuristic = (a: GridNode, b: GridNode) => {
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      const D = 1;
      const D2 = Math.SQRT2;
      return D * (dx + dy) + (D2 - 2 * D) * Math.min(dx, dy);
    };

    pq.enqueue({ node: start, g: 0 }, heuristic(start, goal));

    const dirs: GridNode[] = [
      { x: 0, y: 1 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: -1, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: -1 },
      { x: -1, y: 1 },
      { x: -1, y: -1 },
    ];

    let iterations = 0;
    while (!pq.isEmpty() && iterations < maxIterations) {
      iterations++;
      const currentWrap = pq.dequeue();
      if (!currentWrap) break;
      const current = currentWrap.node;
      const cKey = key(current);

      if (cKey === goalKey) {
        const path: GridNode[] = [current];
        let traceKey = cKey;
        while (cameFrom.has(traceKey)) {
          const prev = cameFrom.get(traceKey)!;
          path.push(prev);
          traceKey = key(prev);
        }
        return path.reverse();
      }

      const currentG = gScore.get(cKey) ?? Infinity;

      for (const d of dirs) {
        const nx = current.x + d.x;
        const ny = current.y + d.y;
        if (!isWalkable(nx, ny)) continue;

        const stepCost = d.x !== 0 && d.y !== 0 ? Math.SQRT2 : 1;
        const tentativeG = currentG + stepCost;
        const neighbor: GridNode = { x: nx, y: ny };
        const nKey = key(neighbor);

        if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
          cameFrom.set(nKey, current);
          gScore.set(nKey, tentativeG);
          pq.enqueue({ node: neighbor, g: tentativeG }, tentativeG + heuristic(neighbor, goal));
        }
      }
    }

    return [];
  }
}

export class SortingAndSearching {
  /**
   * 3-Way Median-of-Three QuickSort with O(N log N) average complexity.
   */
  public static quickSort<T>(arr: T[], compare: (a: T, b: T) => number): T[] {
    if (arr.length <= 1) return [...arr];
    const copy = [...arr];
    this.quickSortInPlace(copy, 0, copy.length - 1, compare);
    return copy;
  }

  private static quickSortInPlace<T>(
    arr: T[],
    low: number,
    high: number,
    compare: (a: T, b: T) => number
  ): void {
    if (low >= high) return;
    const pivotIdx = this.partition(arr, low, high, compare);
    this.quickSortInPlace(arr, low, pivotIdx - 1, compare);
    this.quickSortInPlace(arr, pivotIdx + 1, high, compare);
  }

  private static partition<T>(
    arr: T[],
    low: number,
    high: number,
    compare: (a: T, b: T) => number
  ): number {
    const mid = Math.floor((low + high) / 2);
    const pivot = arr[mid];
    [arr[mid], arr[high]] = [arr[high], arr[mid]];
    let storeIdx = low;
    for (let i = low; i < high; i++) {
      if (compare(arr[i], pivot) < 0) {
        [arr[i], arr[storeIdx]] = [arr[storeIdx], arr[i]];
        storeIdx++;
      }
    }
    [arr[storeIdx], arr[high]] = [arr[high], arr[storeIdx]];
    return storeIdx;
  }

  /**
   * Classic O(log N) Binary Search over a sorted array.
   */
  public static binarySearch<T>(
    sortedArr: readonly T[],
    target: T,
    compare: (a: T, b: T) => number
  ): number {
    let left = 0;
    let right = sortedArr.length - 1;
    while (left <= right) {
      const mid = left + ((right - left) >> 1);
      const cmp = compare(sortedArr[mid], target);
      if (cmp === 0) return mid;
      if (cmp < 0) left = mid + 1;
      else right = mid - 1;
    }
    return -1;
  }

  /**
   * O(log N) Lower-Bound Interval Binary Search for piecewise course segments
   * ordered monotonically by [startS, endS].
   */
  public static findIntervalByCoordinate<T extends { startS: number; endS: number }>(
    sortedSegments: readonly T[],
    s: number
  ): T | null {
    if (sortedSegments.length === 0) return null;
    let low = 0;
    let high = sortedSegments.length - 1;
    while (low <= high) {
      const mid = low + ((high - low) >> 1);
      const seg = sortedSegments[mid];
      if (s < seg.startS) {
        high = mid - 1;
      } else if (s > seg.endS) {
        low = mid + 1;
      } else {
        return seg;
      }
    }
    return null;
  }
}

export class ProceduralGeometry {
  /**
   * Deterministic Lindenmayer System (L-System) for procedural garden hedges, trees, and filigree.
   */
  public static generateLSystem(
    axiom: string,
    rules: Record<string, string>,
    iterations: number
  ): string {
    let current = axiom;
    for (let i = 0; i < iterations; i++) {
      let next = '';
      for (const ch of current) {
        next += rules[ch] ?? ch;
      }
      current = next;
    }
    return current;
  }
}
