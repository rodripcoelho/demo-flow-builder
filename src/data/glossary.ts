export type GlossaryTerm = {
  plain: string;
  mcn: string;
  meaning: string;
};

/** Plain language first, Marketing Cloud Next term second. */
export const GLOSSARY: GlossaryTerm[] = [
  {
    plain: 'Customer journey',
    mcn: 'Flow',
    meaning:
      'The automated sequence of steps a person moves through. In Marketing Cloud Next, flows take the place of Engagement Studio programs.',
  },
  {
    plain: 'What starts it',
    mcn: 'Entry source',
    meaning: 'The event, record change, segment or schedule that brings someone into the flow.',
  },
  {
    plain: 'Who it is for',
    mcn: 'Audience / segment',
    meaning: 'The group of people who are allowed to enter, built from unified customer data.',
  },
  {
    plain: 'Send something',
    mcn: 'Message activity',
    meaning: 'An email, SMS or push that the customer receives at this step.',
  },
  {
    plain: 'Pause',
    mcn: 'Wait / Wait until',
    meaning:
      'Hold the person for a fixed time, or until an event happens. A wait-until usually has a timeout path too.',
  },
  {
    plain: 'Check and branch',
    mcn: 'Decision split',
    meaning: 'Look at a fact about the person and send them down one of two or more paths.',
  },
  {
    plain: 'Behind-the-scenes action',
    mcn: 'CRM action / task',
    meaning: 'Update a record or create a task for a person on your team.',
  },
  {
    plain: 'What success looks like',
    mcn: 'Goal',
    meaning: 'The outcome you measure. People who reach it can leave the flow early.',
  },
  {
    plain: 'Leave the journey',
    mcn: 'Exit',
    meaning: 'The end of a path. Exit rules also remove people who opt out or become ineligible.',
  },
  {
    plain: 'Coming back again',
    mcn: 'Re-entry',
    meaning: 'Whether, and after how long, someone can start the same flow a second time.',
  },
  {
    plain: 'Not too many messages',
    mcn: 'Frequency cap',
    meaning: 'A limit on how many messages a person gets in a period, across all journeys.',
  },
  {
    plain: 'Keep them out',
    mcn: 'Suppression / exclusion',
    meaning: 'Rules that stop certain people from entering or receiving messages, such as opt-outs.',
  },
];
