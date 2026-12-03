import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { labelsForStyle } from '../data/branchStyles';
import { createSampleProject } from '../data/sampleMerchantOnboarding';
import type {
  BlockType,
  BranchStyle,
  ChannelId,
  FlowEdge,
  FlowNode,
  FlowNodeData,
  FlowProject,
  LifecycleStageId,
  StageId,
} from '../types';

type HistorySnapshot = {
  nodes: FlowNode[];
  edges: FlowEdge[];
};

type FlowStore = {
  stage: StageId;
  presenterMode: boolean;
  showTips: boolean;
  showWatchFor: boolean;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  project: FlowProject;
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  setStage: (stage: StageId) => void;
  togglePresenterMode: () => void;
  toggleTips: () => void;
  toggleWatchFor: () => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;

  updateMeta: (patch: Partial<FlowProject['meta']>) => void;
  toggleLifecycleStage: (id: LifecycleStageId) => void;
  setAnswer: (id: string, value: string) => void;
  updatePanels: (patch: Partial<FlowProject['panels']>) => void;
  toggleChannel: (id: ChannelId) => void;
  updateRules: (patch: Partial<FlowProject['rules']>) => void;
  setKpis: (kpis: string[]) => void;

  setGraph: (nodes: FlowNode[], edges: FlowEdge[], pushHistory?: boolean) => void;
  addNode: (blockType: BlockType, position: { x: number; y: number }) => void;
  /** Drop a decision/wait-until split and auto-wire both labeled paths. */
  addSplitNode: (
    blockType: 'decision' | 'wait',
    position: { x: number; y: number },
    style?: BranchStyle,
  ) => void;
  ensureSplitPaths: (nodeId: string) => void;
  updateNodeData: (id: string, patch: Partial<FlowNodeData>) => void;
  updateEdgeLabel: (edgeId: string, label: string) => void;
  deleteSelectedNode: () => void;
  duplicateSelectedNode: () => void;
  undo: () => void;
  redo: () => void;

  loadSample: () => void;
  clearCanvas: () => void;
  startOver: () => void;
  exportJson: () => string;
};

const emptyProject = (): FlowProject => ({
  meta: {
    name: '',
    persona: '',
    goal: '',
    trigger: '',
    success: '',
    stages: [],
  },
  answers: {},
  panels: {
    audience: '',
    personalisation: '',
    dataRequirements: '',
    kpis: [],
    channels: ['email', 'sales-task'],
  },
  rules: { entry: '', exit: '', reentry: '' },
  graph: { nodes: [], edges: [] },
});

let nodeSeq = 1;

function defaultLabel(type: BlockType): { label: string; description: string } {
  const map: Record<BlockType, { label: string; description: string }> = {
    entry: { label: 'START — Entry', description: 'Describe what starts the journey' },
    message: { label: 'SEND EMAIL', description: 'What should the message say?' },
    wait: { label: 'WAIT', description: 'Duration or until event' },
    decision: { label: 'DECISION', description: 'What are we checking?' },
    task: { label: 'UPDATE / TASK', description: 'Record update or handoff' },
    goal: { label: 'GOAL', description: 'What success looks like here' },
    exit: { label: 'STOP', description: 'End of journey' },
  };
  return map[type];
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${nodeSeq++}`;
}

function makeSplitBundle(
  blockType: 'decision' | 'wait',
  position: { x: number; y: number },
  style: BranchStyle = blockType === 'wait' ? 'event-timeout' : 'yes-no',
): { nodes: FlowNode[]; edges: FlowEdge[]; rootId: string } {
  const labels = labelsForStyle(style);
  const rootId = nextId('node');
  const aId = nextId('node');
  const bId = nextId('node');
  const { label, description } = defaultLabel(blockType);

  const root: FlowNode = {
    id: rootId,
    type: 'flowBlock',
    position,
    data: {
      blockType,
      label: blockType === 'wait' ? 'WAIT until event' : label,
      description:
        blockType === 'wait'
          ? 'Pause until an event — or take the timeout path'
          : description,
      branchStyle: style,
      branchLabels: labels,
      timing: blockType === 'wait' ? 'Until event' : undefined,
    },
  };

  const pathA: FlowNode = {
    id: aId,
    type: 'flowBlock',
    position: { x: position.x - 160, y: position.y + 160 },
    data: {
      blockType: 'message',
      label: 'SEND EMAIL',
      description: `${labels.pathA} path — what happens next?`,
    },
  };

  const pathB: FlowNode = {
    id: bId,
    type: 'flowBlock',
    position: { x: position.x + 160, y: position.y + 160 },
    data: {
      blockType: 'message',
      label: 'SEND EMAIL',
      description: `${labels.pathB} path — what happens next?`,
    },
  };

  const edges: FlowEdge[] = [
    {
      id: nextId('e'),
      source: rootId,
      target: aId,
      sourceHandle: 'pathA',
      label: labels.pathA,
      type: 'labeled',
    },
    {
      id: nextId('e'),
      source: rootId,
      target: bId,
      sourceHandle: 'pathB',
      label: labels.pathB,
      type: 'labeled',
    },
  ];

  return { nodes: [root, pathA, pathB], edges, rootId };
}

function snapshot(project: FlowProject): HistorySnapshot {
  return {
    nodes: project.graph.nodes.map((n) => ({
      ...n,
      data: { ...n.data },
      position: { ...n.position },
    })),
    edges: project.graph.edges.map((e) => ({ ...e })),
  };
}

function syncRulesFromAnswers(project: FlowProject): FlowProject {
  const a = project.answers;
  return {
    ...project,
    rules: {
      entry: a.q2 || project.rules.entry,
      exit: a.q4 || project.rules.exit,
      reentry: a.q5 || project.rules.reentry,
    },
    panels: {
      ...project.panels,
      audience:
        project.panels.audience ||
        (project.meta.persona ? `Persona: ${project.meta.persona}` : ''),
      kpis:
        project.panels.kpis.length > 0
          ? project.panels.kpis
          : project.meta.success
            ? project.meta.success.split('·').map((s) => s.trim()).filter(Boolean)
            : [],
    },
  };
}

export const useFlowStore = create<FlowStore>()(
  persist(
    (set, get) => ({
      stage: 'discover',
      presenterMode: false,
      showTips: false,
      showWatchFor: false,
      selectedNodeId: null,
      selectedEdgeId: null,
      project: emptyProject(),
      past: [],
      future: [],

      setStage: (stage) => {
        const project = syncRulesFromAnswers(get().project);
        set({ stage, project });
      },
      togglePresenterMode: () => set((s) => ({ presenterMode: !s.presenterMode })),
      toggleTips: () => set((s) => ({ showTips: !s.showTips })),
      toggleWatchFor: () => set((s) => ({ showWatchFor: !s.showWatchFor })),
      setSelectedNodeId: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
      setSelectedEdgeId: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),

      updateMeta: (patch) =>
        set((s) => ({ project: { ...s.project, meta: { ...s.project.meta, ...patch } } })),

      toggleLifecycleStage: (id) =>
        set((s) => {
          const stages = s.project.meta.stages.includes(id)
            ? s.project.meta.stages.filter((x) => x !== id)
            : [...s.project.meta.stages, id];
          return { project: { ...s.project, meta: { ...s.project.meta, stages } } };
        }),

      setAnswer: (id, value) =>
        set((s) => {
          const answers = { ...s.project.answers, [id]: value };
          const project = syncRulesFromAnswers({ ...s.project, answers });
          return { project };
        }),

      updatePanels: (patch) =>
        set((s) => ({
          project: { ...s.project, panels: { ...s.project.panels, ...patch } },
        })),

      toggleChannel: (id) =>
        set((s) => {
          const channels = s.project.panels.channels.includes(id)
            ? s.project.panels.channels.filter((c) => c !== id)
            : [...s.project.panels.channels, id];
          return {
            project: {
              ...s.project,
              panels: { ...s.project.panels, channels },
            },
          };
        }),

      updateRules: (patch) =>
        set((s) => ({
          project: { ...s.project, rules: { ...s.project.rules, ...patch } },
        })),

      setKpis: (kpis) =>
        set((s) => ({
          project: { ...s.project, panels: { ...s.project.panels, kpis } },
        })),

      setGraph: (nodes, edges, pushHistory = true) =>
        set((s) => {
          const past = pushHistory ? [...s.past, snapshot(s.project)].slice(-40) : s.past;
          return {
            past,
            future: pushHistory ? [] : s.future,
            project: { ...s.project, graph: { nodes, edges } },
          };
        }),

      addNode: (blockType, position) => {
        if (blockType === 'decision') {
          get().addSplitNode('decision', position, 'yes-no');
          return;
        }
        const { label, description } = defaultLabel(blockType);
        const id = nextId('node');
        const node: FlowNode = {
          id,
          type: 'flowBlock',
          position,
          data: { blockType, label, description },
        };
        const s = get();
        get().setGraph([...s.project.graph.nodes, node], s.project.graph.edges, true);
        set({ selectedNodeId: id, selectedEdgeId: null });
      },

      addSplitNode: (blockType, position, style) => {
        const bundle = makeSplitBundle(blockType, position, style);
        const s = get();
        get().setGraph(
          [...s.project.graph.nodes, ...bundle.nodes],
          [...s.project.graph.edges, ...bundle.edges],
          true,
        );
        set({ selectedNodeId: bundle.rootId, selectedEdgeId: null });
      },

      ensureSplitPaths: (nodeId) => {
        const s = get();
        const node = s.project.graph.nodes.find((n) => n.id === nodeId);
        if (!node || (node.data.blockType !== 'decision' && node.data.blockType !== 'wait')) {
          return;
        }
        const style = node.data.branchStyle ?? 'yes-no';
        const labels = node.data.branchLabels ?? labelsForStyle(style);
        let nodes = s.project.graph.nodes.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                data: {
                  ...n.data,
                  branchStyle: style,
                  branchLabels: labels,
                },
              }
            : n,
        );
        let edges = [...s.project.graph.edges];

        const hasA = edges.some((e) => e.source === nodeId && e.sourceHandle === 'pathA');
        const hasB = edges.some((e) => e.source === nodeId && e.sourceHandle === 'pathB');

        if (!hasA) {
          const aId = nextId('node');
          nodes = [
            ...nodes,
            {
              id: aId,
              type: 'flowBlock',
              position: { x: node.position.x - 160, y: node.position.y + 160 },
              data: {
                blockType: 'message',
                label: 'SEND EMAIL',
                description: `${labels.pathA} path — what happens next?`,
              },
            },
          ];
          edges = [
            ...edges,
            {
              id: nextId('e'),
              source: nodeId,
              target: aId,
              sourceHandle: 'pathA',
              label: labels.pathA,
              type: 'labeled',
            },
          ];
        }
        if (!hasB) {
          const bId = nextId('node');
          nodes = [
            ...nodes,
            {
              id: bId,
              type: 'flowBlock',
              position: { x: node.position.x + 160, y: node.position.y + 160 },
              data: {
                blockType: 'message',
                label: 'SEND EMAIL',
                description: `${labels.pathB} path — what happens next?`,
              },
            },
          ];
          edges = [
            ...edges,
            {
              id: nextId('e'),
              source: nodeId,
              target: bId,
              sourceHandle: 'pathB',
              label: labels.pathB,
              type: 'labeled',
            },
          ];
        }

        // Sync labels on existing path edges
        edges = edges.map((e) => {
          if (e.source !== nodeId) return e;
          if (e.sourceHandle === 'pathA') return { ...e, label: labels.pathA, type: 'labeled' };
          if (e.sourceHandle === 'pathB') return { ...e, label: labels.pathB, type: 'labeled' };
          // migrate legacy yes/no handles
          if (e.sourceHandle === 'yes')
            return { ...e, sourceHandle: 'pathA', label: labels.pathA, type: 'labeled' };
          if (e.sourceHandle === 'no')
            return { ...e, sourceHandle: 'pathB', label: labels.pathB, type: 'labeled' };
          return e;
        });

        get().setGraph(nodes, edges, true);
      },

      updateNodeData: (id, patch) =>
        set((s) => {
          const nodes = s.project.graph.nodes.map((n) => {
            if (n.id !== id) return n;
            let data = { ...n.data, ...patch };
            if (patch.branchStyle) {
              data = {
                ...data,
                branchLabels: labelsForStyle(patch.branchStyle, data.branchLabels),
              };
            }
            return { ...n, data };
          });
          const updated = nodes.find((n) => n.id === id);
          let edges = s.project.graph.edges;
          if (updated?.data.branchLabels) {
            const { pathA, pathB } = updated.data.branchLabels;
            edges = edges.map((e) => {
              if (e.source !== id) return e;
              if (e.sourceHandle === 'pathA' || e.sourceHandle === 'yes') {
                return { ...e, sourceHandle: 'pathA', label: pathA, type: 'labeled' };
              }
              if (e.sourceHandle === 'pathB' || e.sourceHandle === 'no') {
                return { ...e, sourceHandle: 'pathB', label: pathB, type: 'labeled' };
              }
              return e;
            });
          }
          return {
            project: { ...s.project, graph: { nodes, edges } },
          };
        }),

      updateEdgeLabel: (edgeId, label) =>
        set((s) => ({
          project: {
            ...s.project,
            graph: {
              ...s.project.graph,
              edges: s.project.graph.edges.map((e) =>
                e.id === edgeId ? { ...e, label, type: 'labeled' } : e,
              ),
            },
          },
        })),

      deleteSelectedNode: () => {
        const { selectedNodeId, project } = get();
        if (!selectedNodeId) return;
        const nodes = project.graph.nodes.filter((n) => n.id !== selectedNodeId);
        const edges = project.graph.edges.filter(
          (e) => e.source !== selectedNodeId && e.target !== selectedNodeId,
        );
        get().setGraph(nodes, edges, true);
        set({ selectedNodeId: null });
      },

      duplicateSelectedNode: () => {
        const { selectedNodeId, project } = get();
        if (!selectedNodeId) return;
        const src = project.graph.nodes.find((n) => n.id === selectedNodeId);
        if (!src) return;
        const id = nextId('node');
        const node: FlowNode = {
          ...src,
          id,
          position: { x: src.position.x + 40, y: src.position.y + 40 },
          data: { ...src.data },
        };
        get().setGraph([...project.graph.nodes, node], project.graph.edges, true);
        set({ selectedNodeId: id, selectedEdgeId: null });
      },

      undo: () => {
        const { past, project, future } = get();
        if (past.length === 0) return;
        const prev = past[past.length - 1];
        set({
          past: past.slice(0, -1),
          future: [snapshot(project), ...future].slice(0, 40),
          project: { ...project, graph: { nodes: prev.nodes, edges: prev.edges } },
          selectedNodeId: null,
          selectedEdgeId: null,
        });
      },

      redo: () => {
        const { past, project, future } = get();
        if (future.length === 0) return;
        const next = future[0];
        set({
          future: future.slice(1),
          past: [...past, snapshot(project)].slice(-40),
          project: { ...project, graph: { nodes: next.nodes, edges: next.edges } },
          selectedNodeId: null,
          selectedEdgeId: null,
        });
      },

      loadSample: () => {
        const sample = createSampleProject();
        set({
          project: sample,
          past: [],
          future: [],
          selectedNodeId: null,
          selectedEdgeId: null,
          stage: 'build',
        });
      },

      clearCanvas: () => {
        get().setGraph([], [], true);
        set({ selectedNodeId: null, selectedEdgeId: null });
      },

      startOver: () =>
        set({
          stage: 'discover',
          project: emptyProject(),
          past: [],
          future: [],
          selectedNodeId: null,
          selectedEdgeId: null,
          presenterMode: false,
        }),

      exportJson: () => JSON.stringify(get().project, null, 2),
    }),
    {
      name: 'asugo-flow-studio',
      partialize: (s) => ({
        stage: s.stage,
        project: s.project,
        presenterMode: s.presenterMode,
        showTips: s.showTips,
        showWatchFor: s.showWatchFor,
      }),
    },
  ),
);
