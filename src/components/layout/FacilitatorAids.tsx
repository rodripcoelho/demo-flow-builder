import { useEffect, useRef, useState } from 'react';
import { BookOpen, Lightbulb, MonitorPlay, MoreHorizontal, Radar, Sparkles } from 'lucide-react';
import { useFlowStore } from '../../store/useFlowStore';
import { WorkshopFileButtons } from './WorkshopFileButtons';

const TIPS = [
  'Choose a persona and say their name out loud.',
  'Pick the lifecycle stages to work on.',
  'Find the moments of truth: where could this go wrong?',
  'Agree the rules before drawing boxes.',
  'Build the flow with blocks, using the room’s words.',
  'Walk the journey as the customer to find gaps.',
];

const WATCH = [
  { term: 'Entry trigger', note: 'Where the flow starts and who gets in' },
  { term: 'Wait step', note: 'Fixed time vs. wait until an event' },
  { term: 'Decision split', note: 'The data each branch checks' },
];

export function FacilitatorAids() {
  const presenterMode = useFlowStore((s) => s.presenterMode);
  const showTips = useFlowStore((s) => s.showTips);
  const showWatchFor = useFlowStore((s) => s.showWatchFor);
  const togglePresenterMode = useFlowStore((s) => s.togglePresenterMode);
  const toggleTips = useFlowStore((s) => s.toggleTips);
  const toggleWatchFor = useFlowStore((s) => s.toggleWatchFor);
  const toggleGlossary = useFlowStore((s) => s.toggleGlossary);
  const loadSample = useFlowStore((s) => s.loadSample);
  const notify = useFlowStore((s) => s.notify);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menu]);

  return (
    <div className="facilitator-aids" ref={ref}>
      <WorkshopFileButtons />
      <span className="aids-sep" aria-hidden />
      <button type="button" className="btn btn-ghost" onClick={toggleGlossary}>
        <BookOpen size={16} /> Glossary
      </button>
      <button
        type="button"
        className={`btn btn-ghost${presenterMode ? ' is-on' : ''}`}
        onClick={togglePresenterMode}
        aria-pressed={presenterMode}
      >
        <MonitorPlay size={16} /> {presenterMode ? 'Presenting' : 'Present'}
      </button>
      <button
        type="button"
        className="btn btn-ghost icon-only"
        onClick={() => setMenu((m) => !m)}
        aria-expanded={menu}
        aria-haspopup="menu"
        aria-label="Facilitator tools"
      >
        <MoreHorizontal size={18} />
      </button>

      {menu && (
        <div className="aid-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              loadSample();
              setMenu(false);
              notify('Merchant onboarding example loaded.');
            }}
          >
            <Sparkles size={16} />
            <span>
              Load merchant example
              <small>Replaces the current journey</small>
            </span>
          </button>
          <button type="button" role="menuitemcheckbox" aria-checked={showTips} onClick={toggleTips}>
            <Lightbulb size={16} />
            <span>
              Session tips
              <small>Six steps for running the workshop</small>
            </span>
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showWatchFor}
            onClick={toggleWatchFor}
          >
            <Radar size={16} />
            <span>
              Watch for
              <small>What to point out in the live org demo</small>
            </span>
          </button>
        </div>
      )}

      {showTips && (
        <div className="aid-note anim-slide" role="note">
          <p className="aid-note-title">
            Running the session
            <button type="button" className="link-btn" onClick={toggleTips}>
              Hide
            </button>
          </p>
          <ol>
            {TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
      )}

      {showWatchFor && (
        <div className={`aid-note anim-slide${showTips ? ' second' : ''}`} role="note">
          <p className="aid-note-title">
            Watch for in the live org
            <button type="button" className="link-btn" onClick={toggleWatchFor}>
              Hide
            </button>
          </p>
          <ul className="watch-list">
            {WATCH.map((w) => (
              <li key={w.term}>
                <strong>{w.term}</strong> {w.note}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
