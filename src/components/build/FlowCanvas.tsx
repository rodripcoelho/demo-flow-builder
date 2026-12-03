import { useCallback, useMemo, useRef } from 'react';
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
import { BlockNode } from './BlockNode';
import { LabeledEdge } from './LabeledEdge';
import { useFlowStore } from '../../store/useFlowStore';
import type { BlockType, FlowEdge, FlowNode } from '../../types';

const nodeTypes = { flowBlock: BlockNode };
const edgeTypes = { labeled: LabeledEdge, smoothstep: LabeledEdge };

function migrateHandle(h?: string | null): string | undefined {
  if (h === 'yes') return 'pathA';
  if (h === 'no') return 'pathB';
  return h ?? undefined;
}

function toRFNodes(nodes: FlowNode[]): Node[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: n.position,
    data: n.data,
  }));
}

function toRFEdges(edges: FlowEdge[]): Edge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: migrateHandle(e.sourceHandle),
    targetHandle: e.targetHandle ?? undefined,
    label: e.label,
    type: 'labeled',
    markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: '#027C93' },
    style: { stroke: '#595959', strokeWidth: 2.25 },
  }));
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
  const setGraph = useFlowStore((s) => s.setGraph);
  const addNode = useFlowStore((s) => s.addNode);
  const addSplitNode = useFlowStore((s) => s.addSplitNode);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const setSelectedEdgeId = useFlowStore((s) => s.setSelectedEdgeId);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useMemo(() => toRFNodes(projectNodes), [projectNodes]);
  const edges = useMemo(() => toRFEdges(projectEdges), [projectEdges]);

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
          markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: '#027C93' },
          style: { stroke: '#595959', strokeWidth: 2.25 },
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
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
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
    <div className="flow-canvas-wrap" ref={wrapperRef}>
      <div className="canvas-title-bar">
        <div>
          <h2>Flow – Journey Steps</h2>
          <p className="hint">
            Drop a <strong>Decision</strong> to auto-create two labeled paths with arrows. Drag
            from a path chip to connect more steps. Wait blocks can also split (Event occurs /
            Timeout).
          </p>
        </div>
      </div>
      <div className="flow-canvas" onDrop={onDrop} onDragOver={onDragOver}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, n) => setSelectedNodeId(n.id)}
          onEdgeClick={(_, e) => setSelectedEdgeId(e.id)}
          onPaneClick={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{
            type: 'labeled',
            markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: '#027C93' },
          }}
          connectionLineStyle={{ stroke: '#027C93', strokeWidth: 2 }}
        >
          <Background color="#05A8C7" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              const t = (n.data as { blockType?: string })?.blockType;
              const map: Record<string, string> = {
                entry: '#2E7D32',
                message: '#1565C0',
                wait: '#EF6C00',
                decision: '#EF6C00',
                task: '#C2185B',
                goal: '#C2185B',
                exit: '#C62828',
              };
              return map[t ?? ''] ?? '#027C93';
            }}
            maskColor="rgba(240,250,251,0.7)"
          />
        </ReactFlow>
        {nodes.length === 0 && (
          <div className="canvas-empty">
            <p>Drop blocks here — or load the merchant onboarding example.</p>
          </div>
        )}
      </div>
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
