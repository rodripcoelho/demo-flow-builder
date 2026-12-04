import type { RulePillId } from '../types';

export type DiscoveryQuestion = {
  id: string;
  group: '1/2' | '2/2';
  text: string;
  hint?: string;
  pill: RulePillId;
  placeholder?: string;
  /** Why this matters, in one plain sentence for the client */
  why: string;
};

export const RULE_PILLS: { id: RulePillId; label: string }[] = [
  { id: 'entry', label: 'Entry' },
  { id: 'exit', label: 'Exit' },
  { id: 'reentry', label: 'Re-entry' },
  { id: 'exclusion', label: 'Exclusion' },
  { id: 'suppression', label: 'Suppression' },
  { id: 'frequency', label: 'Frequency' },
  { id: 'priority', label: 'Priority' },
  { id: 'actions', label: 'Actions' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'ownership', label: 'Ownership' },
  { id: 'timing', label: 'Timing' },
  { id: 'integrations', label: 'Integrations' },
];

export const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'q1',
    group: '1/2',
    text: 'What should this flow/journey achieve?',
    pill: 'entry',
    placeholder: 'e.g. Activate every new merchant within 30 days of signature',
    why: 'A flow without one clear outcome tends to grow into a tangle of emails. This becomes the Goal block.',
  },
  {
    id: 'q2',
    group: '1/2',
    text: 'What triggers entry: form, event, CRM change, segment, specific data or date?',
    hint: 'Example: contract signature event',
    pill: 'entry',
    placeholder: 'e.g. Contract status changes to Signed',
    why: 'The trigger decides who enters and when. If it is unreliable, everything downstream is late or wrong.',
  },
  {
    id: 'q3',
    group: '1/2',
    text: 'Where is that trigger recorded, and how do we capture it?',
    pill: 'entry',
    placeholder: 'e.g. Opportunity stage in CRM → Data Cloud event',
    why: 'The trigger has to exist as data Marketing Cloud can see. If it only lives in someone’s inbox, we need to capture it first.',
  },
  {
    id: 'q4',
    group: '1/2',
    text: 'When does a contact leave the journey?',
    hint: 'Goal met, SQL/segment, opt-out…',
    pill: 'exit',
    placeholder: 'e.g. First transaction recorded, or opt-out',
    why: 'Clear exits stop people getting messages that no longer make sense, like onboarding tips after they cancelled.',
  },
  {
    id: 'q5',
    group: '1/2',
    text: 'Can a contact re-enter, and after how long / under which conditions?',
    pill: 'reentry',
    placeholder: 'e.g. Yes, after 90 days if inactive again',
    why: 'Without a re-entry rule, a customer can be stuck out forever, or get the same welcome twice.',
  },
  {
    id: 'q6',
    group: '1/2',
    text: 'Which decisions or branching rules are needed inside the journey?',
    pill: 'actions',
    placeholder: 'e.g. Activated within 3 days? First transaction within 7 days?',
    why: 'Each answer here becomes a Decision split on the canvas, and each needs data we can check.',
  },
  {
    id: 'q7',
    group: '1/2',
    text: 'Which actions run at each step (email, record update, notification, task, …)?',
    pill: 'actions',
    placeholder: 'e.g. Welcome email, sales task, CSAT survey',
    why: 'This lists the building blocks. Anything that is not a message is usually a CRM action or a task.',
  },
  {
    id: 'q8',
    group: '1/2',
    text: 'Are there waiting periods, timing rules, or business-hour constraints between steps?',
    pill: 'timing',
    placeholder: 'e.g. Wait until terminal shipped; 14-day gaps between tips emails',
    why: 'Timing is what makes a flow feel helpful instead of noisy. These become Wait blocks.',
  },
  {
    id: 'q9',
    group: '2/2',
    text: 'What should happen if a customer becomes ineligible while already in the journey?',
    pill: 'eligibility',
    placeholder: 'e.g. Exit immediately and suppress further messages',
    why: 'Circumstances change mid-journey. Deciding now avoids awkward messages later.',
  },
  {
    id: 'q10',
    group: '2/2',
    text: 'Do any steps require data from or updates to external systems?',
    pill: 'integrations',
    placeholder: 'e.g. Shipping status from logistics API; task in Service Cloud',
    why: 'Every external system is a dependency to plan for, and often the slowest part of a project.',
  },
  {
    id: 'q11',
    group: '2/2',
    text: 'Who will own and maintain the flow after go-live?',
    pill: 'ownership',
    placeholder: 'e.g. Marketing Ops with Sales enablement as backup',
    why: 'Flows need an owner after go-live, or they quietly go out of date.',
  },
  {
    id: 'q12',
    group: '2/2',
    text: 'What is the weekly email limit per contact, and which journey wins when two messages compete?',
    pill: 'frequency',
    placeholder: 'e.g. Max 3 emails/week; onboarding wins over nurture',
    why: 'Customers often sit in several journeys at once. A frequency rule protects them from overload.',
  },
  {
    id: 'q13',
    group: '2/2',
    text: 'How many emails should the journey send, and how many days apart?',
    pill: 'priority',
    placeholder: 'e.g. ~8 emails over 90 days with 3–14 day gaps',
    why: 'This sets the rhythm. Too dense feels like spam; too sparse and people forget you.',
  },
];
