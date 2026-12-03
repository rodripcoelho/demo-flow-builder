import { ArrowRight } from 'lucide-react';
import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { useFlowStore } from '../../store/useFlowStore';

export function DiscoverStage() {
  const meta = useFlowStore((s) => s.project.meta);
  const updateMeta = useFlowStore((s) => s.updateMeta);
  const toggleLifecycleStage = useFlowStore((s) => s.toggleLifecycleStage);
  const setStage = useFlowStore((s) => s.setStage);

  const softHint =
    !meta.name || !meta.persona || !meta.goal
      ? 'Fill name, persona, and goal when ready — soft guidance only.'
      : null;

  return (
    <div className="stage-discover">
      <div className="discover-grid">
        <section className="card discover-form" aria-labelledby="discover-heading">
          <h2 id="discover-heading">Discover the use case</h2>
          <p className="stage-lede">
            Capture the client’s scenario before any blocks appear. Plain language only.
          </p>

          <div className="field">
            <label htmlFor="flow-name">Journey / flow name</label>
            <input
              id="flow-name"
              value={meta.name}
              onChange={(e) => updateMeta({ name: e.target.value })}
              placeholder="e.g. Merchant Welcome & First Transaction"
            />
          </div>

          <div className="field">
            <label htmlFor="persona">Persona (who is this for?)</label>
            <input
              id="persona"
              value={meta.persona}
              onChange={(e) => updateMeta({ persona: e.target.value })}
              placeholder="e.g. Newly signed merchant (retail / hospitality)"
            />
          </div>

          <div className="field">
            <label htmlFor="goal">Business goal (1–2 sentences)</label>
            <textarea
              id="goal"
              value={meta.goal}
              onChange={(e) => updateMeta({ goal: e.target.value })}
              placeholder="e.g. Bring every new merchant from contract signature to first transaction"
            />
          </div>

          <div className="field">
            <span className="field-label">Lifecycle stage focus</span>
            <p className="hint">Select the stages this journey covers.</p>
            <div className="chip-row" role="group" aria-label="Lifecycle stage focus">
              {LIFECYCLE_STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip${meta.stages.includes(s.id) ? ' active' : ''}`}
                  onClick={() => toggleLifecycleStage(s.id)}
                  aria-pressed={meta.stages.includes(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="trigger">Primary trigger (plain language)</label>
            <input
              id="trigger"
              value={meta.trigger}
              onChange={(e) => updateMeta({ trigger: e.target.value })}
              placeholder="e.g. Contract status changes to Signed"
            />
          </div>

          <div className="field">
            <label htmlFor="success">Success looks like (KPIs)</label>
            <textarea
              id="success"
              value={meta.success}
              onChange={(e) => updateMeta({ success: e.target.value })}
              placeholder="e.g. Activation within 7 days · First txn within 14 days · CSAT ≥ 4"
            />
          </div>

          {softHint && <p className="soft-hint">{softHint}</p>}

          <div className="stage-actions">
            <button type="button" className="btn btn-primary" onClick={() => setStage('define')}>
              Start defining rules <ArrowRight size={16} />
            </button>
          </div>
        </section>

        <aside className="card discover-preview anim-slide" aria-live="polite">
          <h3>Live preview</h3>
          <p className="preview-kicker">What the room sees</p>
          <dl className="preview-dl">
            <div>
              <dt>Flow</dt>
              <dd>{meta.name || 'Untitled journey'}</dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>{meta.persona || 'Persona TBD'}</dd>
            </div>
            <div>
              <dt>Goal</dt>
              <dd>{meta.goal || 'Capture the business outcome…'}</dd>
            </div>
            <div>
              <dt>Trigger</dt>
              <dd>{meta.trigger || 'What starts it?'}</dd>
            </div>
            <div>
              <dt>Stages</dt>
              <dd>
                {meta.stages.length
                  ? meta.stages
                      .map((id) => LIFECYCLE_STAGES.find((s) => s.id === id)?.label)
                      .join(' · ')
                  : 'None selected yet'}
              </dd>
            </div>
            <div>
              <dt>Success</dt>
              <dd>{meta.success || 'KPIs TBD'}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
