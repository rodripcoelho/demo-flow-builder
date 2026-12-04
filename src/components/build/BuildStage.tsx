import { Footprints, GitFork, LayoutGrid, Redo2, Timer, Trash, Undo2 } from 'lucide-react';
import { useFlowStore } from '../../store/useFlowStore';
import { isSplit, isTerminal } from '../../lib/flowAnalysis';
import type { BlockType } from '../../types';
import { BlockPalette } from './BlockPalette';
import { FlowCanvas } from './FlowCanvas';
import { Inspector } from './Inspector';
import { ContextRail } from './SidePanels';
import { WalkPanel } from './WalkPanel';

export function BuildStage() {
  const addNode = useFlowStore((s) => s.addNode);
  const addSplitNode = useFlowStore((s) => s.addSplitNode);
  const clearCanvas = useFlowStore((s) => s.clearCanvas);
  const undo = useFlowStore((s) => s.undo);
  const redo = useFlowStore((s) => s.redo);
  const tidy = useFlowStore((s) => s.tidy);
  const startSim = useFlowStore((s) => s.startSim);
  const sim = useFlowStore((s) => s.sim);
  const canUndo = useFlowStore((s) => s.past.length > 0);
  const canRedo = useFlowStore((s) => s.future.length > 0);
  const hasNodes = useFlowStore((s) => s.project.graph.nodes.length > 0);
  const hasSelection = useFlowStore((s) => Boolean(s.selectedNodeId || s.selectedEdgeId));
  const presenterMode = useFlowStore((s) => s.presenterMode);
  const name = useFlowStore((s) => s.project.meta.name);

  /**
   * Clicked blocks continue the story: they go after the selected block, or
   * after the lowest open end, and get an arrow automatically.
   */
  const placement = (): { position: { x: number; y: number }; from?: string } => {
    const { project, selectedNodeId } = useFlowStore.getState();
    const { nodes, edges } = project.graph;
    if (nodes.length === 0) return { position: { x: 0, y: 0 } };
    const open = (id: string) => edges.every((e) => e.source !== id);
    const canChain = (n: (typeof nodes)[number]) =>
      !isSplit(n) && !isTerminal(n) && open(n.id);
    const selected = nodes.find((n) => n.id === selectedNodeId);
    const anchor =
      selected && canChain(selected)
        ? selected
        : nodes.filter(canChain).sort((a, b) => b.position.y - a.position.y)[0];
    if (anchor) {
      return { position: { x: anchor.position.x, y: anchor.position.y + 210 }, from: anchor.id };
    }
    const lowest = nodes.reduce((a, b) => (b.position.y > a.position.y ? b : a));
    return { position: { x: lowest.position.x, y: lowest.position.y + 230 } };
  };

  const onAdd = (type: BlockType) => {
    const { position, from } = placement();
    addNode(type, position, from);
    reveal();
  };

  // Pan to whatever was just added so the room sees it land
  const reveal = () => {
    const id = useFlowStore.getState().selectedNodeId;
    if (id) useFlowStore.getState().focusNode(id);
  };

  const addSplit = (type: 'decision' | 'wait') => {
    const { position, from } = placement();
    addSplitNode(type, position, type === 'wait' ? 'event-timeout' : 'yes-no', from);
    reveal();
  };

  const showShelf = !sim && !presenterMode;
  const showRail = Boolean(sim) || !presenterMode;

  return (
    <div className="stage-build">
      <div className="build-toolbar no-print">
        <div className="build-title">
          <h2>{name || 'Untitled journey'}</h2>
          <p className="hint">
            {sim
              ? 'Walking mode: the canvas is locked while the room follows one customer.'
              : 'Build the steps together. Hover a block on the left to learn what it does.'}
          </p>
        </div>
        {!sim && (
          <div className="toolbar-group chrome-hide" role="toolbar" aria-label="Canvas tools">
            <button
              type="button"
              className="btn btn-tool"
              onClick={() => addSplit('decision')}
              title="Adds a decision with two named paths"
            >
              <GitFork size={15} /> Decision
            </button>
            <button
              type="button"
              className="btn btn-tool"
              onClick={() => addSplit('wait')}
              title="Wait until an event, with a timeout path"
            >
              <Timer size={15} /> Wait until
            </button>
            <button type="button" className="btn btn-tool" onClick={tidy} disabled={!hasNodes}>
              <LayoutGrid size={15} /> Tidy
            </button>
            <span className="toolbar-sep" aria-hidden />
            <button type="button" className="btn btn-tool icon-only" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)">
              <Undo2 size={15} />
            </button>
            <button type="button" className="btn btn-tool icon-only" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)">
              <Redo2 size={15} />
            </button>
            <button
              type="button"
              className="btn btn-tool icon-only"
              onClick={clearCanvas}
              disabled={!hasNodes}
              aria-label="Clear canvas"
              title="Clear canvas (undo brings it back)"
            >
              <Trash size={15} />
            </button>
          </div>
        )}
        {!sim && (
          <button type="button" className="btn btn-walk" onClick={startSim} disabled={!hasNodes}>
            <Footprints size={18} /> Walk the journey
          </button>
        )}
      </div>

      <div
        className={`build-grid${showShelf ? '' : ' no-shelf'}${showRail ? '' : ' no-rail'}`}
      >
        {showShelf && <BlockPalette onAdd={onAdd} />}
        <FlowCanvas />
        {showRail && (
          <div className="build-rail">
            {sim ? <WalkPanel /> : hasSelection ? <Inspector /> : <ContextRail />}
          </div>
        )}
      </div>
    </div>
  );
}
