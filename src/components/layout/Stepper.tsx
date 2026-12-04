import { useFlowStore } from '../../store/useFlowStore';
import type { StageId } from '../../types';

const STAGES: { id: StageId; label: string; n: number; about: string }[] = [
  { id: 'discover', label: 'Discover', n: 1, about: 'Who is this for, and why?' },
  { id: 'define', label: 'Define', n: 2, about: 'Agree the rules' },
  { id: 'build', label: 'Build', n: 3, about: 'Draw the flow and walk it' },
  { id: 'review', label: 'Review', n: 4, about: 'Summary and next steps' },
];

/** The four workshop stages, drawn as stations on one route. */
export function Stepper() {
  const stage = useFlowStore((s) => s.stage);
  const setStage = useFlowStore((s) => s.setStage);
  const currentIdx = STAGES.findIndex((s) => s.id === stage);

  return (
    <nav className="stepper" aria-label="Workshop stages">
      <ol style={{ ['--p' as string]: currentIdx / (STAGES.length - 1) }}>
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
                title={s.about}
              >
                <span className="step-num" aria-hidden>
                  {s.n}
                </span>
                <span className="step-label">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
