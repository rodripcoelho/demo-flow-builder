import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { useFlowStore } from '../../store/useFlowStore';
import type { FlowProject } from '../../types';

const AGENDA = [
  { n: 1, title: 'Discover', text: 'Who the journey is for and what it should achieve.' },
  { n: 2, title: 'Define', text: 'The rules: who gets in, who leaves, how often we talk.' },
  { n: 3, title: 'Build', text: 'Draw the steps, then walk them as your customer.' },
  { n: 4, title: 'Review', text: 'A summary you take away, with open questions.' },
];

type Meta = FlowProject['meta'];

const SUGGEST: Partial<Record<keyof Meta, string[]>> = {
  persona: [
    'Newly signed merchant',
    'First-time applicant',
    'Customer up for renewal',
    'Inactive customer',
  ],
  trigger: [
    'Contract status changes to Signed',
    'Application form submitted',
    '60 days before renewal date',
    'No login for 30 days',
  ],
};

function Suggestions({ field, onPick }: { field: keyof Meta; onPick: (v: string) => void }) {
  const items = SUGGEST[field];
  if (!items) return null;
  return (
    <div className="suggest" aria-label="Suggestions">
      <span>Try</span>
      {items.map((s) => (
        <button key={s} type="button" className="suggest-chip" onClick={() => onPick(s)}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function DiscoverStage() {
  const meta = useFlowStore((s) => s.project.meta);
  const updateMeta = useFlowStore((s) => s.updateMeta);
  const toggleLifecycleStage = useFlowStore((s) => s.toggleLifecycleStage);
  const setStage = useFlowStore((s) => s.setStage);
  const loadSample = useFlowStore((s) => s.loadSample);

  const filled = [meta.name, meta.persona, meta.goal, meta.trigger, meta.success].filter(
    (v) => v.trim(),
  ).length + (meta.stages.length ? 1 : 0);

  const kpis = meta.success
    .split(/[·\n;]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="stage-discover">
      <section className="intro" aria-labelledby="intro-title">
        <div className="intro-copy">
          <h2 id="intro-title">Let’s design one customer journey, together.</h2>
          <p>
            No software skills needed. We talk in plain language, sketch the journey on a canvas,
            then walk through it as your customer to find the gaps before anything is built.
          </p>
          <button type="button" className="link-btn" onClick={loadSample}>
            See a finished example first
          </button>
        </div>
        <ol className="agenda">
          {AGENDA.map((a) => (
            <li key={a.n}>
              <span className="agenda-n" aria-hidden>
                {a.n}
              </span>
              <strong>{a.title}</strong>
              <span>{a.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="discover-grid">
        <section className="panel discover-form" aria-labelledby="discover-heading">
          <header className="panel-head">
            <h2 id="discover-heading">The use case</h2>
            <span className="progress-text">{filled} of 6 captured</span>
          </header>

          <div className="field">
            <label htmlFor="flow-name">What do we call this journey?</label>
            <input
              id="flow-name"
              value={meta.name}
              onChange={(e) => updateMeta({ name: e.target.value })}
              placeholder="Merchant welcome and first transaction"
            />
          </div>

          <div className="field">
            <label htmlFor="persona">Who is it for?</label>
            <input
              id="persona"
              value={meta.persona}
              onChange={(e) => updateMeta({ persona: e.target.value })}
              placeholder="Newly signed merchant, retail or hospitality"
            />
            <Suggestions field="persona" onPick={(v) => updateMeta({ persona: v })} />
          </div>

          <div className="field">
            <label htmlFor="goal">What should it achieve for the business?</label>
            <textarea
              id="goal"
              rows={2}
              value={meta.goal}
              onChange={(e) => updateMeta({ goal: e.target.value })}
              placeholder="Bring every new merchant from contract signature to first transaction"
            />
          </div>

          <fieldset className="field">
            <legend>Which lifecycle stages does it cover?</legend>
            <div className="chip-row">
              {LIFECYCLE_STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip${meta.stages.includes(s.id) ? ' active' : ''}`}
                  onClick={() => toggleLifecycleStage(s.id)}
                  aria-pressed={meta.stages.includes(s.id)}
                  title={s.milestones.join(', ')}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="trigger">What starts it?</label>
            <span className="hint">An event, a change in your CRM, a date, or joining a segment.</span>
            <input
              id="trigger"
              value={meta.trigger}
              onChange={(e) => updateMeta({ trigger: e.target.value })}
              placeholder="Contract status changes to Signed"
            />
            <Suggestions field="trigger" onPick={(v) => updateMeta({ trigger: v })} />
          </div>

          <div className="field">
            <label htmlFor="success">How will we know it worked?</label>
            <span className="hint">One measure per line works best.</span>
            <textarea
              id="success"
              rows={3}
              value={meta.success}
              onChange={(e) => updateMeta({ success: e.target.value })}
              placeholder={'Activation within 7 days\nFirst transaction within 14 days\nCSAT of 4 or more'}
            />
          </div>

          <div className="stage-actions">
            <button type="button" className="btn btn-primary" onClick={() => setStage('define')}>
              Continue to the rules
            </button>
            {filled < 3 && (
              <span className="soft-hint">Name, persona and goal help most. You can come back.</span>
            )}
          </div>
        </section>

        <aside className="route-card" aria-live="polite" aria-label="Journey preview">
          <p className="route-kicker">What the room sees</p>
          <h3 className={meta.name ? '' : 'is-empty'}>{meta.name || 'Untitled journey'}</h3>
          <p className="route-for">{meta.persona ? `For ${meta.persona}` : 'For: persona to be agreed'}</p>

          <ol className="route">
            <li className={meta.trigger ? 'filled' : ''}>
              <span className="route-stop">Starts when</span>
              <span className="route-val">{meta.trigger || 'What starts it?'}</span>
            </li>
            <li className={meta.stages.length ? 'filled' : ''}>
              <span className="route-stop">Passes through</span>
              <span className="route-val">
                {meta.stages.length
                  ? LIFECYCLE_STAGES.filter((s) => meta.stages.includes(s.id))
                      .map((s) => s.label)
                      .join(', ')
                  : 'Lifecycle stages'}
              </span>
            </li>
            <li className={meta.goal ? 'filled' : ''}>
              <span className="route-stop">Aims for</span>
              <span className="route-val">{meta.goal || 'The business outcome'}</span>
            </li>
            <li className={`route-end${kpis.length ? ' filled' : ''}`}>
              <span className="route-stop">Measured by</span>
              {kpis.length ? (
                <ul className="route-kpis">
                  {kpis.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              ) : (
                <span className="route-val">Success measures</span>
              )}
            </li>
          </ol>
        </aside>
      </div>
    </div>
  );
}
