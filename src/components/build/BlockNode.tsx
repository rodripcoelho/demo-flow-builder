import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { getBlockMeta } from '../../data/blockTypes';
import type { FlowNodeData } from '../../types';

export const BlockNode = memo(function BlockNode({ data, selected }: NodeProps) {
  const d = data as FlowNodeData;
  const meta = getBlockMeta(d.blockType);
  const isDecision = d.blockType === 'decision';

  return (
    <div
      className={`flow-block${selected ? ' selected' : ''} anim-drop`}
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
      {isDecision ? (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="yes"
            className="flow-handle handle-yes"
            style={{ left: '35%' }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id="no"
            className="flow-handle handle-no"
          />
        </>
      ) : (
        <Handle type="source" position={Position.Bottom} className="flow-handle" />
      )}
    </div>
  );
});
