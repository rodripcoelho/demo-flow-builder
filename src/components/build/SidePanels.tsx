import { useState } from 'react';
import { CheckCircle2, CircleDashed } from 'lucide-react';
import { useFlowStore } from '../../store/useFlowStore';
import { checkFlow } from '../../lib/flowAnalysis';
import type { ChannelId } from '../../types';

const CHANNELS: { id: ChannelId; label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'push', label: 'Push' },
  { id: 'sales-task', label: 'Sales or support task' },
  { id: 'in-app', label: 'In-app' },
];

type Tab = 'brief' | 'rules' | 'check';

export function ContextRail() {
  const [tab, setTab] = useState<Tab>('check');
  const nodes = useFlowStore((s) => s.project.graph.nodes);
  const edges = useFlowStore((s) => s.project.graph.edges);
  const open = checkFlow(nodes, edges).filter((c) => !c.ok).length;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'check', label: open ? `Check (${open})` : 'Check' },
    { id: 'brief', label: 'Brief' },
    { id: 'rules', label: 'Rules' },
  ];

  return (
    <div className="context-rail">
      <div className="rail-tabs" role="tablist" aria-label="Journey details">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className={`rail-tab${tab === t.id ? ' active' : ''}${t.id === 'check' && open ? ' has-issues' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="rail-body" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'brief' && <BriefPanel />}
        {tab === 'rules' && <RulesPanel />}
        {tab === 'check' && <HealthPanel />}
      </div>
    </div>
  );
}

function BriefPanel() {
  const meta = useFlowStore((s) => s.project.meta);
  const panels = useFlowStore((s) => s.project.panels);
  const updatePanels = useFlowStore((s) => s.updatePanels);
  const updateMeta = useFlowStore((s) => s.updateMeta);

  return (
    <div className="rail-fields">
      <label className="rail-field">
        <span>Journey goal</span>
        <textarea
          value={meta.goal}
          onChange={(e) => updateMeta({ goal: e.target.value })}
          placeholder="What should this journey achieve?"
        />
      </label>
      <label className="rail-field">
        <span>Audience</span>
        <small>Who can enter: entity, persona, segment</small>
        <textarea
          value={panels.audience}
          onChange={(e) => updatePanels({ audience: e.target.value })}
          placeholder="Who enters this flow?"
        />
      </label>
      <label className="rail-field">
        <span>Personalisation</span>
        <small>What changes per person in the messages</small>
        <textarea
          value={panels.personalisation}
          onChange={(e) => updatePanels({ personalisation: e.target.value })}
          placeholder="Sector, language, account owner…"
        />
      </label>
      <label className="rail-field">
        <span>Data requirements</span>
        <small>Fields and events the decisions depend on</small>
        <textarea
          value={panels.dataRequirements}
          onChange={(e) => updatePanels({ dataRequirements: e.target.value })}
          placeholder="Fields, events, consent filters…"
        />
      </label>
    </div>
  );
}

function RulesPanel() {
  const panels = useFlowStore((s) => s.project.panels);
  const rules = useFlowStore((s) => s.project.rules);
  const toggleChannel = useFlowStore((s) => s.toggleChannel);
  const updateRules = useFlowStore((s) => s.updateRules);
  const setKpis = useFlowStore((s) => s.setKpis);

  return (
    <div className="rail-fields">
      <fieldset className="rail-field">
        <legend>Channels</legend>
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
      </fieldset>
      <label className="rail-field">
        <span>Entry rule</span>
        <small>From Define, question 2</small>
        <textarea rows={2} value={rules.entry} onChange={(e) => updateRules({ entry: e.target.value })} />
      </label>
      <label className="rail-field">
        <span>Exit rule</span>
        <small>From Define, question 4</small>
        <textarea rows={2} value={rules.exit} onChange={(e) => updateRules({ exit: e.target.value })} />
      </label>
      <label className="rail-field">
        <span>Re-entry rule</span>
        <small>From Define, question 5</small>
        <textarea
          rows={2}
          value={rules.reentry}
          onChange={(e) => updateRules({ reentry: e.target.value })}
        />
      </label>
      <label className="rail-field">
        <span>KPIs</span>
        <small>One per line</small>
        <textarea
          rows={4}
          key={panels.kpis.join('|')}
          defaultValue={panels.kpis.join('\n')}
          onBlur={(e) =>
            setKpis(
              e.target.value
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
            )
          }
          placeholder="Activation within 7 days"
        />
      </label>
    </div>
  );
}

function HealthPanel() {
  const nodes = useFlowStore((s) => s.project.graph.nodes);
  const edges = useFlowStore((s) => s.project.graph.edges);
  const focusNode = useFlowStore((s) => s.focusNode);
  const startSim = useFlowStore((s) => s.startSim);
  const checks = checkFlow(nodes, edges);
  const passed = checks.filter((c) => c.ok).length;

  if (nodes.length === 0) {
    return (
      <p className="rail-empty">
        As you build, this list checks the things every good flow needs: one way in, a clear goal,
        and no path that leaves a customer stranded.
      </p>
    );
  }

  return (
    <div className="health">
      <p className="health-sum">
        <strong>
          {passed} of {checks.length}
        </strong>{' '}
        basics in place.{' '}
        {passed === checks.length
          ? 'Now walk it as a customer to test the story.'
          : 'Click an open item to find it on the canvas.'}
      </p>
      <ul>
        {checks.map((c) => (
          <li key={c.id} className={c.ok ? 'ok' : 'open'}>
            <button
              type="button"
              disabled={c.ok || c.nodeIds.length === 0}
              onClick={() => c.nodeIds[0] && focusNode(c.nodeIds[0])}
            >
              {c.ok ? <CheckCircle2 size={18} /> : <CircleDashed size={18} />}
              <span>
                <strong>{c.title}</strong>
                <small>{c.detail}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-secondary btn-block" onClick={startSim}>
        Walk the journey as a customer
      </button>
    </div>
  );
}
