import type { FlowEdge, FlowNode, FlowProject } from '../types';

const X = 280;
const BRANCH_X = 560;
const Y = (i: number) => 40 + i * 120;

export const SAMPLE_NODES: FlowNode[] = [
  {
    id: 'n1',
    type: 'flowBlock',
    position: { x: X, y: Y(0) },
    data: {
      blockType: 'entry',
      label: 'Contract signed',
      description: 'Welcome email from the account owner',
      dayMarker: 'D0',
      channel: 'Email',
    },
  },
  {
    id: 'n2',
    type: 'flowBlock',
    position: { x: X, y: Y(1) },
    data: {
      blockType: 'wait',
      label: 'Wait until terminal ships',
      description: 'Pause until logistics confirms shipment',
      timing: 'Until event',
    },
  },
  {
    id: 'n3',
    type: 'flowBlock',
    position: { x: X, y: Y(2) },
    data: {
      blockType: 'message',
      label: 'Shipping email',
      description: 'Your terminal is on its way (+ video)',
      dayMarker: 'D0',
      channel: 'Email',
    },
  },
  {
    id: 'n4',
    type: 'flowBlock',
    position: { x: X, y: Y(3) },
    data: {
      blockType: 'decision',
      label: 'Activated in 3 days?',
      description: 'Terminal switched on within 3 days of delivery',
      timing: '3 days',
      branchStyle: 'activated',
      branchLabels: { pathA: 'Activated', pathB: 'Not activated' },
    },
  },
  {
    id: 'n4b',
    type: 'flowBlock',
    position: { x: BRANCH_X, y: Y(3.5) },
    data: {
      blockType: 'task',
      label: 'Setup reminder',
      description: 'Setup guide email + sales task',
      channel: 'Email + Sales task',
    },
  },
  {
    id: 'n5',
    type: 'flowBlock',
    position: { x: X, y: Y(5) },
    data: {
      blockType: 'message',
      label: 'First payment guide',
      description: 'Your first payment in 3 steps',
      channel: 'Email',
    },
  },
  {
    id: 'n6',
    type: 'flowBlock',
    position: { x: X, y: Y(6) },
    data: {
      blockType: 'decision',
      label: 'First payment in 7 days?',
      description: 'At least one card transaction recorded',
      timing: '7 days',
      branchStyle: 'yes-no',
      branchLabels: { pathA: 'Paid', pathB: 'Not yet' },
    },
  },
  {
    id: 'n6b',
    type: 'flowBlock',
    position: { x: BRANCH_X, y: Y(6.5) },
    data: {
      blockType: 'task',
      label: 'Troubleshoot first payment',
      description: 'Tips email + call task for sales',
      channel: 'Email + Call task',
    },
  },
  {
    id: 'n7',
    type: 'flowBlock',
    position: { x: X, y: Y(8) },
    data: {
      blockType: 'message',
      label: 'Congratulations email',
      description: 'Congrats, and when the money arrives',
      channel: 'Email',
    },
  },
  {
    id: 'n8',
    type: 'flowBlock',
    position: { x: X, y: Y(9) },
    data: {
      blockType: 'wait',
      label: 'Wait 14 days',
      description: 'Pause before usage tips',
      timing: '14 days',
      dayMarker: 'D14',
    },
  },
  {
    id: 'n9',
    type: 'flowBlock',
    position: { x: X, y: Y(10) },
    data: {
      blockType: 'message',
      label: 'Usage tips',
      description: 'Tips personalised by sector',
      channel: 'Email',
      dayMarker: 'D14',
    },
  },
  {
    id: 'n10',
    type: 'flowBlock',
    position: { x: X, y: Y(11) },
    data: {
      blockType: 'wait',
      label: 'Wait 14 days',
      description: 'Pause before CSAT',
      timing: '14 days',
      dayMarker: 'D30',
    },
  },
  {
    id: 'n11',
    type: 'flowBlock',
    position: { x: X, y: Y(12) },
    data: {
      blockType: 'message',
      label: 'Satisfaction survey',
      description: 'How is everything going?',
      channel: 'Email',
      dayMarker: 'D30',
    },
  },
  {
    id: 'n12',
    type: 'flowBlock',
    position: { x: X, y: Y(13) },
    data: {
      blockType: 'decision',
      label: 'Happy with us?',
      description: 'CSAT score of 4 or more',
      branchStyle: 'yes-no',
      branchLabels: { pathA: 'Happy', pathB: 'Unhappy' },
    },
  },
  {
    id: 'n12b',
    type: 'flowBlock',
    position: { x: BRANCH_X, y: Y(13.5) },
    data: {
      blockType: 'task',
      label: 'Open a service case',
      description: 'Create service case for follow-up',
      channel: 'Sales/support task',
    },
  },
  {
    id: 'n13',
    type: 'flowBlock',
    position: { x: X, y: Y(15) },
    data: {
      blockType: 'message',
      label: 'Value-added offer',
      description: 'Value-added services offer',
      channel: 'Email',
      dayMarker: 'D60',
    },
  },
  {
    id: 'n14',
    type: 'flowBlock',
    position: { x: X, y: Y(16) },
    data: {
      blockType: 'goal',
      label: 'Active merchant',
      description: 'D90 update record: active merchant',
      dayMarker: 'D90',
    },
  },
  {
    id: 'n15',
    type: 'flowBlock',
    position: { x: X, y: Y(17) },
    data: {
      blockType: 'exit',
      label: 'End of onboarding',
      description: 'End of onboarding journey',
    },
  },
];

export const SAMPLE_EDGES: FlowEdge[] = [
  { id: 'e1', source: 'n1', target: 'n2', type: 'labeled' },
  { id: 'e2', source: 'n2', target: 'n3', type: 'labeled' },
  { id: 'e3', source: 'n3', target: 'n4', type: 'labeled' },
  {
    id: 'e4y',
    source: 'n4',
    target: 'n5',
    sourceHandle: 'pathA',
    label: 'Activated',
    type: 'labeled',
  },
  {
    id: 'e4n',
    source: 'n4',
    target: 'n4b',
    sourceHandle: 'pathB',
    label: 'Not activated',
    type: 'labeled',
  },
  { id: 'e4b', source: 'n4b', target: 'n5', type: 'labeled' },
  { id: 'e5', source: 'n5', target: 'n6', type: 'labeled' },
  {
    id: 'e6y',
    source: 'n6',
    target: 'n7',
    sourceHandle: 'pathA',
    label: 'Paid',
    type: 'labeled',
  },
  {
    id: 'e6n',
    source: 'n6',
    target: 'n6b',
    sourceHandle: 'pathB',
    label: 'Not yet',
    type: 'labeled',
  },
  { id: 'e6b', source: 'n6b', target: 'n7', type: 'labeled' },
  { id: 'e7', source: 'n7', target: 'n8', type: 'labeled' },
  { id: 'e8', source: 'n8', target: 'n9', type: 'labeled' },
  { id: 'e9', source: 'n9', target: 'n10', type: 'labeled' },
  { id: 'e10', source: 'n10', target: 'n11', type: 'labeled' },
  { id: 'e11', source: 'n11', target: 'n12', type: 'labeled' },
  {
    id: 'e12y',
    source: 'n12',
    target: 'n13',
    sourceHandle: 'pathA',
    label: 'Happy',
    type: 'labeled',
  },
  {
    id: 'e12n',
    source: 'n12',
    target: 'n12b',
    sourceHandle: 'pathB',
    label: 'Unhappy',
    type: 'labeled',
  },
  { id: 'e12b', source: 'n12b', target: 'n13', type: 'labeled' },
  { id: 'e13', source: 'n13', target: 'n14', type: 'labeled' },
  { id: 'e14', source: 'n14', target: 'n15', type: 'labeled' },
];

export function createSampleProject(): FlowProject {
  return {
    meta: {
      name: 'Merchant Welcome & First Transaction',
      persona: 'Newly signed merchant (retail / hospitality)',
      goal: 'Bring every new merchant from contract signature to first transaction',
      trigger: 'Contract status changes to Signed',
      success:
        'Activation within 7 days · First txn within 14 days · CSAT ≥ 4 at D30 · Active at D90',
      stages: ['conversion', 'onboarding', 'service', 'loyalty'],
    },
    answers: {
      q1: 'Activate every new merchant and drive first transaction within 30 days',
      q2: 'Contract status changes to Signed',
      q3: 'Opportunity / Contract object in CRM → Data Cloud event into Flow',
      q4: 'Goal met (active merchant) or opt-out / ineligible',
      q5: 'Yes — after 90 days if merchant becomes inactive again',
      q6: 'Activated within 3 days? First txn within 7 days? CSAT high?',
      q7: 'Welcome email, shipping email, tips, CSAT, sales/support tasks',
      q8: 'Wait until terminal shipped; 14-day gaps between nurture emails',
      q9: 'Exit immediately and suppress further messages',
      q10: 'Shipping status from logistics; Service Cloud case creation',
      q11: 'Marketing Ops (owner) with Sales enablement as backup',
      q12: 'Max 3 emails/week; onboarding wins over nurture journeys',
      q13: '~8 emails over 90 days with 3–14 day gaps',
    },
    panels: {
      audience: 'Entity: Merchant contact · Persona: newly signed · Segment: Contract Signed last 7 days',
      personalisation: 'Account owner name · Sector · Language · Terminal model',
      dataRequirements:
        'Contract signed date · Shipping status · Activation flag · First txn date · CSAT score · Consent',
      kpis: [
        'Activation within 7 days of delivery',
        'First transaction within 14 days',
        'CSAT ≥ 4 at D30',
        'Active merchant status at D90',
      ],
      channels: ['email', 'sales-task'],
    },
    rules: {
      entry: 'Contract Signed event',
      exit: 'Goal met (active) or opt-out / ineligible',
      reentry: 'Yes — after 90 days if inactive',
    },
    graph: {
      nodes: SAMPLE_NODES.map((n) => ({ ...n, data: { ...n.data }, position: { ...n.position } })),
      edges: SAMPLE_EDGES.map((e) => ({ ...e })),
    },
  };
}
