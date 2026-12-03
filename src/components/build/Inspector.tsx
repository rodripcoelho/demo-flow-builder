import { Copy, Trash2, X } from 'lucide-react';
import { getBlockMeta } from '../../data/blockTypes';
import { useFlowStore } from '../../store/useFlowStore';

export function Inspector() {
  const selectedNodeId = useFlowStore((s) => s.selectedNodeId);
  const nodes = useFlowStore((s) => s.project.graph.nodes);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const deleteSelectedNode = useFlowStore((s) => s.deleteSelectedNode);
  const duplicateSelectedNode = useFlowStore((s) => s.duplicateSelectedNode);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);

  const node = nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const meta = getBlockMeta(node.data.blockType);

  return (
    <aside className="inspector card anim-slide chrome-hide" aria-label="Block inspector">
      <header className="inspector-head">
        <div>
          <h3>Edit block</h3>
          <p className="hint">
            {meta.plainName} · <em>{meta.mcnMapping}</em>
          </p>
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
          placeholder="D0, D3, D14…"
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
