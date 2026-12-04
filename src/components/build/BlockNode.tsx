import { memo, type CSSProperties } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { getBlockMeta } from '../../data/blockTypes';
import type { FlowNodeData } from '../../types';
import { BLOCK_ICONS } from './blockIcons';

export const BlockNode = memo(function BlockNode({ data, selected }: NodeProps) {
  const d = data as FlowNodeData;
  const meta = getBlockMeta(d.blockType);
  const Icon = BLOCK_ICONS[d.blockType];
  // Decisions always split; Wait only when branch labels are set (wait-until)
  const split =
    d.blockType === 'decision' || (d.blockType === 'wait' && Boolean(d.branchLabels));
  const pathA = d.branchLabels?.pathA ?? 'Yes';
  const pathB = d.branchLabels?.pathB ?? 'No';
  const detail = [d.timing, d.channel].filter(Boolean).join(', ');

  return (
    <div
      className={`flow-block${selected ? ' selected' : ''}${split ? ' is-split' : ''}`}
      style={{ '--c': meta.colour } as CSSProperties}
    >
      <Handle type="target" position={Position.Top} className="flow-handle" />
      <header className="fb-head">
        <span className="fb-icon" aria-hidden>
          <Icon size={14} strokeWidth={2.4} />
        </span>
        <span className="fb-type">{meta.shortName}</span>
        {d.dayMarker && <span className="day-badge">{d.dayMarker}</span>}
      </header>
      <strong className="fb-label">{d.label}</strong>
      {d.description && <p className="fb-desc">{d.description}</p>}
      {detail && <p className="fb-detail">{detail}</p>}
      <span className="fb-mcn" title="Marketing Cloud Next term">
        In MCN: {meta.mcnMapping}
      </span>

      {split ? (
        <>
          <div className="split-ports">
            <span className="split-chip">{pathA}</span>
            <span className="split-chip alt">{pathB}</span>
          </div>
          <Handle
            type="source"
            position={Position.Bottom}
            id="pathA"
            className="flow-handle handle-path-a"
            style={{ left: '27%' }}
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="pathB"
            className="flow-handle handle-path-b"
            style={{ left: '73%' }}
          />
        </>
      ) : (
        <Handle type="source" position={Position.Bottom} className="flow-handle" />
      )}
    </div>
  );
});
