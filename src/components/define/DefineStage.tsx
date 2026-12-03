import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { DISCOVERY_QUESTIONS, RULE_PILLS } from '../../data/questions';
import type { RulePillId } from '../../types';
import { useFlowStore } from '../../store/useFlowStore';
import { CaptureBoard } from './CaptureBoard';

export function DefineStage() {
  const answers = useFlowStore((s) => s.project.answers);
  const setAnswer = useFlowStore((s) => s.setAnswer);
  const setStage = useFlowStore((s) => s.setStage);
  const listRef = useRef<HTMLDivElement>(null);

  const focusPill = (pill: RulePillId) => {
    const el = listRef.current?.querySelector(`[data-pill="${pill}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const groups = [
    { key: '1/2' as const, title: 'Rules & interactions (1/2)' },
    { key: '2/2' as const, title: 'Rules & interactions (2/2)' },
  ];

  return (
    <div className="stage-define">
      <div className="define-layout">
        <aside className="card define-sidebar chrome-hide">
          <h2>Why it matters</h2>
          <p className="hint">
            Agree the rules before drawing boxes. Sticky answers appear on the capture board
            so the room can see progress.
          </p>
          <h3>Rules to define</h3>
          <div className="pill-grid">
            {RULE_PILLS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip"
                onClick={() => focusPill(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </aside>

        <section className="define-main" ref={listRef}>
          {groups.map((g) => (
            <div key={g.key} className="card question-group">
              <h2>{g.title}</h2>
              {DISCOVERY_QUESTIONS.filter((q) => q.group === g.key).map((q, idx) => (
                <div key={q.id} className="field" data-pill={q.pill} id={`q-${q.id}`}>
                  <label htmlFor={q.id}>
                    {idx + (g.key === '1/2' ? 1 : 9)}. {q.text}
                  </label>
                  {q.hint && <span className="hint">{q.hint}</span>}
                  <textarea
                    id={q.id}
                    value={answers[q.id] ?? ''}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    placeholder={q.placeholder}
                  />
                </div>
              ))}
            </div>
          ))}

          <div className="stage-actions">
            <button type="button" className="btn btn-primary" onClick={() => setStage('build')}>
              Build the flow on the canvas <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>

      <CaptureBoard />
    </div>
  );
}
