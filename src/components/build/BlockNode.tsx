import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { getBlockMeta } from '../../data/blockTypes';
import type { FlowNodeData } from '../../types';

export const BlockNode = memo(function BlockNode({ data, selected }: NodeProps) {
  const d = data as FlowNodeData;
  const meta = getBlockMeta(d.blockType);
  // Decisions always split; Wait only when branch labels are set (wait-until)
  const split =
    d.blockType === 'decision' || (d.blockType === 'wait' && Boolean(d.branchLabels));
  const pathA = d.branchLabels?.pathA ?? 'Yes';
  const pathB = d.branchLabels?.pathB ?? 'No';

  return (
    <div
      className={`flow-block${selected ? ' selected' : ''}${split ? ' is-split' : ''} anim-drop`}
      style={{ borderColor: meta.colour }}
      title={`${meta.plainName} — ${meta.mcnMapping}`}
    >
      <Handle type="target" position={Position.Top} className="flow-handle" />
      <div className="flow-block-accent" style={{ background: meta.colour }} />
      <header>
        <span className="fb-type" style={{ color: meta.colour }}>
          {meta.plainName}
        </span>
        {d.dayMarker && <span className="day-badge">{d.dayMarker}</span>}
      </header>
      <strong className="fb-label">{d.label}</strong>
      <p className="fb-desc">{d.description}</p>
      <span className="fb-mcn">{meta.mcnMapping}</span>

      {split ? (
        <div className="split-ports" aria-hidden>
          <div className="split-port">
            <span className="split-chip">{pathA}</span>
            <Handle
              type="source"
              position={Position.Bottom}
              id="pathA"
              className="flow-handle handle-path-a"
              style={{ left: '28%' }}
            />
          </div>
          <div className="split-port">
            <span className="split-chip alt">{pathB}</span>
            <Handle
              type="source"
              position={Position.Bottom}
              id="pathB"
              className="flow-handle handle-path-b"
              style={{ left: '72%' }}
            />
          </div>
        </div>
      ) : (
        <Handle type="source" position={Position.Bottom} className="flow-handle" />
      )}
    </div>
  );
});
