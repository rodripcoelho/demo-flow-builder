export type StageId = 'discover' | 'define' | 'build' | 'review';

export type LifecycleStageId =
  | 'awareness'
  | 'consideration'
  | 'conversion'
  | 'onboarding'
  | 'service'
  | 'loyalty';

export type BlockType =
  | 'entry'
  | 'message'
  | 'wait'
  | 'decision'
  | 'task'
  | 'goal'
  | 'exit';

export type ChannelId = 'email' | 'sms' | 'push' | 'sales-task' | 'in-app';

/** How a split block labels its two outbound paths (MCN-style). */
export type BranchStyle = 'yes-no' | 'event-timeout' | 'activated' | 'custom';

export type BranchLabels = {
  /** Left / continue path — handle id `pathA` */
  pathA: string;
  /** Right / alternate path — handle id `pathB` */
  pathB: string;
};

export type FlowNodeData = {
  blockType: BlockType;
  label: string;
  description: string;
  dayMarker?: string;
  timing?: string;
  channel?: string;
  /** Present on decision (and wait-until) splits */
  branchStyle?: BranchStyle;
  branchLabels?: BranchLabels;
};

export type FlowNode = {
  id: string;
  type: 'flowBlock';
  position: { x: number; y: number };
  data: FlowNodeData;
};

export type FlowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
  type?: string;
};

export type FlowProject = {
  meta: {
    name: string;
    persona: string;
    goal: string;
    trigger: string;
    success: string;
    stages: LifecycleStageId[];
  };
  answers: Record<string, string>;
  panels: {
    audience: string;
    personalisation: string;
    dataRequirements: string;
    kpis: string[];
    channels: ChannelId[];
  };
  rules: {
    entry: string;
    exit: string;
    reentry: string;
  };
  graph: {
    nodes: FlowNode[];
    edges: FlowEdge[];
  };
};

export type RulePillId =
  | 'entry'
  | 'exit'
  | 'reentry'
  | 'exclusion'
  | 'suppression'
  | 'frequency'
  | 'priority'
  | 'actions'
  | 'eligibility'
  | 'ownership'
  | 'timing'
  | 'integrations';
