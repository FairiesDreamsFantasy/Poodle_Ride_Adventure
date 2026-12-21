/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/GraphPathfindingEngine.ts
 *
 * Graph Theory & Combinatorial Optimization Engine:
 * - Binary Min-Heap Priority Queue (O(log N) push/pop)
 * - A* (A-Star) and Dijkstra shortest-path search across multi-sector arena graphs
 * - Disjoint Set Union-Find (path compression + union by rank) for reachability proofs
 */

import { ArenaGraphEdge, ArenaGraphNode, AStarPathResult } from './Types';

interface HeapEntry<T> {
  priority: number;
  item: T;
}

/** Generic Binary Min-Heap Priority Queue */
export class MinHeap<T> {
  private heap: HeapEntry<T>[] = [];

  public get size(): number {
    return this.heap.length;
  }

  public push(item: T, priority: number): void {
    const safePriority = Number.isFinite(priority) ? priority : Number.MAX_SAFE_INTEGER;
    this.heap.push({ item, priority: safePriority });
    this.bubbleUp(this.heap.length - 1);
  }

  public pop(): T | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0].item;
    const last = this.heap.pop();
    if (this.heap.length > 0 && last) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.heap[idx].priority >= this.heap[parentIdx].priority) break;
      const tmp = this.heap[idx];
      this.heap[idx] = this.heap[parentIdx];
      this.heap[parentIdx] = tmp;
      idx = parentIdx;
    }
  }

  private sinkDown(index: number): void {
    let idx = index;
    const len = this.heap.length;
    while (true) {
      const left = (idx << 1) + 1;
      const right = left + 1;
      let smallest = idx;
      if (left < len && this.heap[left].priority < this.heap[smallest].priority) smallest = left;
      if (right < len && this.heap[right].priority < this.heap[smallest].priority) smallest = right;
      if (smallest === idx) break;
      const tmp = this.heap[idx];
      this.heap[idx] = this.heap[smallest];
      this.heap[smallest] = tmp;
      idx = smallest;
    }
  }
}

/** Disjoint Set Union-Find with Path Compression & Union by Rank */
export class DisjointSetUnion {
  private readonly parent: Int32Array;
  private readonly rank: Int32Array;
  private componentCount: number;

  constructor(nodeCount: number) {
    const safeN = Math.max(0, Math.floor(nodeCount));
    this.parent = new Int32Array(safeN);
    this.rank = new Int32Array(safeN);
    this.componentCount = safeN;
    for (let i = 0; i < safeN; i++) {
      this.parent[i] = i;
    }
  }

  public find(x: number): number {
    if (x < 0 || x >= this.parent.length) return -1;
    let root = x;
    while (this.parent[root] !== root) {
      root = this.parent[root];
    }
    let curr = x;
    while (curr !== root) {
      const next = this.parent[curr];
      this.parent[curr] = root;
      curr = next;
    }
    return root;
  }

  public union(a: number, b: number): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA < 0 || rootB < 0 || rootA === rootB) return false;
    if (this.rank[rootA] < this.rank[rootB]) {
      this.parent[rootA] = rootB;
    } else if (this.rank[rootA] > this.rank[rootB]) {
      this.parent[rootB] = rootA;
    } else {
      this.parent[rootB] = rootA;
      this.rank[rootA] += 1;
    }
    this.componentCount -= 1;
    return true;
  }

  public getComponentCount(): number {
    return this.componentCount;
  }

  public areConnected(a: number, b: number): boolean {
    const rootA = this.find(a);
    return rootA >= 0 && rootA === this.find(b);
  }
}

export class GraphPathfindingEngine {
  /** Euclidean heuristic between two graph nodes */
  public static heuristicDistance(a: ArenaGraphNode, b: ArenaGraphNode): number {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  /**
   * Computes shortest walkable route between startNodeId and goalNodeId via A*.
   */
  public static findShortestPath(
    nodes: ArenaGraphNode[],
    edges: ArenaGraphEdge[],
    startNodeId: number,
    goalNodeId: number
  ): AStarPathResult {
    const nodeMap = new Map<number, ArenaGraphNode>();
    for (const node of nodes) {
      nodeMap.set(node.id, node);
    }

    const startNode = nodeMap.get(startNodeId);
    const goalNode = nodeMap.get(goalNodeId);
    if (!startNode || !goalNode || !startNode.walkable || !goalNode.walkable) {
      return { reachable: false, pathNodeIds: [], totalCostFeet: Infinity, exploredNodes: 0 };
    }

    const adj = new Map<number, { to: number; weight: number }[]>();
    for (const edge of edges) {
      const listA = adj.get(edge.from) ?? [];
      listA.push({ to: edge.to, weight: Math.max(0.01, edge.weight) });
      adj.set(edge.from, listA);
      if (edge.bidirectional) {
        const listB = adj.get(edge.to) ?? [];
        listB.push({ to: edge.from, weight: Math.max(0.01, edge.weight) });
        adj.set(edge.to, listB);
      }
    }

    const gScore = new Map<number, number>();
    const cameFrom = new Map<number, number>();
    const closed = new Set<number>();
    const open = new MinHeap<number>();

    gScore.set(startNodeId, 0);
    open.push(startNodeId, this.heuristicDistance(startNode, goalNode));

    let exploredNodes = 0;

    while (open.size > 0) {
      const currentId = open.pop();
      if (currentId === undefined) break;
      if (closed.has(currentId)) continue;
      closed.add(currentId);
      exploredNodes += 1;

      if (currentId === goalNodeId) {
        const path: number[] = [goalNodeId];
        let step = goalNodeId;
        while (cameFrom.has(step)) {
          step = cameFrom.get(step)!;
          path.push(step);
        }
        path.reverse();
        return {
          reachable: true,
          pathNodeIds: path,
          totalCostFeet: Number((gScore.get(goalNodeId) ?? 0).toFixed(2)),
          exploredNodes,
        };
      }

      const neighbors = adj.get(currentId) ?? [];
      const currentCost = gScore.get(currentId) ?? Infinity;
      for (const edge of neighbors) {
        if (closed.has(edge.to)) continue;
        const neighborNode = nodeMap.get(edge.to);
        if (!neighborNode || !neighborNode.walkable) continue;

        const tentativeG = currentCost + edge.weight;
        if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
          cameFrom.set(edge.to, currentId);
          gScore.set(edge.to, tentativeG);
          const fScore = tentativeG + this.heuristicDistance(neighborNode, goalNode);
          open.push(edge.to, fScore);
        }
      }
    }

    return { reachable: false, pathNodeIds: [], totalCostFeet: Infinity, exploredNodes };
  }

  /** Proves graph connectivity across all nodes indexed 0..nodes.length-1 */
  public static proveConnectivity(nodes: ArenaGraphNode[], edges: ArenaGraphEdge[]): {
    connectedComponents: number;
    isSingleConnectedWorld: boolean;
  } {
    if (nodes.length === 0) {
      return { connectedComponents: 0, isSingleConnectedWorld: false };
    }
    const idToIndex = new Map<number, number>();
    nodes.forEach((n, idx) => idToIndex.set(n.id, idx));
    const dsu = new DisjointSetUnion(nodes.length);

    for (const edge of edges) {
      const u = idToIndex.get(edge.from);
      const v = idToIndex.get(edge.to);
      if (u !== undefined && v !== undefined) {
        dsu.union(u, v);
      }
    }

    const components = dsu.getComponentCount();
    return {
      connectedComponents: components,
      isSingleConnectedWorld: components === 1,
    };
  }
}
