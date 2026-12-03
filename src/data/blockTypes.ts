import type { BlockType } from '../types';

export type BlockTypeMeta = {
  type: BlockType;
  plainName: string;
  mcnMapping: string;
  colour: string;
  headerPrefix: string;
};

export const BLOCK_TYPES: BlockTypeMeta[] = [
  {
    type: 'entry',
    plainName: 'Entry trigger',
    mcnMapping: 'Flow entry source',
    colour: '#2E7D32',
    headerPrefix: 'START',
  },
  {
    type: 'message',
    plainName: 'Send email / message',
    mcnMapping: 'Message activity',
    colour: '#1565C0',
    headerPrefix: 'SEND EMAIL',
  },
  {
    type: 'wait',
    plainName: 'Wait (duration or until event)',
    mcnMapping: 'Wait / Wait until',
    colour: '#EF6C00',
    headerPrefix: 'WAIT',
  },
  {
    type: 'decision',
    plainName: 'Decision / branch',
    mcnMapping: 'Decision split',
    colour: '#EF6C00',
    headerPrefix: 'DECISION',
  },
  {
    type: 'task',
    plainName: 'Update record / create task',
    mcnMapping: 'CRM action / task',
    colour: '#C2185B',
    headerPrefix: 'UPDATE / TASK',
  },
  {
    type: 'goal',
    plainName: 'Goal achieved',
    mcnMapping: 'Goal / exit path',
    colour: '#C2185B',
    headerPrefix: 'GOAL',
  },
  {
    type: 'exit',
    plainName: 'End journey',
    mcnMapping: 'Exit',
    colour: '#C62828',
    headerPrefix: 'STOP',
  },
];

export function getBlockMeta(type: BlockType): BlockTypeMeta {
  return BLOCK_TYPES.find((b) => b.type === type)!;
}
