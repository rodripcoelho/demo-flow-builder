import { LIFECYCLE_STAGES } from '../../data/lifecycle';
import { useFlowStore } from '../../store/useFlowStore';

/** Where this journey sits in the customer lifecycle. */
export function LifecycleBar() {
  const selected = useFlowStore((s) => s.project.meta.stages);
  const toggle = useFlowStore((s) => s.toggleLifecycleStage);
  const presenterMode = useFlowStore((s) => s.presenterMode);

  return (
    <div className="lifecycle-bar no-print" role="group" aria-label="Customer lifecycle stages this journey covers">
      <span className="lifecycle-caption">Lifecycle</span>
      <ol>
        {LIFECYCLE_STAGES.map((stage) => {
          const on = selected.includes(stage.id);
          return (
            <li key={stage.id}>
              <button
                type="button"
                className={`lifecycle-chip${on ? ' active' : ''}`}
                onClick={() => !presenterMode && toggle(stage.id)}
                title={stage.milestones.join(', ')}
                aria-pressed={on}
                disabled={presenterMode}
              >
                {stage.label}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
