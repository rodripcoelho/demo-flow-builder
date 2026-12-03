import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSampleProject } from '../data/sampleMerchantOnboarding';
import type {
  BlockType,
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
  project: FlowProject;
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  setStage: (stage: StageId) => void;
  togglePresenterMode: () => void;
  toggleTips: () => void;
  toggleWatchFor: () => void;
  setSelectedNodeId: (id: string | null) => void;

  updateMeta: (patch: Partial<FlowProject['meta']>) => void;
  toggleLifecycleStage: (id: LifecycleStageId) => void;
  setAnswer: (id: string, value: string) => void;
  updatePanels: (patch: Partial<FlowProject['panels']>) => void;
  toggleChannel: (id: ChannelId) => void;
  updateRules: (patch: Partial<FlowProject['rules']>) => void;
  setKpis: (kpis: string[]) => void;

  setGraph: (nodes: FlowNode[], edges: FlowEdge[], pushHistory?: boolean) => void;
  addNode: (blockType: BlockType, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, patch: Partial<FlowNodeData>) => void;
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
      setSelectedNodeId: (id) => set({ selectedNodeId: id }),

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
        const { label, description } = defaultLabel(blockType);
        const id = `node-${Date.now()}-${nodeSeq++}`;
        const node: FlowNode = {
          id,
          type: 'flowBlock',
          position,
          data: { blockType, label, description },
        };
        const s = get();
        const nodes = [...s.project.graph.nodes, node];
        let edges = [...s.project.graph.edges];

        if (blockType === 'decision') {
          // Decision blocks get yes/no handles; branches added by user
        }

        get().setGraph(nodes, edges, true);
        set({ selectedNodeId: id });
      },

      updateNodeData: (id, patch) =>
        set((s) => ({
          project: {
            ...s.project,
            graph: {
              ...s.project.graph,
              nodes: s.project.graph.nodes.map((n) =>
                n.id === id ? { ...n, data: { ...n.data, ...patch } } : n,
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
        const id = `node-${Date.now()}-${nodeSeq++}`;
        const node: FlowNode = {
          ...src,
          id,
          position: { x: src.position.x + 40, y: src.position.y + 40 },
          data: { ...src.data },
        };
        get().setGraph([...project.graph.nodes, node], project.graph.edges, true);
        set({ selectedNodeId: id });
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
        });
      },

      loadSample: () => {
        const sample = createSampleProject();
        set({
          project: sample,
          past: [],
          future: [],
          selectedNodeId: null,
          stage: 'build',
        });
      },

      clearCanvas: () => {
        const s = get();
        get().setGraph([], [], true);
        set({ selectedNodeId: null });
        void s;
      },

      startOver: () =>
        set({
          stage: 'discover',
          project: emptyProject(),
          past: [],
          future: [],
          selectedNodeId: null,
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
