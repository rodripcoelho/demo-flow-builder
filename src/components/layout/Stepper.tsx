import { useFlowStore } from '../../store/useFlowStore';
import type { StageId } from '../../types';

const STAGES: { id: StageId; label: string; n: number }[] = [
  { id: 'discover', label: 'Discover', n: 1 },
  { id: 'define', label: 'Define', n: 2 },
  { id: 'build', label: 'Build', n: 3 },
  { id: 'review', label: 'Review', n: 4 },
];

export function Stepper() {
  const stage = useFlowStore((s) => s.stage);
  const setStage = useFlowStore((s) => s.setStage);
  const currentIdx = STAGES.findIndex((s) => s.id === stage);

  return (
    <nav className="stepper no-print" aria-label="Workshop stages">
      <ol>
        {STAGES.map((s, i) => {
          const active = s.id === stage;
          const done = i < currentIdx;
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`step${active ? ' active' : ''}${done ? ' done' : ''}`}
                onClick={() => setStage(s.id)}
                aria-current={active ? 'step' : undefined}
              >
                <span className="step-num">{s.n}</span>
                <span className="step-label">{s.label}</span>
              </button>
              {i < STAGES.length - 1 && <span className="step-arrow" aria-hidden>→</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
