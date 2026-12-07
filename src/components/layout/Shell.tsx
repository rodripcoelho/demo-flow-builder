import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useFlowStore } from '../../store/useFlowStore';
import { Stepper } from './Stepper';
import { LifecycleBar } from './LifecycleBar';
import { FacilitatorAids } from './FacilitatorAids';
import { GlossaryDrawer } from './GlossaryDrawer';
import { Toaster } from './Toaster';
import logoUrl from '../../assets/asugo-logo.png';

type Props = { children: ReactNode };

export function Shell({ children }: Props) {
  const presenterMode = useFlowStore((s) => s.presenterMode);
  const stage = useFlowStore((s) => s.stage);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useFlowStore.getState();
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (s.showGlossary) s.toggleGlossary();
        else if (s.sim) s.stopSim();
        else s.setSelectedNodeId(null);
        return;
      }
      if (typing || s.sim) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && s.stage === 'build') {
        s.deleteSelectedNode();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        s.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`app-shell on-${stage}${presenterMode ? ' presenter' : ''}`}>
      <header className="app-header no-print">
        <div className="brand-block">
          <img className="brand-logo" src={logoUrl} alt="asUgo" width={238} height={217} />
          <div className="brand-text">
            <h1 className="brand-title">Flow Studio</h1>
            <p className="brand-tagline">Design your Marketing Cloud Next flow together</p>
          </div>
        </div>
        <Stepper />
        <FacilitatorAids />
      </header>

      {stage !== 'discover' && <LifecycleBar />}

      <main className="app-main">{children}</main>

      <footer className="app-footer no-print">
        <span>asUgo, Salesforce Partner</span>
        <span>Workshop demo. Sample data is fictitious.</span>
      </footer>

      <GlossaryDrawer />
      <Toaster />
    </div>
  );
}
