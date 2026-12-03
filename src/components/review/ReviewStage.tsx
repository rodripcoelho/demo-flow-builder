import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  ReactFlowProvider,
  MarkerType,
} from '@xyflow/react';
import { Copy, Download, FileJson, RotateCcw } from 'lucide-react';
import { DISCOVERY_QUESTIONS } from '../../data/questions';
import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { useFlowStore } from '../../store/useFlowStore';
import { BlockNode } from '../build/BlockNode';
import { LabeledEdge } from '../build/LabeledEdge';

const nodeTypes = { flowBlock: BlockNode };
const edgeTypes = { labeled: LabeledEdge, smoothstep: LabeledEdge };

export function ReviewStage() {
  const project = useFlowStore((s) => s.project);
  const exportJson = useFlowStore((s) => s.exportJson);
  const startOver = useFlowStore((s) => s.startOver);
  const setStage = useFlowStore((s) => s.setStage);

  const unanswered = DISCOVERY_QUESTIONS.filter(
    (q) => !(project.answers[q.id] ?? '').trim(),
  );

  const nodes = useMemo(
    () =>
      project.graph.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
        draggable: false,
        selectable: false,
      })),
    [project.graph.nodes],
  );

  const edges = useMemo(
    () =>
      project.graph.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle:
          e.sourceHandle === 'yes'
            ? 'pathA'
            : e.sourceHandle === 'no'
              ? 'pathB'
              : (e.sourceHandle ?? undefined),
        label: e.label,
        type: 'labeled' as const,
        markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#027C93' },
        style: { stroke: '#595959', strokeWidth: 2 },
      })),
    [project.graph.edges],
  );

  const copySummary = async () => {
    const text = [
      `Flow: ${project.meta.name}`,
      `Persona: ${project.meta.persona}`,
      `Goal: ${project.meta.goal}`,
      `Trigger: ${project.meta.trigger}`,
      `Channels: ${project.panels.channels.join(', ')}`,
      `Entry: ${project.rules.entry}`,
      `Exit: ${project.rules.exit}`,
      `Re-entry: ${project.rules.reentry}`,
      `KPIs: ${project.panels.kpis.join('; ')}`,
      `Open questions: ${unanswered.map((q) => q.text).join(' | ') || 'None'}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
  };

  const downloadJson = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.meta.name || 'flow-studio'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stage-review" id="review-print">
      <div className="review-actions no-print">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Download size={14} /> Export PDF
        </button>
        <button type="button" className="btn btn-secondary" onClick={downloadJson}>
          <FileJson size={14} /> Export JSON
        </button>
        <button type="button" className="btn btn-secondary" onClick={copySummary}>
          <Copy size={14} /> Copy summary
        </button>
        <button type="button" className="btn btn-ghost" onClick={startOver}>
          <RotateCcw size={14} /> Start over
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setStage('build')}>
          ← Back to canvas
        </button>
      </div>

      <div className="review-grid">
        <section className="card">
          <h2>Scenario snapshot</h2>
          <dl className="preview-dl">
            <div>
              <dt>Flow</dt>
              <dd>{project.meta.name || '—'}</dd>
            </div>
            <div>
              <dt>Persona</dt>
              <dd>{project.meta.persona || '—'}</dd>
            </div>
            <div>
              <dt>Goal</dt>
              <dd>{project.meta.goal || '—'}</dd>
            </div>
            <div>
              <dt>Trigger</dt>
              <dd>{project.meta.trigger || project.rules.entry || '—'}</dd>
            </div>
            <div>
              <dt>Channels</dt>
              <dd>{project.panels.channels.join(' · ') || '—'}</dd>
            </div>
            <div>
              <dt>Lifecycle</dt>
              <dd>
                {project.meta.stages
                  .map((id) => LIFECYCLE_STAGES.find((s) => s.id === id)?.label)
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card review-minimap">
          <h2>Flow mini-map</h2>
          <div className="mini-flow">
            <ReactFlowProvider>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                panOnDrag
                zoomOnScroll
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#05A8C7" gap={16} />
              </ReactFlow>
            </ReactFlowProvider>
          </div>
        </section>

        <section className="card">
          <h2>Rules table</h2>
          <table className="rules-table">
            <tbody>
              <tr>
                <th>Entry</th>
                <td>{project.rules.entry || '—'}</td>
              </tr>
              <tr>
                <th>Exit</th>
                <td>{project.rules.exit || '—'}</td>
              </tr>
              <tr>
                <th>Re-entry</th>
                <td>{project.rules.reentry || '—'}</td>
              </tr>
              <tr>
                <th>Frequency</th>
                <td>{project.answers.q12 || '—'}</td>
              </tr>
              <tr>
                <th>Ownership</th>
                <td>{project.answers.q11 || '—'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>Open questions / risks</h2>
          {unanswered.length === 0 ? (
            <p className="hint">All discovery questions have an answer.</p>
          ) : (
            <ul className="open-qs">
              {unanswered.map((q) => (
                <li key={q.id}>
                  <span className="soft-hint">Unanswered</span> {q.text}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card mcn-callout">
          <h2>How this maps to Marketing Cloud Next</h2>
          <ul>
            <li>
              <strong>Flows</strong> replace Engagement Studio patterns — same story, clearer
              building blocks.
            </li>
            <li>
              <strong>Entry</strong> = Flow entry source · <strong>Wait</strong> = Wait / Wait
              until · <strong>Decision</strong> = Decision split.
            </li>
            <li>
              <strong>Send message</strong> = Message activity · <strong>Update / Task</strong> =
              CRM action · <strong>Goal / Stop</strong> = exit paths.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
