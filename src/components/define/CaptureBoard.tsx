import { DISCOVERY_QUESTIONS, RULE_PILLS } from '../../data/questions';
import { useFlowStore } from '../../store/useFlowStore';

const NOTE_COLOURS = ['#FFF1C2', '#D6F3F8', '#DDF2DF', '#FBE0E3', '#FFE6CC', '#E3EDF9'];

/** Answers land here as sticky notes so the room sees progress. */
export function CaptureBoard() {
  const answers = useFlowStore((s) => s.project.answers);
  const notes = DISCOVERY_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim().length > 0);

  return (
    <section className="capture-board" aria-label="Capture board">
      <header>
        <h3>Capture board</h3>
        <span className="hint">What we have agreed so far</span>
      </header>
      <div className="sticky-strip">
        {notes.length === 0 && (
          <p className="empty-capture">
            Each answer appears here as a sticky note. Start with question 1.
          </p>
        )}
        {notes.map((q, i) => (
          <article
            key={q.id}
            className="sticky-note"
            style={{
              background: NOTE_COLOURS[i % NOTE_COLOURS.length],
              rotate: `${((i * 37) % 5) - 2}deg`,
            }}
          >
            <strong>{RULE_PILLS.find((p) => p.id === q.pill)?.label}</strong>
            <p>{answers[q.id]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
