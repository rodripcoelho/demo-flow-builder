import { DISCOVERY_QUESTIONS } from '../../data/questions';
import { useFlowStore } from '../../store/useFlowStore';

const NOTE_COLOURS = [
  '#FFF3CD',
  '#D1ECF1',
  '#D4EDDA',
  '#F8D7DA',
  '#E2D5F1',
  '#FFE5CC',
];

export function CaptureBoard() {
  const answers = useFlowStore((s) => s.project.answers);
  const notes = DISCOVERY_QUESTIONS.filter((q) => (answers[q.id] ?? '').trim().length > 0);

  return (
    <section className="capture-board" aria-label="Capture board">
      <header>
        <h3>Capture board</h3>
        <span className="hint">
          {notes.length} of {DISCOVERY_QUESTIONS.length} answered
        </span>
      </header>
      <div className="sticky-strip">
        {notes.length === 0 && (
          <p className="empty-capture">Answers appear here as sticky notes for the room.</p>
        )}
        {notes.map((q, i) => (
          <article
            key={q.id}
            className="sticky-note anim-drop"
            style={{ background: NOTE_COLOURS[i % NOTE_COLOURS.length] }}
          >
            <strong>Q{DISCOVERY_QUESTIONS.indexOf(q) + 1}</strong>
            <p>{answers[q.id]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
