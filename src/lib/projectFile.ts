import type {
  BlockType,
  ChannelId,
  FlowEdge,
  FlowNode,
  FlowProject,
  LifecycleStageId,
  StageId,
} from '../types';

/**
 * The workshop file: everything needed to pick a workshop back up later,
 * on any computer. Plain JSON so it can also be read or archived as text.
 */
export type WorkshopFile = {
  app: 'flow-studio';
  version: 1;
  exportedAt: string;
  stage: StageId;
  project: FlowProject;
};

const BLOCK_TYPES: BlockType[] = ['entry', 'message', 'wait', 'decision', 'task', 'goal', 'exit'];
const CHANNELS: ChannelId[] = ['email', 'sms', 'push', 'sales-task', 'in-app'];
const LIFECYCLE: LifecycleStageId[] = [
  'awareness',
  'consideration',
  'conversion',
  'onboarding',
  'service',
  'loyalty',
];
const STAGES: StageId[] = ['discover', 'define', 'build', 'review'];

export function buildWorkshopFile(project: FlowProject, stage: StageId): WorkshopFile {
  return {
    app: 'flow-studio',
    version: 1,
    exportedAt: new Date().toISOString(),
    stage,
    project,
  };
}

export function workshopFileName(project: FlowProject, date = new Date()): string {
  const slug =
    (project.meta.name || 'workshop')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'workshop';
  const day = date.toISOString().slice(0, 10);
  return `flow-studio-${slug}-${day}.json`;
}

export function downloadWorkshopFile(project: FlowProject, stage: StageId): string {
  const name = workshopFileName(project);
  const blob = new Blob([JSON.stringify(buildWorkshopFile(project, stage), null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return name;
}

export class WorkshopFileError extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/**
 * Read a workshop file. Accepts the current format and the older
 * "Export JSON" files (a bare project). Missing fields get safe defaults;
 * broken blocks and arrows are dropped rather than failing the import.
 */
export function parseWorkshopFile(text: string): { project: FlowProject; stage: StageId | null } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new WorkshopFileError('This file is not a Flow Studio workshop file. Choose the .json file you exported.');
  }
  if (!isObj(raw)) throw new WorkshopFileError('This file is empty or not a Flow Studio workshop file.');

  const p = raw.app === 'flow-studio' && isObj(raw.project) ? raw.project : raw;
  if (!isObj(p) || !('meta' in p || 'graph' in p || 'answers' in p)) {
    throw new WorkshopFileError('This file is not a Flow Studio workshop file. Choose the .json file you exported.');
  }

  const meta = isObj(p.meta) ? p.meta : {};
  const panels = isObj(p.panels) ? p.panels : {};
  const rules = isObj(p.rules) ? p.rules : {};
  const graph = isObj(p.graph) ? p.graph : {};

  const answers: Record<string, string> = {};
  if (isObj(p.answers)) {
    for (const [k, v] of Object.entries(p.answers)) if (typeof v === 'string') answers[k] = v;
  }

  const nodes: FlowNode[] = (Array.isArray(graph.nodes) ? graph.nodes : [])
    .filter(
      (n): n is Record<string, unknown> =>
        isObj(n) &&
        typeof n.id === 'string' &&
        isObj(n.data) &&
        BLOCK_TYPES.includes(n.data.blockType as BlockType),
    )
    .map((n) => {
      const pos = isObj(n.position) ? n.position : {};
      const d = n.data as Record<string, unknown>;
      const labels = isObj(d.branchLabels) ? d.branchLabels : null;
      return {
        id: n.id as string,
        type: 'flowBlock' as const,
        position: { x: num(pos.x), y: num(pos.y) },
        data: {
          blockType: d.blockType as BlockType,
          label: str(d.label),
          description: str(d.description),
          dayMarker: str(d.dayMarker) || undefined,
          timing: str(d.timing) || undefined,
          channel: str(d.channel) || undefined,
          branchStyle: (['yes-no', 'event-timeout', 'activated', 'custom'] as const).find(
            (s) => s === d.branchStyle,
          ),
          branchLabels: labels ? { pathA: str(labels.pathA), pathB: str(labels.pathB) } : undefined,
        },
      };
    });

  const ids = new Set(nodes.map((n) => n.id));
  const edges: FlowEdge[] = (Array.isArray(graph.edges) ? graph.edges : [])
    .filter(
      (e): e is Record<string, unknown> =>
        isObj(e) &&
        typeof e.id === 'string' &&
        ids.has(e.source as string) &&
        ids.has(e.target as string),
    )
    .map((e) => ({
      id: e.id as string,
      source: e.source as string,
      target: e.target as string,
      sourceHandle: str(e.sourceHandle) || null,
      targetHandle: str(e.targetHandle) || null,
      label: str(e.label) || undefined,
      type: 'labeled',
    }));

  const project: FlowProject = {
    meta: {
      name: str(meta.name),
      persona: str(meta.persona),
      goal: str(meta.goal),
      trigger: str(meta.trigger),
      success: str(meta.success),
      stages: (Array.isArray(meta.stages) ? meta.stages : []).filter((s): s is LifecycleStageId =>
        LIFECYCLE.includes(s as LifecycleStageId),
      ),
    },
    answers,
    panels: {
      audience: str(panels.audience),
      personalisation: str(panels.personalisation),
      dataRequirements: str(panels.dataRequirements),
      kpis: (Array.isArray(panels.kpis) ? panels.kpis : []).filter(
        (k): k is string => typeof k === 'string',
      ),
      channels: (Array.isArray(panels.channels) ? panels.channels : []).filter((c): c is ChannelId =>
        CHANNELS.includes(c as ChannelId),
      ),
    },
    rules: { entry: str(rules.entry), exit: str(rules.exit), reentry: str(rules.reentry) },
    graph: { nodes, edges },
  };

  const stage = STAGES.find((s) => s === raw.stage) ?? null;
  return { project, stage };
}

/** True when the current workshop has anything worth protecting. */
export function hasWork(project: FlowProject): boolean {
  const m = project.meta;
  return Boolean(
    m.name || m.persona || m.goal || m.trigger || m.success ||
      Object.values(project.answers).some((a) => a.trim()) ||
      project.graph.nodes.length,
  );
}
