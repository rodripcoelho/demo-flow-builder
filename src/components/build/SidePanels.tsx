import { useFlowStore } from '../../store/useFlowStore';
import type { ChannelId } from '../../types';

const CHANNELS: { id: ChannelId; label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'push', label: 'Push' },
  { id: 'sales-task', label: 'Sales/support task' },
  { id: 'in-app', label: 'In-app' },
];

export function LeftPanels() {
  const meta = useFlowStore((s) => s.project.meta);
  const panels = useFlowStore((s) => s.project.panels);
  const updatePanels = useFlowStore((s) => s.updatePanels);
  const updateMeta = useFlowStore((s) => s.updateMeta);

  return (
    <div className="side-panel left-panel">
      <section className="card panel-block">
        <h3>Journey Goal</h3>
        <textarea
          value={meta.goal}
          onChange={(e) => updateMeta({ goal: e.target.value })}
          placeholder="What should this journey achieve?"
        />
      </section>
      <section className="card panel-block">
        <h3>Audience</h3>
        <p className="hint">Entity · persona · segment</p>
        <textarea
          value={panels.audience}
          onChange={(e) => updatePanels({ audience: e.target.value })}
          placeholder="Who enters this flow?"
        />
      </section>
      <section className="card panel-block">
        <h3>Personalisation</h3>
        <textarea
          value={panels.personalisation}
          onChange={(e) => updatePanels({ personalisation: e.target.value })}
          placeholder="Sector, language, account owner…"
        />
      </section>
      <section className="card panel-block">
        <h3>Data Requirements</h3>
        <textarea
          value={panels.dataRequirements}
          onChange={(e) => updatePanels({ dataRequirements: e.target.value })}
          placeholder="Fields, events, consent filters…"
        />
      </section>
    </div>
  );
}

export function RightPanels() {
  const panels = useFlowStore((s) => s.project.panels);
  const rules = useFlowStore((s) => s.project.rules);
  const toggleChannel = useFlowStore((s) => s.toggleChannel);
  const updateRules = useFlowStore((s) => s.updateRules);
  const setKpis = useFlowStore((s) => s.setKpis);

  return (
    <div className="side-panel right-panel">
      <section className="card panel-block">
        <h3>Channels</h3>
        <div className="chip-row">
          {CHANNELS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip${panels.channels.includes(c.id) ? ' active' : ''}`}
              onClick={() => toggleChannel(c.id)}
              aria-pressed={panels.channels.includes(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>
      <section className="card panel-block">
        <h3>Journey Rules</h3>
        <div className="field">
          <label htmlFor="rule-entry">Entry trigger</label>
          <input
            id="rule-entry"
            value={rules.entry}
            onChange={(e) => updateRules({ entry: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="rule-exit">Exit</label>
          <input
            id="rule-exit"
            value={rules.exit}
            onChange={(e) => updateRules({ exit: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="rule-reentry">Re-entry</label>
          <input
            id="rule-reentry"
            value={rules.reentry}
            onChange={(e) => updateRules({ reentry: e.target.value })}
          />
        </div>
      </section>
      <section className="card panel-block">
        <h3>KPIs</h3>
        <p className="hint">What does success look like?</p>
        <textarea
          value={panels.kpis.join('\n')}
          onChange={(e) =>
            setKpis(
              e.target.value
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
            )
          }
          placeholder="One KPI per line"
        />
      </section>
    </div>
  );
}
