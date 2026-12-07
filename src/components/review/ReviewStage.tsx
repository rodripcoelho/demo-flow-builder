import { useMemo, type CSSProperties } from 'react';
import { ReactFlow, Background, ReactFlowProvider, MarkerType } from '@xyflow/react';
import { CheckCircle2, CircleDashed, Copy, Download, Footprints, Printer, RotateCcw } from 'lucide-react';
import { BLOCK_TYPES, getBlockMeta } from '../../data/blockTypes';
import { DISCOVERY_QUESTIONS } from '../../data/questions';
import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { checkFlow, happyPath, outgoing } from '../../lib/flowAnalysis';
import { useFlowStore } from '../../store/useFlowStore';
import { downloadWorkshopFile } from '../../lib/projectFile';
import logoUrl from '../../assets/asugo-logo.png';
import { BlockNode } from '../build/BlockNode';
import { LabeledEdge } from '../build/LabeledEdge';
import { BLOCK_ICONS } from '../build/blockIcons';

const nodeTypes = { flowBlock: BlockNode };
const edgeTypes = { labeled: LabeledEdge, smoothstep: LabeledEdge };

const CHANNEL_LABEL: Record<string, string> = {
  email: 'Email',
  sms: 'SMS',
  push: 'Push',
  'sales-task': 'Sales or support task',
  'in-app': 'In-app',
};

export function ReviewStage() {
  const project = useFlowStore((s) => s.project);
  const startOver = useFlowStore((s) => s.startOver);
  const setStage = useFlowStore((s) => s.setStage);
  const startSim = useFlowStore((s) => s.startSim);
  const notify = useFlowStore((s) => s.notify);

  const { nodes: gNodes, edges: gEdges } = project.graph;
  const unanswered = DISCOVERY_QUESTIONS.filter((q) => !(project.answers[q.id] ?? '').trim());
  const answered = DISCOVERY_QUESTIONS.length - unanswered.length;
  const checks = checkFlow(gNodes, gEdges);
  const checksOk = checks.filter((c) => c.ok).length;
  const path = happyPath(gNodes, gEdges);
  const byId = new Map(gNodes.map((n) => [n.id, n]));

  const used = BLOCK_TYPES.map((b) => ({
    meta: b,
    count: gNodes.filter((n) => n.data.blockType === b.type).length,
  })).filter((u) => u.count > 0);

  const nodes = useMemo(
    () =>
      gNodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
        draggable: false,
        selectable: false,
      })),
    [gNodes],
  );

  const edges = useMemo(
    () =>
      gEdges.map((e) => ({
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
        markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#7A8A99' },
      })),
    [gEdges],
  );

  const stages = project.meta.stages
    .map((id) => LIFECYCLE_STAGES.find((s) => s.id === id)?.label)
    .filter(Boolean)
    .join(', ');

  const copySummary = async () => {
    const lines = [
      project.meta.name || 'Untitled journey',
      '',
      `For: ${project.meta.persona || 'to be agreed'}`,
      `Goal: ${project.meta.goal || 'to be agreed'}`,
      `Starts when: ${project.meta.trigger || project.rules.entry || 'to be agreed'}`,
      `Channels: ${project.panels.channels.map((c) => CHANNEL_LABEL[c] ?? c).join(', ')}`,
      '',
      'Main path:',
      ...path.map(
        (n, i) => `  ${i + 1}. ${n.data.label}${n.data.dayMarker ? ` (${n.data.dayMarker})` : ''}`,
      ),
      '',
      `Entry rule: ${project.rules.entry || '-'}`,
      `Exit rule: ${project.rules.exit || '-'}`,
      `Re-entry rule: ${project.rules.reentry || '-'}`,
      `KPIs: ${project.panels.kpis.join('; ') || '-'}`,
      '',
      `Open questions: ${unanswered.map((q) => q.text).join(' | ') || 'None'}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      notify('Summary copied. Paste it into an email or notes.');
    } catch {
      notify('Copy was blocked by the browser. Use Print instead.');
    }
  };

  const exportFile = () => {
    const name = downloadWorkshopFile(project, 'review');
    notify(`Exported ${name}. Keep it with your workshop notes.`);
  };

  const onStartOver = () => {
    if (window.confirm('Start over with an empty journey? This clears everything on this device.')) {
      startOver();
    }
  };

  return (
    <div className="stage-review" id="review-print">
      <div className="review-actions no-print">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={15} /> Print or save as PDF
        </button>
        <button type="button" className="btn btn-secondary" onClick={copySummary}>
          <Copy size={15} /> Copy summary
        </button>
        <span className="spacer" />
        <button type="button" className="btn btn-ghost" onClick={() => setStage('build')}>
          Back to the canvas
        </button>
        <button type="button" className="btn btn-ghost" onClick={onStartOver}>
          <RotateCcw size={15} /> Start over
        </button>
      </div>

      <aside className="keep-callout no-print">
        <p>
          <strong>Before you leave, export the workshop.</strong> This page saves automatically, but
          only in this browser on this computer. The exported file works anywhere: use{' '}
          <strong>Import</strong> at the top of the page to pick up exactly where you stopped.
        </p>
        <button type="button" className="btn btn-primary" onClick={exportFile}>
          <Download size={15} /> Export workshop file
        </button>
      </aside>

      <img className="print-only print-logo" src={logoUrl} alt="asUgo" width={238} height={217} />
      <header className="review-hero">
        <h2>{project.meta.name || 'Untitled journey'}</h2>
        <p>
          A journey for <strong>{project.meta.persona || 'a persona still to agree'}</strong>
          {project.meta.goal ? <>, so that we {lowerFirst(project.meta.goal)}</> : null}.
          {project.meta.trigger && <> It starts when {lowerFirst(project.meta.trigger)}.</>}
        </p>
        <dl className="hero-facts">
          <div>
            <dt>Channels</dt>
            <dd>{project.panels.channels.map((c) => CHANNEL_LABEL[c] ?? c).join(', ') || 'None yet'}</dd>
          </div>
          <div>
            <dt>Lifecycle</dt>
            <dd>{stages || 'Not selected'}</dd>
          </div>
          <div>
            <dt>Blocks</dt>
            <dd>
              {gNodes.length} steps, {gNodes.filter((n) => n.data.blockType === 'decision').length}{' '}
              decisions
            </dd>
          </div>
        </dl>
      </header>

      <section className="readiness" aria-label="Readiness">
        <div className="ready-item">
          <span className={`ready-mark${checksOk === checks.length ? ' ok' : ''}`}>
            {checksOk}/{checks.length}
          </span>
          <div>
            <strong>Flow basics</strong>
            <ul>
              {checks.map((c) => (
                <li key={c.id} className={c.ok ? 'ok' : 'open'}>
                  {c.ok ? <CheckCircle2 size={14} /> : <CircleDashed size={14} />} {c.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ready-item">
          <span className={`ready-mark${unanswered.length === 0 ? ' ok' : ''}`}>
            {answered}/{DISCOVERY_QUESTIONS.length}
          </span>
          <div>
            <strong>Rules agreed</strong>
            <p className="hint">
              {unanswered.length === 0
                ? 'Every discovery question has an answer.'
                : `${unanswered.length} still open. They are listed below as follow-ups.`}
            </p>
          </div>
        </div>
        <div className="ready-item ready-walk no-print">
          <Footprints size={22} />
          <div>
            <strong>Tested by walking it?</strong>
            <p className="hint">Follow one customer through every branch before sign-off.</p>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setStage('build');
                setTimeout(startSim, 50);
              }}
              disabled={gNodes.length === 0}
            >
              Walk the journey now
            </button>
          </div>
        </div>
      </section>

      <div className="review-grid">
        <section className="panel timeline-panel">
          <h2>The main path</h2>
          <p className="hint">Following the first path at every decision. Alternatives are noted.</p>
          {path.length === 0 ? (
            <p className="rail-empty">No steps on the canvas yet.</p>
          ) : (
            <ol className="timeline">
              {path.map((n) => {
                const meta = getBlockMeta(n.data.blockType);
                const Icon = BLOCK_ICONS[n.data.blockType];
                const alts = outgoing(gEdges, n.id).slice(1);
                return (
                  <li key={n.id} style={{ '--c': meta.colour } as CSSProperties}>
                    <span className="tl-day">{n.data.dayMarker ?? ''}</span>
                    <span className="tl-icon" aria-hidden>
                      <Icon size={14} strokeWidth={2.4} />
                    </span>
                    <div className="tl-body">
                      <strong>{n.data.label}</strong>
                      {n.data.description && <span>{n.data.description}</span>}
                      {alts.map((e) => (
                        <span key={e.id} className="tl-alt">
                          If {e.label || 'otherwise'}: {byId.get(e.target)?.data.label ?? 'not set'}
                        </span>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="panel review-minimap">
          <h2>The whole flow</h2>
          <div className="mini-flow">
            <ReactFlowProvider>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                fitViewOptions={{ padding: 0.1 }}
                minZoom={0.1}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                panOnDrag
                zoomOnScroll={false}
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#9FD8E2" gap={24} size={1.2} />
              </ReactFlow>
            </ReactFlowProvider>
          </div>
        </section>

        <section className="panel">
          <h2>Rules</h2>
          <table className="rules-table">
            <tbody>
              <tr>
                <th scope="row">Entry</th>
                <td>{project.rules.entry || <em>Not agreed</em>}</td>
              </tr>
              <tr>
                <th scope="row">Exit</th>
                <td>{project.rules.exit || <em>Not agreed</em>}</td>
              </tr>
              <tr>
                <th scope="row">Re-entry</th>
                <td>{project.rules.reentry || <em>Not agreed</em>}</td>
              </tr>
              <tr>
                <th scope="row">Frequency</th>
                <td>{project.answers.q12 || <em>Not agreed</em>}</td>
              </tr>
              <tr>
                <th scope="row">Owner</th>
                <td>{project.answers.q11 || <em>Not agreed</em>}</td>
              </tr>
              <tr>
                <th scope="row">KPIs</th>
                <td>
                  {project.panels.kpis.length ? (
                    <ul className="plain-list">
                      {project.panels.kpis.map((k) => (
                        <li key={k}>{k}</li>
                      ))}
                    </ul>
                  ) : (
                    <em>Not agreed</em>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Follow-ups</h2>
          {unanswered.length === 0 ? (
            <p className="hint">Nothing open. Every discovery question has an answer.</p>
          ) : (
            <ol className="open-qs">
              {unanswered.map((q) => (
                <li key={q.id}>{q.text}</li>
              ))}
            </ol>
          )}
        </section>

        <section className="panel mcn-map">
          <h2>How this becomes a Marketing Cloud Next flow</h2>
          <p className="hint">
            Every block we drew today has a direct equivalent in the product. This is what the
            build team will configure.
          </p>
          {used.length === 0 ? (
            <p className="rail-empty">Add blocks on the canvas to see the mapping.</p>
          ) : (
            <table className="map-table">
              <thead>
                <tr>
                  <th scope="col">In the room we said</th>
                  <th scope="col">In Marketing Cloud Next</th>
                  <th scope="col">In this flow</th>
                </tr>
              </thead>
              <tbody>
                {used.map(({ meta, count }) => {
                  const Icon = BLOCK_ICONS[meta.type];
                  return (
                    <tr key={meta.type} style={{ '--c': meta.colour } as CSSProperties}>
                      <td>
                        <span className="map-icon" aria-hidden>
                          <Icon size={14} strokeWidth={2.4} />
                        </span>
                        {meta.plainName}
                      </td>
                      <td>{meta.mcnMapping}</td>
                      <td>{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

function lowerFirst(s: string) {
  const t = s.trim().replace(/\.$/, '');
  return t.charAt(0).toLowerCase() + t.slice(1);
}
