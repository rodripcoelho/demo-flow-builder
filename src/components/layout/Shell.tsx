import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useFlowStore } from '../../store/useFlowStore';
import { Stepper } from './Stepper';
import { LifecycleBar } from './LifecycleBar';
import { FacilitatorAids } from './FacilitatorAids';

type Props = { children: ReactNode };

export function Shell({ children }: Props) {
  const presenterMode = useFlowStore((s) => s.presenterMode);
  const stage = useFlowStore((s) => s.stage);
  const deleteSelectedNode = useFlowStore((s) => s.deleteSelectedNode);
  const undo = useFlowStore((s) => s.undo);
  const redo = useFlowStore((s) => s.redo);
  const setSelectedNodeId = useFlowStore((s) => s.setSelectedNodeId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setSelectedNodeId(null);
        return;
      }
      if (typing) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (stage === 'build') deleteSelectedNode();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, deleteSelectedNode, undo, redo, setSelectedNodeId]);

  return (
    <div className={`app-shell${presenterMode ? ' presenter' : ''}`}>
      <header className="app-header no-print">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden>
            asUgo
          </div>
          <div>
            <h1 className="brand-title">Flow Studio</h1>
            <p className="brand-tagline">
              Design your Marketing Cloud Next flow together — visually, in plain language.
            </p>
          </div>
        </div>
        <FacilitatorAids />
      </header>

      <Stepper />
      {stage !== 'discover' && <LifecycleBar />}

      <main className="app-main">{children}</main>

      <footer className="app-footer no-print">
        <span>Salesforce Partner · asUgo</span>
        <span>Copyright © asUgo · Sample data is fictitious</span>
      </footer>
    </div>
  );
}
