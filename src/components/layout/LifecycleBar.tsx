import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { useFlowStore } from '../../store/useFlowStore';

export function LifecycleBar() {
  const selected = useFlowStore((s) => s.project.meta.stages);
  const toggle = useFlowStore((s) => s.toggleLifecycleStage);
  const presenterMode = useFlowStore((s) => s.presenterMode);

  return (
    <div className="lifecycle-bar" role="group" aria-label="Lifecycle stages">
      {LIFECYCLE_STAGES.map((stage) => {
        const on = selected.includes(stage.id);
        return (
          <button
            key={stage.id}
            type="button"
            className={`lifecycle-chip${on ? ' active' : ''}${on ? ' pulse' : ''}`}
            onClick={() => !presenterMode && toggle(stage.id)}
            title={stage.milestones.join(' · ')}
            aria-pressed={on}
            disabled={presenterMode}
          >
            <span className="lc-label">{stage.label}</span>
            <span className="lc-miles">{stage.milestones[0]}</span>
          </button>
        );
      })}
    </div>
  );
}
