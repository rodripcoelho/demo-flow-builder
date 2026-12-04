import { Copy, GitFork, Trash2, X } from 'lucide-react';
import { getBlockMeta } from '../../data/blockTypes';
import { BRANCH_STYLE_PRESETS } from '../../data/branchStyles';
import { useFlowStore } from '../../store/useFlowStore';
import type { BranchStyle } from '../../types';

export function Inspector() {
  const selectedNodeId = useFlowStore((s) => s.selectedNodeId);
  const selectedEdgeId = useFlowStore((s) => s.selectedEdgeId);
  const nodes = useFlowStore((s) => s.project.graph.nodes);
  const edges = useFlowStore((s) => s.project.graph.edges);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const updateEdgeLabel = useFlowStore((s) => s.updateEdgeLabel);
  const ensureSplitPaths = useFlowStore((s) => s.ensureSplitPaths);
  const deleteSelectedNode = useFlowStore((s) => s.deleteSelectedNode);
  const duplicateSelectedNode = useFlowStore((s) => s.duplicateSelectedNode);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);
  const setSelectedEdgeId = useFlowStore((s) => s.setSelectedEdgeId);

  const edge = edges.find((e) => e.id === selectedEdgeId);
  if (edge) {
    return (
      <aside className="inspector anim-slide" aria-label="Path inspector">
        <header className="inspector-head">
          <div>
            <h3>Edit path</h3>
            <p className="hint">The name shown on this arrow</p>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setSelectedEdgeId(null)}
            aria-label="Close inspector"
          >
            <X size={16} />
          </button>
        </header>
        <div className="field">
          <label htmlFor="edge-label">Path name</label>
          <input
            id="edge-label"
            value={edge.label ?? ''}
            onChange={(e) => updateEdgeLabel(edge.id, e.target.value)}
            placeholder="e.g. Event occurs, Activated, Yes…"
          />
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={deleteSelectedNode}>
          <Trash2 size={14} /> Remove this arrow
        </button>
        <p className="hint">
          Tip: select the decision block to rename both paths at once.
        </p>
      </aside>
    );
  }

  const node = nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const meta = getBlockMeta(node.data.blockType);
  const split =
    node.data.blockType === 'decision' ||
    (node.data.blockType === 'wait' && Boolean(node.data.branchLabels));
  const canPromoteWait = node.data.blockType === 'wait' && !node.data.branchLabels;

  return (
    <aside className="inspector anim-slide" aria-label="Block inspector">
      <header className="inspector-head">
        <div>
          <h3>Edit {meta.shortName.toLowerCase()} block</h3>
          <p className="hint">In Marketing Cloud Next: {meta.mcnMapping}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSelectedNodeId(null)}
          aria-label="Close inspector"
        >
          <X size={16} />
        </button>
      </header>

      <div className="inspector-learn" style={{ borderColor: meta.colour }}>
        <p>{meta.learn.what}</p>
        <p>
          <strong>Ask the room:</strong> {meta.learn.ask}
        </p>
      </div>

      <div className="field">
        <label htmlFor="insp-label">Label</label>
        <input
          id="insp-label"
          value={node.data.label}
          onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="insp-desc">Description</label>
        <textarea
          id="insp-desc"
          value={node.data.description}
          onChange={(e) => updateNodeData(node.id, { description: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="insp-day">Day marker</label>
        <input
          id="insp-day"
          value={node.data.dayMarker ?? ''}
          onChange={(e) => updateNodeData(node.id, { dayMarker: e.target.value })}
          placeholder="D0, D3, D14"
        />
      </div>
      <div className="field">
        <label htmlFor="insp-timing">Timing</label>
        <input
          id="insp-timing"
          value={node.data.timing ?? ''}
          onChange={(e) => updateNodeData(node.id, { timing: e.target.value })}
          placeholder="3 days, until event…"
        />
      </div>
      <div className="field">
        <label htmlFor="insp-channel">Channel</label>
        <input
          id="insp-channel"
          value={node.data.channel ?? ''}
          onChange={(e) => updateNodeData(node.id, { channel: e.target.value })}
          placeholder="Email, SMS, Sales task…"
        />
      </div>

      {canPromoteWait && (
        <section className="split-inspector">
          <h4>
            <GitFork size={14} /> Wait-until paths
          </h4>
          <p className="hint">
            Wait for an event instead of a fixed time. People who never trigger it take the timeout path.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              updateNodeData(node.id, {
                branchStyle: 'event-timeout',
                label: /^wait$/i.test(node.data.label.trim())
                  ? 'Wait until event'
                  : node.data.label,
              });
              ensureSplitPaths(node.id);
            }}
          >
            Add event and timeout paths
          </button>
        </section>
      )}

      {split && (
        <section className="split-inspector">
          <h4>
            <GitFork size={14} /> Paths
          </h4>
          <p className="hint">
            Each path gets a named arrow on the canvas. Pick a preset or name them in the room’s words.
          </p>
          <div className="field">
            <label htmlFor="branch-style">Path style</label>
            <select
              id="branch-style"
              value={node.data.branchStyle ?? 'yes-no'}
              onChange={(e) =>
                updateNodeData(node.id, { branchStyle: e.target.value as BranchStyle })
              }
            >
              {BRANCH_STYLE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="path-a">Left path</label>
            <input
              id="path-a"
              value={node.data.branchLabels?.pathA ?? 'Yes'}
              onChange={(e) =>
                updateNodeData(node.id, {
                  branchStyle: 'custom',
                  branchLabels: {
                    pathA: e.target.value,
                    pathB: node.data.branchLabels?.pathB ?? 'No',
                  },
                })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="path-b">Right path</label>
            <input
              id="path-b"
              value={node.data.branchLabels?.pathB ?? 'No'}
              onChange={(e) =>
                updateNodeData(node.id, {
                  branchStyle: 'custom',
                  branchLabels: {
                    pathA: node.data.branchLabels?.pathA ?? 'Yes',
                    pathB: e.target.value,
                  },
                })
              }
            />
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => ensureSplitPaths(node.id)}
          >
            Create missing paths
          </button>
        </section>
      )}

      <div className="inspector-actions">
        <button type="button" className="btn btn-secondary" onClick={duplicateSelectedNode}>
          <Copy size={14} /> Duplicate
        </button>
        <button type="button" className="btn btn-secondary" onClick={deleteSelectedNode}>
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </aside>
  );
}
