import type { LifecycleStageId } from '../types';

export type LifecycleStage = {
  id: LifecycleStageId;
  label: string;
  milestones: string[];
};

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'awareness',
    label: 'Awareness',
    milestones: ['Awareness & Education'],
  },
  {
    id: 'consideration',
    label: 'Consideration',
    milestones: ['Needs Definition & Simulation'],
  },
  {
    id: 'conversion',
    label: 'Conversion',
    milestones: ['Application KYC/KYB & Approval', 'Contract Signature'],
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    milestones: ['Welcome & Installation', 'Activation & First Transactions'],
  },
  {
    id: 'service',
    label: 'Service',
    milestones: ['Usage & Support'],
  },
  {
    id: 'loyalty',
    label: 'Loyalty & Growth',
    milestones: ['Relationship & Renewal', 'Expansion & Value-added services'],
  },
];
