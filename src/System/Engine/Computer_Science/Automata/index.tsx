/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Computer_Science/Automata/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Formal Automata: Deterministic Finite State Machines (FSM),
 * Pushdown Automata (PDA) for reversible nested course/building transitions,
 * and Markov Chains for stochastic AI/environmental transitions.
 */

export interface FSMTransition<TState extends string, TEvent extends string> {
  from: TState;
  event: TEvent;
  to: TState;
  guard?: () => boolean;
  onTransition?: () => void;
}

export class FiniteStateMachine<TState extends string, TEvent extends string> {
  private currentState: TState;
  private transitionMap: Map<string, FSMTransition<TState, TEvent>> = new Map();
  private history: TState[];

  constructor(initialState: TState, transitions: FSMTransition<TState, TEvent>[]) {
    this.currentState = initialState;
    this.history = [initialState];
    for (const t of transitions) {
      this.transitionMap.set(`${t.from}::${t.event}`, t);
    }
  }

  public getState(): TState {
    return this.currentState;
  }

  public getHistory(): readonly TState[] {
    return this.history;
  }

  public canTransition(event: TEvent): boolean {
    const t = this.transitionMap.get(`${this.currentState}::${event}`);
    if (!t) return false;
    return t.guard ? t.guard() : true;
  }

  public dispatch(event: TEvent): TState {
    const t = this.transitionMap.get(`${this.currentState}::${event}`);
    if (!t) return this.currentState;
    if (t.guard && !t.guard()) return this.currentState;

    this.currentState = t.to;
    this.history.push(t.to);
    if (this.history.length > 64) {
      this.history.shift();
    }
    if (t.onTransition) t.onTransition();
    return this.currentState;
  }
}

/**
 * Pushdown Automaton (PDA) for nested area/course traversal stacks
 * (e.g., WandasWarpHouse -> DecisionZone -> InitialPath -> PinkHouse -> Course).
 */
export class PushdownAutomaton<TState> {
  private stack: TState[];

  constructor(initialBottom: TState) {
    this.stack = [initialBottom];
  }

  public current(): TState {
    return this.stack[this.stack.length - 1];
  }

  public push(state: TState): void {
    if (this.stack[this.stack.length - 1] !== state) {
      this.stack.push(state);
    }
  }

  public pop(): TState | undefined {
    if (this.stack.length <= 1) return this.stack[0];
    return this.stack.pop();
  }

  public depth(): number {
    return this.stack.length;
  }

  public snapshot(): readonly TState[] {
    return [...this.stack];
  }
}

export class MarkovChainEngine<TState extends string> {
  private matrix: Map<TState, Array<{ state: TState; probability: number }>> = new Map();

  public setTransitions(
    from: TState,
    edges: Array<{ state: TState; probability: number }>
  ): void {
    const sum = edges.reduce((acc, e) => acc + e.probability, 0);
    const normalized =
      sum > 0
        ? edges.map((e) => ({ state: e.state, probability: e.probability / sum }))
        : edges;
    this.matrix.set(from, normalized);
  }

  public step(current: TState, rng: () => number = Math.random): TState {
    const edges = this.matrix.get(current);
    if (!edges || edges.length === 0) return current;
    const r = rng();
    let cumulative = 0;
    for (const edge of edges) {
      cumulative += edge.probability;
      if (r <= cumulative) return edge.state;
    }
    return edges[edges.length - 1].state;
  }
}
