import type { BranchLabels, BranchStyle } from '../types';

export const BRANCH_STYLE_PRESETS: {
  id: BranchStyle;
  label: string;
  hint: string;
  labels: BranchLabels;
}[] = [
  {
    id: 'yes-no',
    label: 'Yes / No',
    hint: 'Classic decision split',
    labels: { pathA: 'Yes', pathB: 'No' },
  },
  {
    id: 'event-timeout',
    label: 'Event occurs / Timeout',
    hint: 'Wait until event (MCN style)',
    labels: { pathA: 'Event occurs', pathB: 'Timeout' },
  },
  {
    id: 'activated',
    label: 'Activated / Not activated',
    hint: 'Engagement or status check',
    labels: { pathA: 'Activated', pathB: 'Not activated' },
  },
  {
    id: 'custom',
    label: 'Custom labels',
    hint: 'Name both paths yourself',
    labels: { pathA: 'Path A', pathB: 'Path B' },
  },
];

export function labelsForStyle(style: BranchStyle, current?: BranchLabels): BranchLabels {
  const preset = BRANCH_STYLE_PRESETS.find((p) => p.id === style)!;
  if (style === 'custom' && current) return current;
  return { ...preset.labels };
}

export function isSplitBlock(blockType: string): boolean {
  return blockType === 'decision' || blockType === 'wait';
}
