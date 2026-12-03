import { Eraser, GitFork, Redo2, Timer, Undo2 } from 'lucide-react';
import { useFlowStore } from '../../store/useFlowStore';
import type { BlockType } from '../../types';
import { BlockPalette } from './BlockPalette';
import { FlowCanvas } from './FlowCanvas';
import { Inspector } from './Inspector';
import { LeftPanels, RightPanels } from './SidePanels';

export function BuildStage() {
  const addNode = useFlowStore((s) => s.addNode);
  const addSplitNode = useFlowStore((s) => s.addSplitNode);
  const clearCanvas = useFlowStore((s) => s.clearCanvas);
  const loadSample = useFlowStore((s) => s.loadSample);
  const undo = useFlowStore((s) => s.undo);
  const redo = useFlowStore((s) => s.redo);
  const setStage = useFlowStore((s) => s.setStage);
  const presenterMode = useFlowStore((s) => s.presenterMode);

  const onAdd = (type: BlockType) => {
    const count = useFlowStore.getState().project.graph.nodes.length;
    addNode(type, { x: 280, y: 40 + count * 100 });
  };

  const placeY = () => {
    const count = useFlowStore.getState().project.graph.nodes.length;
    return { x: 280, y: 40 + count * 80 };
  };

  return (
    <div className="stage-build">
      <div className="build-toolbar no-print chrome-hide">
        <button type="button" className="btn btn-secondary" onClick={loadSample}>
          Load merchant onboarding example
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => addSplitNode('decision', placeY(), 'yes-no')}
          title="Adds a decision with two labeled arrow paths"
        >
          <GitFork size={14} /> Add decision split
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => addSplitNode('wait', placeY(), 'event-timeout')}
          title="Wait until event — Event occurs / Timeout paths"
        >
          <Timer size={14} /> Wait-until split
        </button>
        <button type="button" className="btn btn-ghost" onClick={clearCanvas}>
          <Eraser size={14} /> Blank canvas
        </button>
        <button type="button" className="btn btn-ghost" onClick={undo} aria-label="Undo">
          <Undo2 size={14} /> Undo
        </button>
        <button type="button" className="btn btn-ghost" onClick={redo} aria-label="Redo">
          <Redo2 size={14} /> Redo
        </button>
        <div className="spacer" />
        <button type="button" className="btn btn-primary" onClick={() => setStage('review')}>
          Review & handoff →
        </button>
      </div>

      <div className={`build-grid${presenterMode ? ' presenter-build' : ''}`}>
        {!presenterMode && <LeftPanels />}
        <div className="build-center">
          <FlowCanvas />
          <BlockPalette onAdd={onAdd} />
        </div>
        {!presenterMode && (
          <div className="build-right-col">
            <RightPanels />
            <Inspector />
          </div>
        )}
      </div>
    </div>
  );
}
