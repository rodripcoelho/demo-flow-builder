import { Shell } from './components/layout/Shell';
import { DiscoverStage } from './components/discover/DiscoverStage';
import { DefineStage } from './components/define/DefineStage';
import { BuildStage } from './components/build/BuildStage';
import { ReviewStage } from './components/review/ReviewStage';
import { useFlowStore } from './store/useFlowStore';

export default function App() {
  const stage = useFlowStore((s) => s.stage);

  return (
    <Shell>
      {stage === 'discover' && <DiscoverStage />}
      {stage === 'define' && <DefineStage />}
      {stage === 'build' && <BuildStage />}
      {stage === 'review' && <ReviewStage />}
    </Shell>
  );
}
