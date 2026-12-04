import { CheckCircle2, Clock, GitFork, Mail, OctagonX, Pencil, Play } from 'lucide-react';
import type { BlockType } from '../../types';

export const BLOCK_ICONS: Record<BlockType, typeof Play> = {
  entry: Play,
  message: Mail,
  wait: Clock,
  decision: GitFork,
  task: Pencil,
  goal: CheckCircle2,
  exit: OctagonX,
};
