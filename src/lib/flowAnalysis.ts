import type { FlowEdge, FlowNode } from '../types';

export const NODE_W = 240;

export function isSplit(n: FlowNode): boolean {
  return (
    n.data.blockType === 'decision' ||
    (n.data.blockType === 'wait' && Boolean(n.data.branchLabels))
  );
}

export function isTerminal(n: FlowNode): boolean {
  return n.data.blockType === 'goal' || n.data.blockType === 'exit';
}

export function outgoing(edges: FlowEdge[], nodeId: string): FlowEdge[] {
  const out = edges.filter((e) => e.source === nodeId);
  // Keep path A before path B so choices read left → right like the canvas
  const rank = (h?: string | null) => (h === 'pathA' || h === 'yes' ? 0 : h === 'pathB' || h === 'no' ? 1 : 2);
  return out.sort((a, b) => rank(a.sourceHandle) - rank(b.sourceHandle));
}

export function findStart(nodes: FlowNode[], edges: FlowEdge[]): FlowNode | undefined {
  const entry = nodes.find((n) => n.data.blockType === 'entry');
  if (entry) return entry;
  const targets = new Set(edges.map((e) => e.target));
  return nodes.find((n) => !targets.has(n.id)) ?? nodes[0];
}

export type HealthCheck = {
  id: string;
  ok: boolean;
  title: string;
  /** Plain-language explanation of why it matters, or what is wrong */
  detail: string;
  nodeIds: string[];
};

/**
 * Soft checks that teach what a well-formed flow needs.
 * Never blocking — they are prompts for the room.
 */
export function checkFlow(nodes: FlowNode[], edges: FlowEdge[]): HealthCheck[] {
  const entries = nodes.filter((n) => n.data.blockType === 'entry');
  const goals = nodes.filter((n) => n.data.blockType === 'goal');

  const deadEnds = nodes.filter(
    (n) => !isTerminal(n) && edges.every((e) => e.source !== n.id),
  );

  const halfSplits = nodes.filter((n) => {
    if (!isSplit(n)) return false;
    const out = edges.filter((e) => e.source === n.id);
    const a = out.some((e) => e.sourceHandle === 'pathA' || e.sourceHandle === 'yes');
    const b = out.some((e) => e.sourceHandle === 'pathB' || e.sourceHandle === 'no');
    return !(a && b);
  });

  const loose =
    nodes.length > 1
      ? nodes.filter((n) => edges.every((e) => e.source !== n.id && e.target !== n.id))
      : [];

  return [
    {
      id: 'entry',
      ok: entries.length === 1,
      title: 'One clear way in',
      detail:
        entries.length === 0
          ? 'Add an Entry trigger so we know what starts the journey.'
          : entries.length > 1
            ? `There are ${entries.length} entry triggers. A flow usually has one.`
            : 'The journey has a single entry trigger.',
      nodeIds: entries.slice(1).map((n) => n.id),
    },
    {
      id: 'goal',
      ok: goals.length > 0,
      title: 'Success is defined',
      detail:
        goals.length > 0
          ? 'A Goal block shows what we are measuring.'
          : 'Add a Goal block so everyone agrees what success looks like.',
      nodeIds: [],
    },
    {
      id: 'splits',
      ok: halfSplits.length === 0,
      title: 'Every decision has both paths',
      detail:
        halfSplits.length === 0
          ? 'Each decision says what happens either way.'
          : `${halfSplits.length} decision${halfSplits.length > 1 ? 's are' : ' is'} missing a path. What happens to the other group?`,
      nodeIds: halfSplits.map((n) => n.id),
    },
    {
      id: 'deadends',
      ok: deadEnds.length === 0,
      title: 'Every path ends on purpose',
      detail:
        deadEnds.length === 0
          ? 'All paths finish at a Goal or End.'
          : `${deadEnds.length} path${deadEnds.length > 1 ? 's stop' : ' stops'} without a Goal or End. Customers would be left waiting.`,
      nodeIds: deadEnds.map((n) => n.id),
    },
    {
      id: 'loose',
      ok: loose.length === 0,
      title: 'No loose blocks',
      detail:
        loose.length === 0
          ? 'Every block is connected to the journey.'
          : `${loose.length} block${loose.length > 1 ? 's are' : ' is'} not connected to anything yet.`,
      nodeIds: loose.map((n) => n.id),
    },
  ];
}

/**
 * Follow the first path at each split from the start: the "happy path".
 * Used for the review timeline.
 */
export function happyPath(nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] {
  const start = findStart(nodes, edges);
  if (!start) return [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const path: FlowNode[] = [];
  let cur: FlowNode | undefined = start;
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    path.push(cur);
    const next: FlowEdge | undefined = outgoing(edges, cur.id)[0];
    cur = next ? byId.get(next.target) : undefined;
  }
  return path;
}

/**
 * Simple layered top-down layout: depth = longest distance from a root,
 * siblings ordered by their parents' x. Good enough for workshop graphs.
 */
export function tidyLayout(nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] {
  if (nodes.length === 0) return nodes;
  const ids = new Set(nodes.map((n) => n.id));
  const valid = edges.filter((e) => ids.has(e.source) && ids.has(e.target));
  const depth = new Map<string, number>();
  const incoming = new Map<string, string[]>();
  for (const n of nodes) incoming.set(n.id, []);
  for (const e of valid) incoming.get(e.target)!.push(e.source);

  const roots = nodes.filter((n) => incoming.get(n.id)!.length === 0);
  const queue = (roots.length ? roots : [nodes[0]]).map((n) => n.id);
  for (const id of queue) depth.set(id, 0);

  // Longest-path relaxation, bounded to avoid loops
  const limit = nodes.length * nodes.length + 10;
  let steps = 0;
  while (queue.length && steps++ < limit) {
    const id = queue.shift()!;
    const d = depth.get(id)!;
    for (const e of valid.filter((x) => x.source === id)) {
      if ((depth.get(e.target) ?? -1) < d + 1 && d + 1 < nodes.length) {
        depth.set(e.target, d + 1);
        queue.push(e.target);
      }
    }
  }
  for (const n of nodes) if (!depth.has(n.id)) depth.set(n.id, 0);

  // Columns: the happy path is the spine (column 0); branches step sideways.
  const spine = new Set(happyPath(nodes, valid).map((n) => n.id));
  const GAP_X = 70;
  const GAP_Y = 210;
  const column = new Map<string, number>();
  const taken = new Set<string>();
  const order = [...nodes].sort((a, b) => depth.get(a.id)! - depth.get(b.id)!);

  for (const n of order) {
    const d = depth.get(n.id)!;
    let col = 0;
    if (!spine.has(n.id)) {
      const e = valid.find((x) => x.target === n.id && column.has(x.source));
      const base = e ? column.get(e.source)! : 1;
      const step = e?.sourceHandle === 'pathA' || e?.sourceHandle === 'yes' ? -1 : 1;
      col = e ? base + step : base;
      if (col === 0) col = step;
    }
    while (taken.has(`${d}:${col}`)) col += col >= 0 ? 1 : -1;
    taken.add(`${d}:${col}`);
    column.set(n.id, col);
  }

  return nodes.map((n) => ({
    ...n,
    position: { x: column.get(n.id)! * (NODE_W + GAP_X), y: depth.get(n.id)! * GAP_Y },
  }));
}

/** Parse "D14" style markers to a number of days. */
export function dayOf(marker?: string): number | null {
  if (!marker) return null;
  const m = /d\s*(\d+)/i.exec(marker);
  return m ? Number(m[1]) : null;
}
