import type { BlockType } from '../types';

export type BlockTypeMeta = {
  type: BlockType;
  plainName: string;
  /** Short name used on the palette shelf */
  shortName: string;
  mcnMapping: string;
  colour: string;
  headerPrefix: string;
  /** Plain-language teaching content shown on hover and in the inspector */
  learn: {
    what: string;
    example: string;
    ask: string;
  };
};

export const BLOCK_TYPES: BlockTypeMeta[] = [
  {
    type: 'entry',
    plainName: 'Entry trigger',
    shortName: 'Start',
    mcnMapping: 'Flow entry source',
    colour: '#2E7D32',
    headerPrefix: 'START',
    learn: {
      what: 'The moment someone joins the journey. Every flow has exactly one way in.',
      example: 'A contract is signed, a form is submitted, a customer joins a segment.',
      ask: 'What event in your systems tells us this person should start?',
    },
  },
  {
    type: 'message',
    plainName: 'Send email or message',
    shortName: 'Message',
    mcnMapping: 'Message activity',
    colour: '#1565C0',
    headerPrefix: 'SEND EMAIL',
    learn: {
      what: 'Something the customer actually receives: an email, SMS or push.',
      example: '“Your terminal is on its way”, with a setup video.',
      ask: 'What does the customer need to hear at this exact moment?',
    },
  },
  {
    type: 'wait',
    plainName: 'Wait',
    shortName: 'Wait',
    mcnMapping: 'Wait / Wait until',
    colour: '#EF6C00',
    headerPrefix: 'WAIT',
    learn: {
      what: 'Pause the journey for a set time, or until something happens.',
      example: 'Wait 14 days. Or wait until the terminal is delivered, up to 10 days.',
      ask: 'Is this pause about time passing, or about waiting for an event?',
    },
  },
  {
    type: 'decision',
    plainName: 'Decision',
    shortName: 'Decision',
    mcnMapping: 'Decision split',
    colour: '#B45309',
    headerPrefix: 'DECISION',
    learn: {
      what: 'The flow checks a fact and sends people down different paths.',
      example: 'Activated within 3 days? Yes goes on; no gets a reminder.',
      ask: 'What data would we check, and is it reliably in the system on time?',
    },
  },
  {
    type: 'task',
    plainName: 'Update record or create task',
    shortName: 'Task',
    mcnMapping: 'CRM action / task',
    colour: '#C2185B',
    headerPrefix: 'UPDATE / TASK',
    learn: {
      what: 'Work that happens behind the scenes: update CRM or hand off to a person.',
      example: 'Create a call task for the account owner when activation stalls.',
      ask: 'Who on your team picks this up, and how fast do they need to act?',
    },
  },
  {
    type: 'goal',
    plainName: 'Goal reached',
    shortName: 'Goal',
    mcnMapping: 'Goal / exit path',
    colour: '#00838F',
    headerPrefix: 'GOAL',
    learn: {
      what: 'The outcome the journey exists for. Reaching it is how we measure success.',
      example: 'Merchant is active at day 90.',
      ask: 'How will we know, in data, that this customer succeeded?',
    },
  },
  {
    type: 'exit',
    plainName: 'End journey',
    shortName: 'End',
    mcnMapping: 'Exit',
    colour: '#C62828',
    headerPrefix: 'STOP',
    learn: {
      what: 'Where someone leaves the journey. Every path should end somewhere on purpose.',
      example: 'End of onboarding, or opted out of marketing.',
      ask: 'When someone leaves, does anything else need to happen?',
    },
  },
];

export function getBlockMeta(type: BlockType): BlockTypeMeta {
  return BLOCK_TYPES.find((b) => b.type === type)!;
}
