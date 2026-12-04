import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from '@xyflow/react';

export type LabeledEdgeData = { walked?: boolean; dim?: boolean };

/**
 * MCN-style connector: smooth step + arrow + pill path label.
 * During a walkthrough, walked edges glow teal and the rest recede.
 */
export function LabeledEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  markerEnd,
  style,
  selected,
  data,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 14,
  });

  const d = (data ?? {}) as LabeledEdgeData;
  const text = typeof label === 'string' ? label : undefined;
  const stroke = d.walked ? '#00BAD7' : selected ? '#027C93' : '#7A8A99';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        className={d.walked ? 'edge-walked' : undefined}
        style={{
          ...style,
          strokeWidth: d.walked ? 4 : selected ? 3 : 2,
          stroke,
          opacity: d.dim ? 0.25 : 1,
          transition: 'stroke 0.3s ease, opacity 0.3s ease',
        }}
      />
      {text && (
        <EdgeLabelRenderer>
          <div
            className={`edge-path-pill${selected ? ' selected' : ''}${d.walked ? ' walked' : ''}${d.dim ? ' dim' : ''}`}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
          >
            {text}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
