import { X } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';
import { useFlowStore } from '../../store/useFlowStore';

export function GlossaryDrawer() {
  const open = useFlowStore((s) => s.showGlossary);
  const toggle = useFlowStore((s) => s.toggleGlossary);
  if (!open) return null;

  return (
    <>
      <div className="drawer-scrim" onClick={toggle} aria-hidden />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="glossary-title">
        <header className="drawer-head">
          <div>
            <h2 id="glossary-title">Say it plainly</h2>
            <p className="hint">
              What we call things in the room, and what Marketing Cloud Next calls them.
            </p>
          </div>
          <button type="button" className="btn btn-ghost icon-only" onClick={toggle} aria-label="Close glossary" autoFocus>
            <X size={18} />
          </button>
        </header>
        <dl className="glossary">
          {GLOSSARY.map((g) => (
            <div key={g.mcn} className="glossary-row">
              <dt>
                {g.plain}
                <span className="glossary-mcn">{g.mcn}</span>
              </dt>
              <dd>{g.meaning}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </>
  );
}
