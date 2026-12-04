import type { CSSProperties } from 'react';
import { AlertTriangle, ArrowDown, CornerUpLeft, Flag, RotateCcw, Square } from 'lucide-react';
import { getBlockMeta } from '../../data/blockTypes';
import { dayOf, isTerminal, outgoing } from '../../lib/flowAnalysis';
import { useFlowStore } from '../../store/useFlowStore';
import type { BlockType } from '../../types';
import { BLOCK_ICONS } from './blockIcons';

/** What the customer experiences at each kind of step, in plain words. */
const CUSTOMER_VIEW: Record<BlockType, string> = {
  entry: 'This is the moment they join the journey.',
  message: 'They receive this message.',
  wait: 'Nothing is sent. Time passes until the condition is met.',
  decision: 'The flow checks their data and picks a path for them.',
  task: 'They see nothing. Your team or the CRM does the work behind the scenes.',
  goal: 'This is the outcome the journey exists for.',
  exit: 'They leave the journey here.',
};

export function WalkPanel() {
  const sim = useFlowStore((s) => s.sim);
  const nodes = useFlowStore((s) => s.project.graph.nodes);
  const edges = useFlowStore((s) => s.project.graph.edges);
  const persona = useFlowStore((s) => s.project.meta.persona);
  const simAdvance = useFlowStore((s) => s.simAdvance);
  const simBack = useFlowStore((s) => s.simBack);
  const stopSim = useFlowStore((s) => s.stopSim);
  const startSim = useFlowStore((s) => s.startSim);
  const addEndAfter = useFlowStore((s) => s.addEndAfter);

  if (!sim) return null;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const current = byId.get(sim.currentId);
  if (!current) {
    return (
      <aside className="walk-panel" aria-label="Journey walkthrough">
        <p>This block was removed. Start the walk again.</p>
        <button type="button" className="btn btn-primary" onClick={startSim}>
          Walk again
        </button>
      </aside>
    );
  }

  const meta = getBlockMeta(current.data.blockType);
  const Icon = BLOCK_ICONS[current.data.blockType];
  const out = outgoing(edges, current.id);
  const finished = out.length === 0;
  const gap = finished && !isTerminal(current);

  const visited = sim.trail.map((id) => byId.get(id)).filter(Boolean) as typeof nodes;
  const messages = visited.filter((n) => n.data.blockType === 'message').length;
  const tasks = visited.filter((n) => n.data.blockType === 'task').length;
  const days = Math.max(0, ...visited.map((n) => dayOf(n.data.dayMarker) ?? 0));

  return (
    <aside
      className="walk-panel anim-slide"
      aria-label="Journey walkthrough"
      style={{ '--c': meta.colour } as CSSProperties}
    >
      <header className="walk-head">
        <div>
          <h2>Walk the journey</h2>
          <p className="hint">Customer: {persona || 'one typical customer'}</p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={stopSim}>
          <Square size={13} /> Stop
        </button>
      </header>

      <section className="walk-now" aria-live="polite" key={current.id}>
        <p className="walk-step">
          <span className="walk-icon" aria-hidden>
            <Icon size={16} strokeWidth={2.4} />
          </span>
          Step {sim.trail.length}: {meta.shortName}
          {current.data.dayMarker && <span className="day-badge">{current.data.dayMarker}</span>}
        </p>
        <h3>{current.data.label}</h3>
        {current.data.description && <p className="walk-desc">{current.data.description}</p>}
        <p className="walk-view">{CUSTOMER_VIEW[current.data.blockType]}</p>
        <p className="walk-mcn">
          In Marketing Cloud Next this is {/^[aeiou]/i.test(meta.mcnMapping) ? 'an' : 'a'}{' '}
          <strong>{meta.mcnMapping}</strong>.
        </p>
      </section>

      {!finished && out.length === 1 && (
        <button
          type="button"
          className="btn btn-primary walk-next"
          onClick={() => simAdvance(out[0].id)}
          autoFocus
        >
          <ArrowDown size={16} /> Next: {byId.get(out[0].target)?.data.label ?? 'next step'}
        </button>
      )}

      {!finished && out.length > 1 && (
        <section className="walk-choice">
          <p className="walk-q">Which way does this customer go?</p>
          <div className="walk-choices">
            {out.map((e, i) => (
              <button
                key={e.id}
                type="button"
                className={`walk-option${i === 1 ? ' alt' : ''}`}
                onClick={() => simAdvance(e.id)}
              >
                <strong>{e.label || `Path ${i + 1}`}</strong>
                <span>then {byId.get(e.target)?.data.label ?? '…'}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {gap && (
        <section className="walk-gap" role="status">
          <p>
            <AlertTriangle size={16} /> <strong>Gap found.</strong> This path stops at “
            {current.data.label}” and nothing says what happens next. Customers on this path
            would be left waiting.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => addEndAfter(current.id)}>
            Add an end here
          </button>
        </section>
      )}

      {finished && !gap && (
        <section className="walk-done" role="status">
          <p className="walk-done-title">
            <Flag size={16} />{' '}
            {current.data.blockType === 'goal' ? 'Goal reached.' : 'Journey complete.'}
          </p>
          <p>
            On this path the customer received <strong>{messages}</strong>{' '}
            {messages === 1 ? 'message' : 'messages'}, your team handled <strong>{tasks}</strong>{' '}
            {tasks === 1 ? 'task' : 'tasks'}
            {days > 0 && (
              <>
                , over about <strong>{days}</strong> days
              </>
            )}
            . Does that feel right for them?
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={startSim}>
            <RotateCcw size={14} /> Walk another path
          </button>
        </section>
      )}

      <div className="walk-controls">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={simBack}
          disabled={sim.trail.length < 2}
        >
          <CornerUpLeft size={14} /> Back a step
        </button>
      </div>

      <section className="walk-trail" aria-label="Path so far">
        <h3>Path so far</h3>
        <ol>
          {visited.map((n, i) => {
            const m = getBlockMeta(n.data.blockType);
            const choice = sim.choices[n.id];
            return (
              <li
                key={`${n.id}-${i}`}
                className={n.id === current.id && i === visited.length - 1 ? 'is-now' : undefined}
                style={{ '--c': m.colour } as CSSProperties}
              >
                <span className="trail-dot" aria-hidden />
                <span className="trail-label">{n.data.label}</span>
                {n.data.dayMarker && <span className="trail-day">{n.data.dayMarker}</span>}
                {choice && <span className="trail-choice">{choice}</span>}
              </li>
            );
          })}
        </ol>
      </section>
    </aside>
  );
}
