import { Eye, EyeOff, Lightbulb, Radar } from 'lucide-react';
import { useFlowStore } from '../../store/useFlowStore';

const TIPS = [
  'Choose a persona',
  'Select journey steps to work on',
  'Identify moments of truth',
  'Fill each box (goal, audience, data, rules, KPIs)',
  'Build the flow with cards',
  'Role-play to find gaps',
];

const WATCH = ['Entry trigger', 'Wait step', 'Decision split'];

export function FacilitatorAids() {
  const presenterMode = useFlowStore((s) => s.presenterMode);
  const showTips = useFlowStore((s) => s.showTips);
  const showWatchFor = useFlowStore((s) => s.showWatchFor);
  const togglePresenterMode = useFlowStore((s) => s.togglePresenterMode);
  const toggleTips = useFlowStore((s) => s.toggleTips);
  const toggleWatchFor = useFlowStore((s) => s.toggleWatchFor);
  const loadSample = useFlowStore((s) => s.loadSample);

  return (
    <div className="facilitator-aids chrome-hide">
      <button type="button" className="btn btn-ghost" onClick={togglePresenterMode}>
        {presenterMode ? <EyeOff size={16} /> : <Eye size={16} />}
        {presenterMode ? 'Exit presenter' : 'Presenter mode'}
      </button>
      <button type="button" className="btn btn-ghost" onClick={toggleTips}>
        <Lightbulb size={16} />
        Tips
      </button>
      <button type="button" className="btn btn-ghost" onClick={toggleWatchFor}>
        <Radar size={16} />
        Watch for
      </button>
      <button type="button" className="btn btn-secondary" onClick={loadSample}>
        Load merchant example
      </button>

      {showTips && (
        <div className="tips-panel anim-slide" role="note">
          <strong>6-step session</strong>
          <ol>
            {TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
      )}

      {showWatchFor && (
        <div className="watch-overlay anim-slide" role="note">
          <strong>Watch for (MCN demo)</strong>
          <div className="watch-chips">
            {WATCH.map((w) => (
              <span key={w} className="chip active">
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
