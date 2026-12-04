import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useReactFlow,
  ReactFlowProvider,
  type Connection,
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { MousePointerClick, Sparkles } from 'lucide-react';
import { BlockNode } from './BlockNode';
import { LabeledEdge } from './LabeledEdge';
import { useFlowStore, type SimState } from '../../store/useFlowStore';
import { getBlockMeta } from '../../data/blockTypes';
import { NODE_W, findStart } from '../../lib/flowAnalysis';
import type { BlockType, FlowEdge, FlowNode } from '../../types';

const nodeTypes = { flowBlock: BlockNode };
const edgeTypes = { labeled: LabeledEdge, smoothstep: LabeledEdge };

const EDGE_GREY = '#7A8A99';
const EDGE_LIVE = '#00BAD7';

function migrateHandle(h?: string | null): string | undefined {
  if (h === 'yes') return 'pathA';
  if (h === 'no') return 'pathB';
  return h ?? undefined;
}

function toRFNodes(nodes: FlowNode[], sim: SimState | null): Node[] {
  const trail = new Set(sim?.trail ?? []);
  return nodes.map((n) => {
    let className: string | undefined;
    if (sim) {
      className =
        n.id === sim.currentId ? 'sim-current' : trail.has(n.id) ? 'sim-visited' : 'sim-dim';
    }
    return {
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
      className,
      draggable: !sim,
      selectable: !sim,
    };
  });
}

function toRFEdges(edges: FlowEdge[], sim: SimState | null): Edge[] {
  const walked = new Set(sim?.edgesTaken ?? []);
  return edges.map((e) => {
    const isWalked = walked.has(e.id);
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: migrateHandle(e.sourceHandle),
      targetHandle: e.targetHandle ?? undefined,
      label: e.label,
      type: 'labeled',
      data: { walked: isWalked, dim: Boolean(sim) && !isWalked },
      animated: isWalked,
      selectable: !sim,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 16,
        height: 16,
        color: isWalked ? EDGE_LIVE : EDGE_GREY,
      },
    };
  });
}

function fromRF(nodes: Node[], edges: Edge[]): { nodes: FlowNode[]; edges: FlowEdge[] } {
  return {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: 'flowBlock' as const,
      position: n.position,
      data: n.data as FlowNode['data'],
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
      label: typeof e.label === 'string' ? e.label : undefined,
      type: 'labeled',
    })),
  };
}

function CanvasInner() {
  const projectNodes = useFlowStore((s) => s.project.graph.nodes);
  const projectEdges = useFlowStore((s) => s.project.graph.edges);
  const sim = useFlowStore((s) => s.sim);
  const focusRequest = useFlowStore((s) => s.focusRequest);
  const setGraph = useFlowStore((s) => s.setGraph);
  const addNode = useFlowStore((s) => s.addNode);
  const addSplitNode = useFlowStore((s) => s.addSplitNode);
  const loadSample = useFlowStore((s) => s.loadSample);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const setSelectedEdgeId = useFlowStore((s) => s.setSelectedEdgeId);
  const { screenToFlowPosition, setCenter, fitView } = useReactFlow();

  const nodes = useMemo(() => toRFNodes(projectNodes, sim), [projectNodes, sim]);
  const edges = useMemo(() => toRFEdges(projectEdges, sim), [projectEdges, sim]);

  const centerOn = useCallback(
    (id: string, zoom = 0.95) => {
      const n = useFlowStore.getState().project.graph.nodes.find((x) => x.id === id);
      if (!n) return;
      setCenter(n.position.x + NODE_W / 2, n.position.y + 80, { zoom, duration: 550 });
    },
    [setCenter],
  );

  // Follow the walker
  useEffect(() => {
    if (sim) centerOn(sim.currentId, 0.95);
  }, [sim?.currentId, sim, centerOn]);

  // Focus requests from the health check
  useEffect(() => {
    if (focusRequest) centerOn(focusRequest.id, 0.9);
  }, [focusRequest, centerOn]);

  // Open on the start of the journey at a readable zoom, not the whole map
  const graphKey = projectNodes.length === 0 ? 'empty' : projectNodes[0].id;
  const lastKey = useRef<string | null>(null);
  useEffect(() => {
    if (lastKey.current === graphKey || projectNodes.length === 0) return;
    lastKey.current = graphKey;
    const start = findStart(projectNodes, projectEdges);
    const t = setTimeout(() => {
      if (projectNodes.length <= 6 || !start) {
        fitView({ padding: 0.25, maxZoom: 1, duration: 300 });
      } else {
        const firstRows = projectNodes
          .filter((n) => n.position.y <= start.position.y + 640)
          .map((n) => ({ id: n.id }));
        fitView({ nodes: firstRows, padding: 0.2, maxZoom: 0.95, duration: 300 });
      }
    }, 40);
    return () => clearTimeout(t);
  }, [graphKey, projectNodes, projectEdges, fitView]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      const next = changes.applyTo(nodes);
      const mapped = fromRF(next, edges);

      const removals = changes.getByType('remove');
      const positions = changes.getByType('position');
      const dragEnd = positions.some(
        (c) => 'dragging' in c && (c as { dragging?: boolean }).dragging === false,
      );
      const dragging = positions.some(
        (c) => 'dragging' in c && (c as { dragging?: boolean }).dragging === true,
      );

      if (removals.length > 0 || dragEnd) {
        setGraph(mapped.nodes, mapped.edges, true);
      } else if (dragging || positions.length > 0) {
        setGraph(mapped.nodes, mapped.edges, false);
      } else if (changes.getByType('add').length > 0 || changes.getByType('replace').length > 0) {
        setGraph(mapped.nodes, mapped.edges, false);
      }
    },
    [nodes, edges, setGraph],
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      const next = changes.applyTo(edges);
      const mapped = fromRF(nodes, next);
      const removed = changes.getByType('remove').length > 0;
      if (removed || changes.getByType('add').length > 0) {
        setGraph(mapped.nodes, mapped.edges, removed);
      }
    },
    [nodes, edges, setGraph],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const sourceNode = projectNodes.find((n) => n.id === connection.source);
      let label: string | undefined;
      const handle = connection.sourceHandle;
      if (handle === 'pathA' || handle === 'yes') {
        label = sourceNode?.data.branchLabels?.pathA ?? 'Yes';
      } else if (handle === 'pathB' || handle === 'no') {
        label = sourceNode?.data.branchLabels?.pathB ?? 'No';
      }
      const next = addEdge(
        {
          ...connection,
          sourceHandle: migrateHandle(connection.sourceHandle),
          id: `e-${connection.source}-${connection.target}-${connection.sourceHandle ?? 'out'}`,
          type: 'labeled',
          label,
        },
        edges,
      );
      const mapped = fromRF(nodes, next);
      setGraph(mapped.nodes, mapped.edges, true);
    },
    [nodes, edges, setGraph, projectNodes],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/flow-block') as BlockType;
      if (!type) return;
      const p = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const position = { x: p.x - NODE_W / 2, y: p.y - 30 };
      if (type === 'decision') {
        addSplitNode('decision', position, 'yes-no');
      } else if (type === 'wait' && e.altKey) {
        // Alt+drop wait = wait-until with Event / Timeout split
        addSplitNode('wait', position, 'event-timeout');
      } else {
        addNode(type, position);
      }
    },
    [screenToFlowPosition, addNode, addSplitNode],
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div className={`flow-canvas${sim ? ' is-walking' : ''}`} onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, n) => !sim && setSelectedNodeId(n.id)}
        onEdgeClick={(_, e) => !sim && setSelectedEdgeId(e.id)}
        onPaneClick={() => {
          if (sim) return;
          setSelectedNodeId(null);
          setSelectedEdgeId(null);
        }}
        nodesConnectable={!sim}
        minZoom={0.25}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        connectionLineStyle={{ stroke: '#027C93', strokeWidth: 2 }}
        deleteKeyCode={null}
      >
        <Background color="#9FD8E2" gap={24} size={1.4} />
        <Controls showInteractive={false} position="bottom-left" />
        <MiniMap
          style={{ width: 150, height: 110 }}
          pannable
          zoomable
          position="bottom-right"
          nodeColor={(n) => {
            const t = (n.data as { blockType?: BlockType })?.blockType;
            return t ? getBlockMeta(t).colour : '#027C93';
          }}
          nodeBorderRadius={6}
          maskColor="rgba(240,250,251,0.72)"
        />
      </ReactFlow>
      {projectNodes.length === 0 && (
        <div className="canvas-empty">
          <div className="canvas-empty-card">
            <h3>Start the journey here</h3>
            <p>
              Drag a <strong>Start</strong> block from the shelf on the left, or click any block to
              add it. Not sure where to begin? Open a finished example and walk through it as a
              customer.
            </p>
            <div className="canvas-empty-actions">
              <button type="button" className="btn btn-primary" onClick={loadSample}>
                <Sparkles size={16} /> Open merchant onboarding example
              </button>
              <span className="hint">
                <MousePointerClick size={14} /> Or drop your first block
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function FlowCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
