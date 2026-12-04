import { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, HelpCircle, List, Maximize2 } from 'lucide-react';
import { DISCOVERY_QUESTIONS, RULE_PILLS, type DiscoveryQuestion } from '../../data/questions';
import type { RulePillId } from '../../types';
import { useFlowStore } from '../../store/useFlowStore';
import { CaptureBoard } from './CaptureBoard';

/** Rules with no dedicated question point at the closest one. */
const PILL_TARGET: Partial<Record<RulePillId, string>> = {
  exclusion: 'q9',
  suppression: 'q12',
};

function questionsFor(pill: RulePillId): DiscoveryQuestion[] {
  const direct = DISCOVERY_QUESTIONS.filter((q) => q.pill === pill);
  if (direct.length) return direct;
  const t = PILL_TARGET[pill];
  return DISCOVERY_QUESTIONS.filter((q) => q.id === t);
}

function QuestionCard({
  q,
  n,
  large,
}: {
  q: DiscoveryQuestion;
  n: number;
  large?: boolean;
}) {
  const value = useFlowStore((s) => s.project.answers[q.id] ?? '');
  const setAnswer = useFlowStore((s) => s.setAnswer);
  const [why, setWhy] = useState(Boolean(large));
  const answered = value.trim().length > 0;

  return (
    <div
      className={`question${answered ? ' answered' : ''}${large ? ' large' : ''}`}
      data-pill={q.pill}
      id={`q-${q.id}`}
    >
      <div className="question-head">
        <span className="q-num" aria-hidden>
          {answered ? <Check size={14} strokeWidth={3} /> : n}
        </span>
        <label htmlFor={q.id}>{q.text}</label>
        <button
          type="button"
          className={`why-btn${why ? ' on' : ''}`}
          onClick={() => setWhy((w) => !w)}
          aria-expanded={why}
          aria-controls={`why-${q.id}`}
        >
          <HelpCircle size={15} /> Why we ask
        </button>
      </div>
      {why && (
        <p className="why" id={`why-${q.id}`}>
          {q.why}
        </p>
      )}
      <textarea
        id={q.id}
        rows={large ? 4 : 2}
        value={value}
        onChange={(e) => setAnswer(q.id, e.target.value)}
        placeholder={q.placeholder}
      />
      {!answered && q.placeholder && (
        <button
          type="button"
          className="example-btn"
          onClick={() => setAnswer(q.id, q.placeholder!.replace(/^e\.g\.\s*/i, ''))}
        >
          Use the example as a starting point
        </button>
      )}
    </div>
  );
}

export function DefineStage() {
  const answers = useFlowStore((s) => s.project.answers);
  const setStage = useFlowStore((s) => s.setStage);
  const listRef = useRef<HTMLDivElement>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [idx, setIdx] = useState(0);

  const isAnswered = (id: string) => (answers[id] ?? '').trim().length > 0;
  const done = DISCOVERY_QUESTIONS.filter((q) => isAnswered(q.id)).length;
  const total = DISCOVERY_QUESTIONS.length;

  const goToPill = (pill: RulePillId) => {
    const qs = questionsFor(pill);
    if (!qs.length) return;
    if (focusMode) {
      setIdx(DISCOVERY_QUESTIONS.indexOf(qs[0]));
      return;
    }
    const el = listRef.current?.querySelector(`#q-${qs[0].id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (el?.querySelector('textarea') as HTMLTextAreaElement | null)?.focus({ preventScroll: true });
  };

  const groups = [
    { key: '1/2' as const, title: 'Getting in, moving through, getting out', start: 1 },
    { key: '2/2' as const, title: 'Edge cases, ownership and pace', start: 9 },
  ];

  const current = DISCOVERY_QUESTIONS[idx];

  return (
    <div className="stage-define">
      <div className="define-layout">
        <aside className="define-sidebar">
          <h2>Agree the rules first</h2>
          <p className="hint">
            Boxes on a canvas are easy. The rules behind them are what make a journey work, so we
            settle them before we draw.
          </p>

          <div className="meter" aria-label={`${done} of ${total} questions answered`}>
            <div className="meter-track">
              <div className="meter-fill" style={{ width: `${(done / total) * 100}%` }} />
            </div>
            <p>
              <strong>{done}</strong> of {total} answered
            </p>
          </div>

          <h3>Rules covered</h3>
          <ul className="pill-list">
            {RULE_PILLS.map((p) => {
              const qs = questionsFor(p.id);
              const covered = qs.length > 0 && qs.some((q) => isAnswered(q.id));
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={`rule-pill${covered ? ' covered' : ''}`}
                    onClick={() => goToPill(p.id)}
                    aria-label={`${p.label}${covered ? ', covered' : ', not covered yet'}`}
                  >
                    {covered ? <Check size={13} strokeWidth={3} /> : <span className="dot" />}
                    {p.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => setFocusMode((f) => !f)}
          >
            {focusMode ? <List size={15} /> : <Maximize2 size={15} />}
            {focusMode ? 'Show all questions' : 'One question at a time'}
          </button>
        </aside>

        <section className="define-main" ref={listRef}>
          {focusMode ? (
            <div className="focus-q panel">
              <p className="focus-count">
                Question {idx + 1} of {total}
              </p>
              <QuestionCard key={current.id} q={current} n={idx + 1} large />
              <div className="focus-nav">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIdx((i) => Math.max(0, i - 1))}
                  disabled={idx === 0}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                {idx < total - 1 ? (
                  <button type="button" className="btn btn-primary" onClick={() => setIdx((i) => i + 1)}>
                    Next question <ChevronRight size={16} />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => setStage('build')}>
                    Start building the flow
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {groups.map((g) => (
                <div key={g.key} className="panel question-group">
                  <h2>{g.title}</h2>
                  {DISCOVERY_QUESTIONS.filter((q) => q.group === g.key).map((q, i) => (
                    <QuestionCard key={q.id} q={q} n={g.start + i} />
                  ))}
                </div>
              ))}
              <div className="stage-actions">
                <button type="button" className="btn btn-primary" onClick={() => setStage('build')}>
                  Start building the flow
                </button>
                <span className="hint">Unanswered questions become open items in the review.</span>
              </div>
            </>
          )}
        </section>
      </div>

      <CaptureBoard />
    </div>
  );
}
